package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.response.TurnMediaUploadResponse;
import com.example.dapdap.interview.entity.Interview;
import com.example.dapdap.interview.entity.InterviewStatus;
import com.example.dapdap.interview.entity.InterviewTurn;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.storage.dto.S3UploadResponse;
import com.example.dapdap.storage.service.S3KeyFactory;
import com.example.dapdap.storage.service.S3UploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class InterviewTurnService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;

    private final S3UploadService s3UploadService;
    private final S3KeyFactory keyFactory;

    @Transactional
    public TurnMediaUploadResponse uploadAudio(Long userId, Long interviewId, Long turnId, MultipartFile audioFile) {
        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("ë©´ì ‘??ì°¾ì„ ???†ìŠµ?ˆë‹¤. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("ì§„í–‰ ì¤‘ì¸ ë©´ì ‘???„ë‹™?ˆë‹¤. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?´ì„ ì°¾ì„ ???†ìŠµ?ˆë‹¤. turnId=" + turnId));

        String key = keyFactory.interviewAudioKey(interviewId, turn.getTurnIndex());
        S3UploadResponse uploaded = s3UploadService.upload(audioFile, key);

        // DB??key ?€??
        // (ê¸°ì¡´???…ë¡œ?œëœ ?¤ê? ?ˆë‹¤ë©???–´?°ê¸° ?•ì±…: ?¨ìˆœ overwrite)
        setAudioKey(turn, uploaded.getKey());

        return new TurnMediaUploadResponse(
                interviewId,
                turnId,
                turn.getTurnIndex(),
                "AUDIO",
                uploaded.getKey(),
                uploaded.getSize(),
                uploaded.getContentType()
        );
    }

    @Transactional
    public TurnMediaUploadResponse uploadVideo(Long userId, Long interviewId, Long turnId, MultipartFile videoFile) {
        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("ë©´ì ‘??ì°¾ì„ ???†ìŠµ?ˆë‹¤. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("ì§„í–‰ ì¤‘ì¸ ë©´ì ‘???„ë‹™?ˆë‹¤. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?´ì„ ì°¾ì„ ???†ìŠµ?ˆë‹¤. turnId=" + turnId));

        String key = keyFactory.interviewVideoKey(interviewId, turn.getTurnIndex());
        S3UploadResponse uploaded = s3UploadService.upload(videoFile, key);

        // DB??key ?€??
        setVideoKey(turn, uploaded.getKey());

        return new TurnMediaUploadResponse(
                interviewId,
                turnId,
                turn.getTurnIndex(),
                "VIDEO",
                uploaded.getKey(),
                uploaded.getSize(),
                uploaded.getContentType()
        );
    }

    private void setAudioKey(InterviewTurn turn, String key) {
        // setterê°€ ?†ë‹¤ë©??„ë˜ ì¤??˜ë‚˜ë¡?ì²˜ë¦¬:
        // 1) ?”í‹°?°ì— updateAudioKey/updateVideoKey ë©”ì„œ??ì¶”ê? (ê¶Œì¥)
        // 2) Reflection/field ?‘ê·¼(ë¹„ê¶Œ??
        //
        // ?¬ê¸°?œëŠ” ?”í‹°?°ì— ë©”ì„œ?œë? ì¶”ê??˜ëŠ” ?„ì œë¥??¡ë‹ˆ??
        turn.updateAudioKey(key);
    }

    private void setVideoKey(InterviewTurn turn, String key) {
        turn.updateVideoKey(key);
    }
}
