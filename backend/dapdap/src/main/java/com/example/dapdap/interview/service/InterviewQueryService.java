package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.response.InterviewTurnItemResponse;
import com.example.dapdap.interview.dto.response.InterviewTurnsResponse;
import com.example.dapdap.interview.entity.Interview;
import com.example.dapdap.interview.entity.InterviewTurn;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.storage.service.PresignService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewQueryService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final PresignService presignService;

    @Transactional(readOnly = true)
    public InterviewTurnsResponse getTurns(Long userId, Long interviewId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        List<InterviewTurn> turns = turnRepository.findByInterview_IdOrderByTurnIndexAsc(interviewId);

        List<InterviewTurnItemResponse> items = turns.stream()
                .map(t -> new InterviewTurnItemResponse(
                        t.getId(),
                        t.getTurnIndex(),
                        t.isFollowUp(),
                        (t.getParentTurn() != null ? t.getParentTurn().getId() : null),
                        t.getQuestionText(),
                        t.getAnswerText(),
                        t.getFeedbackText(),
                        t.getSttScore(),
                        t.getAnalysisStatus(),
                        presignUrlOrNull(t.getAudioKey()),
                        presignUrlOrNull(t.getVideoKey())
                ))
                .toList();

        return new InterviewTurnsResponse(
                interview.getId(),
                interview.getStatus(),
                interview.getTargetQuestionCount(),
                interview.getAskedCount(),
                items
        );
    }

    private String presignUrlOrNull(String key) {
        if (key == null || key.isBlank()) {
            return null;
        }
        return presignService.presignDownload(key).getUrl();
    }
}
