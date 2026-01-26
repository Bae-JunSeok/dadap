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
public class InterviewAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final QuestionRepository questionRepository;

    private final AiAnalyzeService aiAnalyzeService;

    @Transactional
    public AnalyzeTurnResponse analyzeTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("硫댁젒??李얠쓣 ???놁뒿?덈떎. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("吏꾪뻾 以묒씤 硫댁젒???꾨떃?덈떎. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?댁쓣 李얠쓣 ???놁뒿?덈떎. turnId=" + turnId));

        // 遺꾩꽍 議곌굔 寃利?
        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("遺꾩꽍???꾪빐 audioKey媛 ?꾩슂?⑸땲?? 癒쇱? ?ㅻ뵒???낅줈?쒕? ?꾨즺?섏꽭??");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE) {
            throw new IllegalArgumentException("?대? 遺꾩꽍 ?꾨즺???댁엯?덈떎.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("?꾩옱 遺꾩꽍 以묒씤 ?댁엯?덈떎.");
        }

        // 以묐났 ?몄텧 諛⑹?: AI ?몄텧 ?꾩뿉 RUNNING ?쒖떆
        turn.markAnalysisRunning();

        Question question = turn.getQuestion();
        Long questionId = question != null ? question.getId() : null;
        String modelAnswer = question != null ? question.getModelAnswer() : null;

        AiAnalyzeRequest req = new AiAnalyzeRequest(
                interviewId,
                turnId,
                turn.getQuestionText(),
                turn.getAudioKey(),
                turn.getVideoKey(),
                questionId,
                modelAnswer,
                List.of(),
                List.of()
        );

        AiAnalyzeResponse aiRes;
        try {
            aiRes = aiAnalyzeService.analyze(req);
        } catch (Exception e) {
            log.error("AI analyze failed: interviewId={}, turnId={}", interviewId, turnId, e);
            turn.markAnalysisFailed();
            throw new IllegalStateException("AI 遺꾩꽍 ?ㅽ뙣: " + e.getMessage(), e);
        }

        // ?꾩옱 ?댁뿉 遺꾩꽍 寃곌낵 ???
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

        // 硫댁젒 醫낅즺 ?먮떒 (理쒖쥌)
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
