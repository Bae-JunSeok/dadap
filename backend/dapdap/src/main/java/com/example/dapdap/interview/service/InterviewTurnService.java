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
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        String key = keyFactory.interviewAudioKey(interviewId, turn.getTurnIndex());
        S3UploadResponse uploaded = s3UploadService.upload(audioFile, key);

        // DB에 key 저장
        // (기존에 업로드된 키가 있다면 덮어쓰기 정책: 단순 overwrite)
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
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        String key = keyFactory.interviewVideoKey(interviewId, turn.getTurnIndex());
        S3UploadResponse uploaded = s3UploadService.upload(videoFile, key);

        // DB에 key 저장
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
        // setter가 없다면 아래 중 하나로 처리:
        // 1) 엔티티에 updateAudioKey/updateVideoKey 메서드 추가 (권장)
        // 2) Reflection/field 접근(비권장)
        //
        // 여기서는 엔티티에 메서드를 추가하는 전제를 둡니다.
        turn.updateAudioKey(key);
    }

    private void setVideoKey(InterviewTurn turn, String key) {
        turn.updateVideoKey(key);
    }
}
