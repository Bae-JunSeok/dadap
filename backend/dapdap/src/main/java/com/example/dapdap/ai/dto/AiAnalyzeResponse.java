package com.example.dapdap.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiAnalyzeResponse {

    private boolean isFollowUp;
    private String nextQuestionText; // isFollowUp=true일 때 꼬리질문 텍스트

    private String answerText;       // STT 결과
    private String questionText;     // 평가 대상 질문(보통 request.questionText와 동일)

    private String feedbackText;     // 질문별 피드백

    private Integer score;           // 선택
    private String feedbackJson;     // 선택(JSON 문자열)
}
