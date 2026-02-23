package com.example.dapdap.interview.controller;

import com.example.dapdap.auth.domain.CustomUserDetails;
import com.example.dapdap.global.response.GlobalApiResponse;
import com.example.dapdap.interview.dto.response.TurnMediaUploadResponse;
import com.example.dapdap.interview.service.InterviewTurnService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/interviews")
public class InterviewTurnController {

    private final InterviewTurnService interviewTurnService;

    @org.springframework.beans.factory.annotation.Value("${app.security.enabled:true}")
    private boolean securityEnabled;

    @PostMapping("/{interviewId}/turns/{turnId}/upload-audio")
    public GlobalApiResponse<TurnMediaUploadResponse> uploadAudio(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long interviewId,
            @PathVariable Long turnId,
            @RequestPart MultipartFile audioFile
    ) {
        Long userId = (userDetails != null) ? userDetails.getUser().getId() 
                     : (!securityEnabled ? 1L : null);
        if (userId == null) throw new IllegalArgumentException("사용자 인증 정보가 필요합니다.");
        return GlobalApiResponse.ok(
                "오디오 업로드가 완료되었습니다.",
                interviewTurnService.uploadAudio(userId, interviewId, turnId, audioFile)
        );
    }

    @PostMapping("/{interviewId}/turns/{turnId}/upload-video")
    public GlobalApiResponse<TurnMediaUploadResponse> uploadVideo(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long interviewId,
            @PathVariable Long turnId,
            @RequestPart MultipartFile videoFile
    ) {
        Long userId = (userDetails != null) ? userDetails.getUser().getId() 
                     : (!securityEnabled ? 1L : null);
        if (userId == null) throw new IllegalArgumentException("사용자 인증 정보가 필요합니다.");
        return GlobalApiResponse.ok(
                "비디오 업로드가 완료되었습니다.",
                interviewTurnService.uploadVideo(userId, interviewId, turnId, videoFile)
        );
    }
}
