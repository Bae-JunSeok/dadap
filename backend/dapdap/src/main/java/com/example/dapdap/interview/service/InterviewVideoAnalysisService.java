package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.request.VideoAnalysisRequest;
import com.example.dapdap.interview.dto.response.VideoAnalysisAcceptedResponse;
import com.example.dapdap.interview.dto.response.VideoAnalysisJobStartResponse;
import com.example.dapdap.interview.dto.response.VideoAnalysisResultResponse;
import com.example.dapdap.interview.entity.AnalysisJob;
import com.example.dapdap.interview.entity.AnalysisJobStatus;
import com.example.dapdap.interview.entity.Interview;
import com.example.dapdap.interview.entity.InterviewStatus;
import com.example.dapdap.interview.repository.AnalysisJobRepository;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewVideoAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final AnalysisJobRepository jobRepository;
    private final VideoAnalysisWorker videoAnalysisWorker;
    private final ObjectMapper objectMapper;

    @Transactional
    public VideoAnalysisJobStartResponse startVideoAnalysis(Long userId, Long interviewId, Long turnId) {
        throw new IllegalArgumentException("비디오 분석은 /api/interviews/{interviewId}/turns/{turnId}/video-analysis API로 요청해야 합니다.");
    }

    @Transactional
    public VideoAnalysisAcceptedResponse submitVideoAnalysis(Long userId, Long interviewId, Long turnId, VideoAnalysisRequest request) {
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        String inputJson = writeJson(request);

        AnalysisJob job = AnalysisJob.queuedVideo(interviewId, turnId, inputJson);
        AnalysisJob saved = jobRepository.save(job);

        videoAnalysisWorker.runVideoAnalysisAsync(saved.getId(), userId);

        return new VideoAnalysisAcceptedResponse(interviewId, turnId, "PROCESSING");
    }

    @Transactional(readOnly = true)
    public VideoAnalysisResultResponse getVideoAnalysis(Long userId, Long interviewId, Long turnId) {
        interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        AnalysisJob job = jobRepository.findTopByInterviewIdAndTurnIdOrderByIdDesc(interviewId, turnId)
                .orElseThrow(() -> new IllegalArgumentException("video analysis job not found."));

        String status = mapStatus(job.getStatus());
        if (job.getStatus() != AnalysisJobStatus.DONE || job.getResultJson() == null) {
            return new VideoAnalysisResultResponse(status, null, null, null, null);
        }

        JsonNode res = readJson(job.getResultJson());
        Integer totalScore = res.hasNonNull("total_score") ? res.get("total_score").asInt() : null;
        String feedbackTitle = res.hasNonNull("feedback_title") ? res.get("feedback_title").asText() : null;
        String coachingMessage = res.hasNonNull("coaching_message") ? res.get("coaching_message").asText() : null;
        List<String> detailedFeedback = res.hasNonNull("detailed_feedback")
                ? objectMapper.convertValue(res.get("detailed_feedback"), objectMapper.getTypeFactory().constructCollectionType(List.class, String.class))
                : null;

        return new VideoAnalysisResultResponse(status, totalScore, feedbackTitle, detailedFeedback, coachingMessage);
    }

    private String mapStatus(AnalysisJobStatus status) {
        return switch (status) {
            case QUEUED, RUNNING -> "PROCESSING";
            case DONE -> "DONE";
            case FAILED -> "FAILED";
        };
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("video analysis payload serialization failed.", e);
        }
    }

    private JsonNode readJson(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("video analysis result parsing failed.", e);
        }
    }
}
