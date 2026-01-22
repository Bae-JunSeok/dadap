package com.example.dapdap.interview.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class NextQuestionResponse {
    private Long interviewId;
    private Long turnId;
    private int turnIndex;
    private String questionText;
    private boolean isFollowUp;
    private Long parentTurnId; // 메인 질문이면 null
}
