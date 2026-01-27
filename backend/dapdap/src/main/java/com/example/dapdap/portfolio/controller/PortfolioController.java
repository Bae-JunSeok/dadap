package com.example.dapdap.portfolio.controller;

import com.example.dapdap.portfolio.service.PortfolioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/portfolios")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    /**
     * [POST] 포트폴리오 업로드 및 AI 분석 요청
     * - 파일 업로드 -> S3 저장 -> AI 분석 -> DB 저장까지 한 번에 처리 (동기)
     */
    @PostMapping
    public ResponseEntity<?> uploadAndAnalyze(
            @RequestPart("file") MultipartFile file,
            @RequestPart("userId") String userIdStr // FormData로 오면 String일 수 있음 -> Long 변환
    ) {
        Long userId = Long.parseLong(userIdStr);

        // 서비스 호출 (업로드 + 분석)
        Long portfolioId = portfolioService.uploadAndAnalyze(file, userId);

        // 결과 반환 (생성된 ID)
        Map<String, Object> response = new HashMap<>();
        response.put("message", "분석이 완료되었습니다.");
        response.put("portfolioId", portfolioId);

        return ResponseEntity.ok(response);
    }
}