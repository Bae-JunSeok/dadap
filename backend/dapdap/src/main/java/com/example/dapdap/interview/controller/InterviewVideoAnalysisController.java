package com.example.dapdap.interview.controller;

import com.example.dapdap.auth.domain.CustomUserDetails;
import com.example.dapdap.global.response.GlobalApiResponse;
import com.example.dapdap.interview.dto.response.VideoAnalysisAcceptedResponse;
import com.example.dapdap.interview.dto.response.VideoAnalysisJobStartResponse;
import com.example.dapdap.interview.dto.response.VideoAnalysisResultResponse;
import com.example.dapdap.interview.service.InterviewVideoAnalysisService;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/interviews")
public class InterviewVideoAnalysisController {

    private final InterviewVideoAnalysisService videoAnalysisService;

    @org.springframework.beans.factory.annotation.Value("${app.security.enabled:true}")
    private boolean securityEnabled;

    @PostMapping("/{interviewId}/turns/{turnId}/video-analysis")
    public GlobalApiResponse<VideoAnalysisAcceptedResponse> submitVideoAnalysis(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long interviewId,
            @PathVariable Long turnId,
            @RequestBody JsonNode payload
    ) {
        Long userId = (userDetails != null) ? userDetails.getUser().getId() 
                     : (!securityEnabled ? 1L : null);
        if (userId == null) throw new IllegalArgumentException("사용자 인증 정보가 필요합니다.");
        return GlobalApiResponse.of(
                HttpStatus.ACCEPTED,
                "VIDEO_ANALYSIS_ACCEPTED",
                videoAnalysisService.submitVideoAnalysis(userId, interviewId, turnId, payload)
        );
    }

    @GetMapping("/{interviewId}/turns/{turnId}/video-analysis")
    public GlobalApiResponse<VideoAnalysisResultResponse> getVideoAnalysis(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long interviewId,
            @PathVariable Long turnId
    ) {
        Long userId = (userDetails != null) ? userDetails.getUser().getId() 
                     : (!securityEnabled ? 1L : null);
        if (userId == null) throw new IllegalArgumentException("사용자 인증 정보가 필요합니다.");
        return GlobalApiResponse.ok(
                videoAnalysisService.getVideoAnalysis(userId, interviewId, turnId)
        );
    }
}
