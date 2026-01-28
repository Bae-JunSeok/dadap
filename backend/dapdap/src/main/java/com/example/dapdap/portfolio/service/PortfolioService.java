package com.example.dapdap.portfolio.service;

import com.example.dapdap.portfolio.dto.AiAnalysisResponse;
import com.example.dapdap.portfolio.dto.PortfolioQuestionResponse;
import com.example.dapdap.portfolio.entity.Portfolio;
import com.example.dapdap.portfolio.entity.PortfolioQuestion;
import com.example.dapdap.portfolio.repository.PortfolioQuestionRepository;
import com.example.dapdap.portfolio.repository.PortfolioRepository;
import com.example.dapdap.storage.dto.PresignDownloadResponse;
import com.example.dapdap.storage.dto.S3UploadResponse;
import com.example.dapdap.storage.service.PresignService;
import com.example.dapdap.storage.service.S3KeyFactory;
import com.example.dapdap.storage.service.S3UploadService;
import com.example.dapdap.users.entity.User;
import com.example.dapdap.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final PortfolioQuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final RestTemplate restTemplate;

    // [Refactor] 기존 storage 패키지의 서비스 활용
    private final S3UploadService s3UploadService;
    private final S3KeyFactory s3KeyFactory;
    private final PresignService presignService; // [New] 다운로드 URL 생성 담당

    @Value("${app.ai.base-url}")
    private String aiBaseUrl;

    @Value("${app.s3.bucket}")
    private String s3Bucket;

    @Value("${app.s3.region}")
    private String s3Region;

    /**
     * [통합 메서드] 파일 업로드 -> DB 저장 -> AI 분석 요청
     */
    @Transactional
    public Long uploadAndAnalyze(MultipartFile file, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("해당 유저가 없습니다. id=" + userId));

        // 1. S3 Key 생성
        String s3Key = s3KeyFactory.portfolioKey(userId, file.getOriginalFilename());

        // 2. S3 업로드 (이미 구현된 서비스 사용)
        S3UploadResponse uploadResponse = s3UploadService.upload(file, s3Key);

        // 3. AI 서버용 Presigned URL 생성 (이미 구현된 서비스 사용)
        // AI 서버가 Private S3 객체를 다운로드할 수 있도록 임시 접근 권한이 담긴 URL 발급
        PresignDownloadResponse downloadResponse = presignService.presignDownload(s3Key);
        String presignedUrl = downloadResponse.getUrl();

        // 4. Portfolio 엔티티 저장
        // DB에는 만료되지 않는 '원본 파일 경로'를 저장하는 것이 관리에 유리함
        // (나중에 조회할 때 다시 PresignService로 URL을 따면 됨)
        String originalFileUrl = String.format("https://%s.s3.%s.amazonaws.com/%s", s3Bucket, s3Region, s3Key);

        Portfolio portfolio = Portfolio.builder()
                .user(user)
                .title(file.getOriginalFilename())
                .fileKey(s3Key)
                .fileUrl(originalFileUrl)
                .originalFilename(file.getOriginalFilename())
                .contentType(file.getContentType())
                .fileSize(file.getSize())
                .build();

        Portfolio savedPortfolio = portfolioRepository.save(portfolio);

        // 5. AI 분석 요청 (Presigned URL 전달)
        analyzePortfolio(savedPortfolio.getId(), presignedUrl);

        return savedPortfolio.getId();
    }

    /**
     * AI 서버에 분석 요청 및 결과 저장
     * (오버로딩: URL을 직접 받아서 처리)
     */
    @Transactional
    public void analyzePortfolio(Long portfolioId, String downloadUrl) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new IllegalArgumentException("해당 포트폴리오가 없습니다. id=" + portfolioId));

        String requestUrl = aiBaseUrl + "/api/v1/portfolio/generate-questions";

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("url", downloadUrl); // [핵심] AI가 접속 가능한 Presigned URL 전송
        requestBody.put("portfolio_id", portfolioId);

        log.info("🤖 AI 분석 요청 시작: {} (Portfolio ID: {})", requestUrl, portfolioId);

        // AI 서버 호출 (타임아웃은 RestTemplateConfig 설정 따름)
        AiAnalysisResponse response = restTemplate.postForObject(
                requestUrl, requestBody, AiAnalysisResponse.class
        );

        if (response == null || response.getQuestions() == null || response.getQuestions().isEmpty()) {
            log.error("❌ AI 분석 실패 또는 빈 응답 수신 (Portfolio ID: {})", portfolioId);
            return;
        }

        // 응답 데이터 DB 저장 (재귀)
        for (AiAnalysisResponse.AiQuestionDto rootQuestionDto : response.getQuestions()) {
            saveQuestionRecursive(rootQuestionDto, null, portfolio, 0);
        }

        log.info("✅ 분석 완료 및 질문 저장 성공 (Portfolio ID: {})", portfolioId);
    }

    /**
     * 재귀적으로 질문을 저장하는 메서드
     */
    private void saveQuestionRecursive(AiAnalysisResponse.AiQuestionDto dto,
                                       PortfolioQuestion parent,
                                       Portfolio portfolio,
                                       int depth) {

        PortfolioQuestion question = PortfolioQuestion.builder()
                .content(dto.getQuestionContent())
                .intent(dto.getIntent())
                .topic(dto.getTopic())
                .depth(depth)
                .portfolio(portfolio)
                .parent(parent)
                .build();

        if (parent != null) {
            parent.addChild(question);
        } else {
            questionRepository.save(question);
        }

        if (dto.getTailQuestions() != null && !dto.getTailQuestions().isEmpty()) {
            for (AiAnalysisResponse.AiQuestionDto tailDto : dto.getTailQuestions()) {
                saveQuestionRecursive(tailDto, question, portfolio, depth + 1);
            }
        }
    }

    /**
     *  포트폴리오 질문 목록 조회
     * - 해당 포트폴리오의 메인 질문(Depth 0)을 조회하면 자식 질문들은 DTO 변환 시 재귀적으로 딸려옵니다.
     */
    @Transactional(readOnly = true)
    public List<PortfolioQuestionResponse> getPortfolioQuestions(Long portfolioId) {
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> new IllegalArgumentException("해당 포트폴리오가 없습니다. id=" + portfolioId));

        // 포트폴리오에 연결된 질문 중 최상위(Depth 0 또는 Parent Null) 질문만 가져옴
        // PortfolioQuestion 엔티티의 children 필드를 통해 하위 질문들이 자동으로 조회됨 (Lazy Loading)
        return portfolio.getQuestions().stream()
                .filter(q -> q.getParent() == null) // 메인 질문만 필터링
                .map(PortfolioQuestionResponse::from)
                .collect(Collectors.toList());
    }
}