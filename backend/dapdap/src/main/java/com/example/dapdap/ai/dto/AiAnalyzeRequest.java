package com.example.dapdap.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AiAnalyzeRequest {
    private Long interviewId;
    private Long turnId;

    private String questionText;

    private String audioKey; // 필수
    private String videoKey; // 선택
}
