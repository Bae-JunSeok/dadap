package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.response.VideoAnalysisJobStartResponse;
import com.example.dapdap.interview.entity.AnalysisJob;
import com.example.dapdap.interview.entity.Interview;
import com.example.dapdap.interview.entity.InterviewStatus;
import com.example.dapdap.interview.entity.InterviewTurn;
import com.example.dapdap.interview.repository.AnalysisJobRepository;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InterviewVideoAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final AnalysisJobRepository jobRepository;
    private final VideoAnalysisWorker videoAnalysisWorker;

    @Transactional
    public VideoAnalysisJobStartResponse startVideoAnalysis(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        if (turn.getVideoKey() == null || turn.getVideoKey().isBlank()) {
            throw new IllegalArgumentException("비디오 분석을 위해 videoKey가 필요합니다. 먼저 비디오 업로드를 완료하세요.");
        }

        AnalysisJob job = AnalysisJob.queuedVideo(interviewId, turnId);
        AnalysisJob saved = jobRepository.save(job);

        // 비동기 실행(즉시 반환)
        videoAnalysisWorker.runVideoAnalysisAsync(saved.getId(), userId);

        return new VideoAnalysisJobStartResponse(
                interviewId,
                turnId,
                saved.getId(),
                saved.getStatus().name()
        );
    }
}
