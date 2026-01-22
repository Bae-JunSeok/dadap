package com.example.dapdap.ai.service;

import com.example.dapdap.ai.client.AiClient;
import com.example.dapdap.ai.config.AiProperties;
import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AiAnalyzeService {

    private final AiClient aiClient;
    private final AiProperties props;

    public AiAnalyzeResponse analyze(AiAnalyzeRequest request) {
        if (props.isMock()) {
            return mockResponse(request);
        }
        return analyzeWithRetry(request);
    }

    /**
     * AI 서버가 일시적으로 불안정할 수 있으므로 재시도 권장.
     * - 네트워크/타임아웃/5xx 등의 예외가 던져지면 자동 재시도.
     */
    @Retryable(
            retryFor = {Exception.class},
            maxAttempts = 3,
            backoff = @Backoff(delay = 700, multiplier = 2.0)
    )
    protected AiAnalyzeResponse analyzeWithRetry(AiAnalyzeRequest request) {
        AiAnalyzeResponse res = aiClient.analyze(request);
        if (res == null) {
            throw new IllegalStateException("AI 서버 응답이 비어있습니다.");
        }
        return res;
    }

    private AiAnalyzeResponse mockResponse(AiAnalyzeRequest request) {
        boolean follow = request.getQuestionText() != null && request.getQuestionText().length() % 2 == 0;

        return AiAnalyzeResponse.builder()
                .isFollowUp(follow)
                .nextQuestionText(follow ? "꼬리질문: 방금 답변에서 핵심 근거를 한 가지 더 설명해 주세요." : null)
                .questionText(request.getQuestionText())
                .answerText("MOCK STT: 사용자의 답변 텍스트")
                .feedbackText("MOCK 피드백: 답변 구조(결론-근거-예시)를 명확히 하고 핵심 키워드를 포함하세요.")
                .score(75)
                .feedbackJson("{\"mock\":true}")
                .build();
    }
}
