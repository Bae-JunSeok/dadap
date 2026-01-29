package com.example.dapdap.portfolio.controller;

import com.example.dapdap.portfolio.dto.PortfolioQuestionResponse;
import com.example.dapdap.portfolio.dto.PortfolioResponse;
import com.example.dapdap.portfolio.entity.PortfolioType;
import com.example.dapdap.portfolio.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/portfolios")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    /**
     * 1. [POST] 포트폴리오 업로드 및 AI 분석 요청
     * - URL: /api/v1/portfolios
     * - Method: POST
     * - Content-Type: multipart/form-data
     * - Body: file (Binary), userId (String), type (String: "PORTFOLIO" or "RESUME")
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadAndAnalyze(
            @RequestPart(value = "file") MultipartFile file,
            @RequestPart(value = "userId") String userIdStr,
            @RequestPart(value = "type") String typeStr // [New] 문서 타입 받기
    ) {
        // FormData로 넘어오는 userId는 String이므로 Long으로 변환
        Long userId = Long.parseLong(userIdStr);

        // 문자열을 Enum으로 변환 (대소문자 무시 처리를 위해 toUpperCase 권장)
        // 예: "portfolio" -> PORTFOLIO
        PortfolioType type;
        try {
            type = PortfolioType.valueOf(typeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("유효하지 않은 문서 타입입니다. (PORTFOLIO 또는 RESUME)");
        }

        // 서비스 호출 (업로드 -> S3 저장 -> AI 분석 -> DB 저장)
        Long portfolioId = portfolioService.uploadAndAnalyze(file, userId, type);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "분석이 완료되었습니다.");
        response.put("portfolioId", portfolioId);

        return ResponseEntity.ok(response);
    }

    /**
     * 2. [GET] 내 포트폴리오 목록 조회
     * - URL: /api/v1/portfolios?userId=1 (전체)
     * - URL: /api/v1/portfolios?userId=1&type=RESUME (필터링)
     * - Method: GET
     * - Params: userId (필수), type (선택)
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getMyPortfolios(
            @RequestParam Long userId,
            @RequestParam(required = false) String type // [New] 선택적 파라미터 (없으면 null)
    ) {
        // 서비스 호출 (type이 null이면 전체 조회, 있으면 필터링 조회)
        List<PortfolioResponse> portfolios = portfolioService.getMyPortfolios(userId, type);

        Map<String, Object> response = new HashMap<>();
        response.put("count", portfolios.size());
        response.put("portfolios", portfolios);

        return ResponseEntity.ok(response);
    }

    /**
     * 3. [GET] 포트폴리오 질문 목록 상세 조회
     * - URL: /api/v1/portfolios/{portfolioId}/questions
     * - Method: GET
     * - PathVariable: portfolioId (URL 경로에 포함)
     */
    @GetMapping("/{portfolioId}/questions")
    public ResponseEntity<Map<String, Object>> getPortfolioQuestions(@PathVariable Long portfolioId) {
        List<PortfolioQuestionResponse> questions = portfolioService.getPortfolioQuestions(portfolioId);

        Map<String, Object> response = new HashMap<>();
        response.put("portfolioId", portfolioId);
        response.put("count", questions.size()); // 메인 질문 개수
        response.put("questions", questions);

        return ResponseEntity.ok(response);
    }
}