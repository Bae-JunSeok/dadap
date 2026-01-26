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

    @Transactional
    public AnalyzeTurnResponse analyzeAudioTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("硫댁젒??李얠쓣 ???놁뒿?덈떎. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("吏꾪뻾 以묒씤 硫댁젒???꾨떃?덈떎. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?댁쓣 李얠쓣 ???놁뒿?덈떎. turnId=" + turnId));

        // ?ㅻ뵒?ㅻ뒗 ?꾩닔
        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("遺꾩꽍???꾪빐 audioKey媛 ?꾩슂?⑸땲?? 癒쇱? ?ㅻ뵒???낅줈?쒕? ?꾨즺?섏꽭??");
        }

        // ?꾩옱 analysisStatus??'?ㅻ뵒??遺꾩꽍 ?곹깭'濡쒕쭔 ?ъ슜 (蹂寃?理쒖냼??
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE) {
            throw new IllegalArgumentException("?대? ?ㅻ뵒??遺꾩꽍 ?꾨즺???댁엯?덈떎.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("?꾩옱 ?ㅻ뵒??遺꾩꽍 以묒씤 ?댁엯?덈떎.");
        }

        // 以묐났 ?몄텧 諛⑹?
        turn.markAnalysisRunning();

        Question question = turn.getQuestion();
        Long questionId = question != null ? question.getId() : null;
        String modelAnswer = question != null ? question.getModelAnswer() : null;

        // ?ㅻ뵒?ㅻ쭔 ?꾩넚 (videoKey ?쒖쇅)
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
            throw new IllegalStateException("?ㅻ뵒??遺꾩꽍 ?ㅽ뙣: " + e.getMessage(), e);
        }

        // ?ㅻ뵒??遺꾩꽍 寃곌낵 ???STT/?쇰뱶諛??먯닔)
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

        if (selectedQuestionId != null || (selectedQuestionText != null && !selectedQuestionText.isBlank())) {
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
