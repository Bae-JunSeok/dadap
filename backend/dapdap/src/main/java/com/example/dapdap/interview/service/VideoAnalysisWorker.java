package com.example.dapdap.interview.service;

import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import com.example.dapdap.ai.service.AiAnalyzeService;
import com.example.dapdap.interview.entity.AnalysisJob;
import com.example.dapdap.interview.repository.AnalysisJobRepository;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.question.entity.Question;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class VideoAnalysisWorker {

    private final AnalysisJobRepository jobRepository;
    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final AiAnalyzeService aiAnalyzeService;

    @Async("analysisTaskExecutor")
    @Transactional
    public void runVideoAnalysisAsync(Long jobId, Long userId) {
        AnalysisJob job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("job not found. id=" + jobId));

        job.markRunning();

        try {
            // 권한/존재 확인
            interviewRepository.findByIdAndUser_Id(job.getInterviewId(), userId)
                    .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + job.getInterviewId()));

            var turn = turnRepository.findByIdAndInterview_Id(job.getTurnId(), job.getInterviewId())
                    .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + job.getTurnId()));

            Question question = turn.getQuestion();
            Long questionId = question != null ? question.getId() : null;
            String modelAnswer = question != null ? question.getModelAnswer() : null;

            AiAnalyzeRequest req = new AiAnalyzeRequest(
                    job.getInterviewId(),
                    job.getTurnId(),
                    turn.getQuestionText(),
                    null,
                    turn.getVideoKey(),
                    questionId,
                    modelAnswer,
                    List.of(),
                    List.of()
            );

            AiAnalyzeResponse aiRes = aiAnalyzeService.analyzeVideo(req);

            // 비디오 결과는 AnalysisJob에 저장(면접 종료 후 조회)
            // 필요 시 aiRes.feedbackJson 안에 표정/시선/제스처 등 비디오 분석 결과를 넣어주면 됨.
            job.markDone(aiRes.getFeedbackJson(), aiRes.getScore());

        } catch (Exception e) {
            log.error("AI video analyze failed: jobId={}, interviewId={}, turnId={}",
                    jobId, job.getInterviewId(), job.getTurnId(), e);
            job.markFailed(e.getMessage());
        }
    }
}
