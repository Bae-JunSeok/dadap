package com.example.dapdap.ai.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AiAnalyzeRequest {
    private Long interviewId;
    private Long turnId;
    private String questionText;

    private String audioKey; // 오디오 분석 시 필수
    private String videoKey; // 비디오 분석 시 필수

    // 오디오 전용
    public static AiAnalyzeRequest audioOnly(Long interviewId, Long turnId, String questionText, String audioKey) {
        return new AiAnalyzeRequest(interviewId, turnId, questionText, audioKey, null);
    }

    // 비디오 전용
    public static AiAnalyzeRequest videoOnly(Long interviewId, Long turnId, String questionText, String videoKey) {
        return new AiAnalyzeRequest(interviewId, turnId, questionText, null, videoKey);
    }
}
