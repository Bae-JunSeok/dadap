package com.example.dapdap.portfolio.controller;

import com.example.dapdap.portfolio.dto.PortfolioQuestionResponse;
import com.example.dapdap.portfolio.service.PortfolioService;
import lombok.RequiredArgsConstructor;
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
     * [POST] 포트폴리오 업로드 및 AI 분석 요청
     */
    @PostMapping
    public ResponseEntity<?> uploadAndAnalyze(
            @RequestPart("file") MultipartFile file,
            @RequestPart("userId") String userIdStr
    ) {
        Long userId = Long.parseLong(userIdStr);
        Long portfolioId = portfolioService.uploadAndAnalyze(file, userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "분석이 완료되었습니다.");
        response.put("portfolioId", portfolioId);

        return ResponseEntity.ok(response);
    }

    /**
     * [GET] 포트폴리오 질문 목록 조회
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