package com.example.dapdap.interview.service;

import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import com.example.dapdap.ai.service.AiAnalyzeService;
import com.example.dapdap.interview.dto.response.AnalyzeTurnResponse;
import com.example.dapdap.interview.dto.response.NextQuestionResponse;
import com.example.dapdap.interview.entity.*;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.question.entity.Question;
import com.example.dapdap.question.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewAudioAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final QuestionRepository questionRepository;
    private final AiAnalyzeService aiAnalyzeService;
    private final InterviewService interviewService;

    @Transactional
    public AnalyzeTurnResponse analyzeAudioTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("인터뷰를 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 인터뷰가 아닙니다. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("해당 턴을 찾을 수 없습니다. turnId=" + turnId));

        // 오디오 분석 조건 검사
        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("분석을 위해 audioKey가 필요합니다. 먼저 오디오 업로드를 완료해주세요.");
        }

        // analysisStatus가 DONE/RUNNING이면 재실행 금지
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE) {
            throw new IllegalArgumentException("이미 오디오 분석이 완료되었습니다.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("현재 오디오 분석이 진행 중입니다.");
        }

        // 분석 시작 전에 상태 변경
        turn.markAnalysisRunning();

        Question question = turn.getQuestion();
        Long questionId = question != null ? question.getId() : null;
        String modelAnswer = question != null ? question.getModelAnswer() : null;

        // 오디오 분석 요청 payload (videoKey 없음)
        AiAnalyzeRequest req = new AiAnalyzeRequest(
                interviewId,
                turnId,
                turn.getQuestionText(),
                turn.getAudioKey(),
                null,
                questionId,
                modelAnswer,
                List.of(),
                List.of()
        );

        AiAnalyzeResponse aiRes;
        try {
            aiRes = aiAnalyzeService.analyzeAudio(req);
        } catch (Exception e) {
            log.error("AI audio analyze failed: interviewId={}, turnId={}", interviewId, turnId, e);
            turn.markAnalysisFailed();
            throw new IllegalStateException("오디오 분석 실패: " + e.getMessage(), e);
        }

        // 오디오 분석 결과 적용 (STT/피드백/점수)
        turn.applyAnalysisResult(
                aiRes.getAnswerText(),
                aiRes.getFeedbackText(),
                aiRes.getFeedbackJson(),
                aiRes.getScore()
        );
        turn.markAnalysisDone();

        NextQuestionResponse nextTurn = null;
        Long selectedQuestionId = aiRes.getSelectedQuestionId();
        String selectedQuestionText = aiRes.getSelectedQuestionText();

        if (selectedQuestionId != null && selectedQuestionId == -1L) {
            nextTurn = interviewService.nextQuestion(userId, interviewId);
        } else if (selectedQuestionId != null || (selectedQuestionText != null && !selectedQuestionText.isBlank())) {
            if (interview.isFinishedByCount()) {
                interview.finish();
            } else {
                int nextIndex = interview.getAskedCount() + 1;

                Question nextQuestion = null;
                String nextText = selectedQuestionText;

                if (selectedQuestionId != null) {
                    nextQuestion = questionRepository.findById(selectedQuestionId)
                            .orElseThrow(() -> new IllegalArgumentException("question not found. id=" + selectedQuestionId));
                    if (nextText == null || nextText.isBlank()) {
                        nextText = nextQuestion.getContent();
                    }
                }

                if (nextText == null || nextText.isBlank()) {
                    throw new IllegalStateException("AI response missing selected question text.");
                }

                InterviewTurn next = InterviewTurn.builder()
                        .interview(interview)
                        .turnIndex(nextIndex)
                        .followUp(false)
                        .parentTurn(null)
                        .question(nextQuestion)
                        .questionText(nextText)
                        .analysisStatus(AnalysisStatus.PENDING)
                        .build();

                InterviewTurn saved = turnRepository.save(next);
                interview.increaseAskedCount();

                nextTurn = new NextQuestionResponse(
                        interviewId,
                        saved.getId(),
                        nextIndex,
                        saved.getQuestionText(),
                        false,
                        null
                );
            }
        }

        boolean finished = false;
        if (interview.isFinishedByCount()) {
            interview.finish();
            finished = true;
        }

        return new AnalyzeTurnResponse(
                finished,
                interviewId,
                turn.getId(),
                turn.getTurnIndex(),
                turn.getQuestionText(),
                turn.getAnswerText(),
                turn.getFeedbackText(),
                turn.isFollowUp(),
                nextTurn
        );
    }
}
