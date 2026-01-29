package com.example.dapdap.interview.service;

import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import com.example.dapdap.ai.service.AiAnalyzeService;
import com.example.dapdap.interview.dto.response.AnalyzeTurnResponse;
import com.example.dapdap.interview.dto.response.NextQuestionResponse;
import com.example.dapdap.interview.entity.*;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.learning.repository.QuestionKeywordRepository;
import com.example.dapdap.question.entity.Question;
import com.example.dapdap.question.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final QuestionRepository questionRepository;
    private final QuestionKeywordRepository questionKeywordRepository;

    private final AiAnalyzeService aiAnalyzeService;

    @Transactional
    public AnalyzeTurnResponse analyzeTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("硫댁젒??李얠쓣 ???놁뒿?덈떎. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("吏꾪뻾 以묒씤 硫댁젒???꾨떃?덈떎. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?댁쓣 李얠쓣 ???놁뒿?덈떎. turnId=" + turnId));

        // 遺꾩꽍 議곌굔 寃利?
        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("遺꾩꽍???꾪빐 audioKey媛 ?꾩슂?⑸땲?? 癒쇱? ?ㅻ뵒???낅줈?쒕? ?꾨즺?댁＜?몄슂.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE) {
            throw new IllegalArgumentException("?대? 遺꾩꽍???꾨즺?섏뿀?듬땲??");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("?꾩옱 遺꾩꽍??吏꾪뻾 以묒엯?덈떎.");
        }

        // 遺꾩꽍 ?쒖옉 ?꾩뿉 ?곹깭 蹂寃?
        turn.markAnalysisRunning();

        Question question = turn.getQuestion();
        Long questionId = question != null ? question.getId() : null;
        String modelAnswer = question != null ? question.getModelAnswer() : null;

        List<AiAnalyzeRequest.NextQuestionCandidate> nextQuestionCandidates = collectQuestionCandidates(question);
        List<String> keyTerms = collectQuestionKeyTerms(question);

        AiAnalyzeRequest req = new AiAnalyzeRequest(
            interviewId,
            turnId,
            turn.getQuestionText(),
            turn.getAudioKey(),
            turn.getVideoKey(),
            questionId,
            modelAnswer,
            keyTerms,
            nextQuestionCandidates
        );

        AiAnalyzeResponse aiRes;
        try {
            aiRes = aiAnalyzeService.analyze(req);
        } catch (Exception e) {
            log.error("AI analyze failed: interviewId={}, turnId={}", interviewId, turnId, e);
            turn.markAnalysisFailed();
            throw new IllegalStateException("AI 遺꾩꽍 ?ㅽ뙣: " + e.getMessage(), e);
        }

        // ?꾩옱 ?댁뿉 遺꾩꽍 寃곌낵 ?곸슜
        turn.applyAnalysisResult(
                aiRes.getAnswerText(),
                aiRes.getFeedbackText(),
                aiRes.getFeedbackJson(),
                aiRes.getScore()
        );
        turn.markAnalysisDone();

        interview.increaseAskedCount();
        boolean reachedTarget = interview.isFinishedByCount();
        NextQuestionResponse nextTurn = null;
        if (!reachedTarget) {
            Long selectedQuestionId = aiRes.getSelectedQuestionId();
            String selectedQuestionText = aiRes.getSelectedQuestionText();

            if (selectedQuestionId != null || (selectedQuestionText != null && !selectedQuestionText.isBlank())) {
                int nextIndex = interview.getAskedCount() + 1;

                Question nextQuestion = null;
                String nextText = selectedQuestionText;
                List<String> keywords = List.of();

                if (selectedQuestionId != null) {
                    nextQuestion = questionRepository.findById(selectedQuestionId)
                            .orElseThrow(() -> new IllegalArgumentException("question not found. id=" + selectedQuestionId));
                    if (nextText == null || nextText.isBlank()) {
                        throw new IllegalStateException("AI response missing selected question text.");
                    }
                    keywords = getQuestionKeywords(selectedQuestionId);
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

                nextTurn = new NextQuestionResponse(
                        interviewId,
                        saved.getId(),
                        nextIndex,
                        saved.getQuestionText(),
                        false,
                        null,
                        keywords
                );
            }
        }

        // 硫댁젒 醫낅즺 ?щ? ?뺤씤 (吏덈Ц ??湲곗?)
        boolean finished = false;
        boolean lastTurn = reachedTarget || nextTurn == null;
        if (lastTurn) {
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

    private List<AiAnalyzeRequest.NextQuestionCandidate> collectQuestionCandidates(Question question) {
        if (question == null) {
            return List.of();
        }
        List<AiAnalyzeRequest.NextQuestionCandidate> candidates = new ArrayList<>();
        appendQuestionChildren(question.getId(), candidates);
        return candidates;
    }

    private void appendQuestionChildren(Long parentId, List<AiAnalyzeRequest.NextQuestionCandidate> accumulator) {
        questionRepository.findByParent_IdOrderByIdAsc(parentId).forEach(child -> {
            accumulator.add(new AiAnalyzeRequest.NextQuestionCandidate(child.getId(), child.getContent()));
            appendQuestionChildren(child.getId(), accumulator);
        });
    }

    private List<String> getQuestionKeywords(Long questionId) {
        if (questionId == null) {
            return List.of();
        }
        return questionKeywordRepository.findKeywordsByQuestionId(questionId);
    }

    private List<String> collectQuestionKeyTerms(Question question) {
        if (question == null) {
            return List.of();
        }
        return questionKeywordRepository.findByQuestion_Id(question.getId()).stream()
                .map(k -> k.getKeyword())
                .filter(k -> k != null && !k.isBlank())
                .toList();
    }
}
