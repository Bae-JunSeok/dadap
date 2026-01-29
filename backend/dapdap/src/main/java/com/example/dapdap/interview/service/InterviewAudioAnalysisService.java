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
import com.example.dapdap.portfolio.entity.PortfolioQuestion;
import com.example.dapdap.portfolio.repository.PortfolioQuestionRepository;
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
public class InterviewAudioAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final QuestionRepository questionRepository;
    private final PortfolioQuestionRepository portfolioQuestionRepository;
    private final QuestionKeywordRepository questionKeywordRepository;
    private final AiAnalyzeService aiAnalyzeService;
    private final InterviewService interviewService;

    @Transactional
    public AnalyzeTurnResponse analyzeAudioTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("Î©¥Ï†ë??Ï∞æÏùÑ ???ÜÏäµ?àÎã§. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("ÏßÑÌñâ Ï§ëÏù∏ Î©¥Ï†ë???ÑÎãô?àÎã§. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("?¥ÏùÑ Ï∞æÏùÑ ???ÜÏäµ?àÎã§. turnId=" + turnId));

        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("Î∂ÑÏÑù???ÑÌï¥ audioKeyÍ∞Ä ?ÑÏöî?©Îãà?? Î®ºÏ? ?§Îîî???ÖÎ°ú?úÎ? ?ÑÎ£å?¥Ï£º?∏Ïöî.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE || turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("?¥Î? Î∂ÑÏÑù???ÑÎ£å?òÏóàÍ±∞ÎÇò ÏßÑÌñâ Ï§ëÏûÖ?àÎã§.");
        }

        turn.markAnalysisRunning();

        List<AiAnalyzeRequest.NextQuestionCandidate> nextQuestionCandidates =
            buildNextQuestionCandidates(turn, interview.getInterviewType());

        AiAnalyzeRequest req;
        if (interview.getInterviewType() == InterviewType.CS) {
            Question question = turn.getQuestion();
            // [?òÏ†ï?? ?§Î•∏Ï™?ÏΩîÎìú Î©îÏÑú???¨Ïö©
            List<String> keyTerms = collectQuestionKeyTerms(question);
            req = new AiAnalyzeRequest(
                interviewId, turnId, turn.getQuestionText(), turn.getAudioKey(), null,
                question != null ? question.getId() : null,
                question != null ? question.getModelAnswer() : null,
                keyTerms, nextQuestionCandidates
            );
        } else { // PORTFOLIO
            PortfolioQuestion question = turn.getPortfolioQuestion();
            req = new AiAnalyzeRequest(
                interviewId, turnId, turn.getQuestionText(), turn.getAudioKey(), null,
                question != null ? question.getId() : null,
                question != null ? question.getIntent() : null, // modelAnswer ?Ä??intent ?¨Ïö©
                question != null ? List.of(question.getTopic()) : List.of(), // keyTerms ?Ä??topic ?¨Ïö©
                nextQuestionCandidates
            );
        }

        AiAnalyzeResponse aiRes;
        try {
            aiRes = aiAnalyzeService.analyzeAudio(req, interview.getInterviewType());
        } catch (Exception e) {
            log.error("AI audio analyze failed: interviewId={}, turnId={}", interviewId, turnId, e);
            turn.markAnalysisFailed();
            throw new IllegalStateException("?§Îîî??Î∂ÑÏÑù ?§Ìå®: " + e.getMessage(), e);
        }

        turn.applyAnalysisResult(aiRes.getAnswerText(), aiRes.getFeedbackText(), aiRes.getFeedbackJson(), aiRes.getScore());
        turn.markAnalysisDone();

        interview.increaseAskedCount();
        boolean reachedTarget = interview.isFinishedByCount();
        NextQuestionResponse nextTurn = null;
        if (!reachedTarget) {
            nextTurn = createNextTurnFromAiResponse(userId, interview, aiRes);
        }
        boolean lastTurn = reachedTarget || nextTurn == null;
        boolean finished = false;
        if (lastTurn) {
            interview.finish();
            finished = true;
        }

        return new AnalyzeTurnResponse(
                finished, interviewId, turn.getId(), turn.getTurnIndex(),
                turn.getQuestionText(), turn.getAnswerText(), turn.getFeedbackText(),
                turn.isFollowUp(), nextTurn
        );
    }

    private NextQuestionResponse createNextTurnFromAiResponse(Long userId, Interview interview, AiAnalyzeResponse aiRes) {
        Long selectedQuestionId = aiRes.getSelectedQuestionId();
        String selectedQuestionText = aiRes.getSelectedQuestionText();

        if (selectedQuestionId != null && selectedQuestionId == -1L) {
            NextQuestionResponse fallback = interviewService.nextQuestion(userId, interview.getId());
            return fallback;
        }

        if (selectedQuestionId == null && (selectedQuestionText == null || selectedQuestionText.isBlank())) {
            return null; // AIÍ∞Ä ?§Ïùå ÏßàÎ¨∏??Ï£ºÏ? ?äÏùå
        }

        if (interview.isFinishedByCount()) {
            return null; // Î™©Ìëú ÏßàÎ¨∏ ?òÎ? Ï±ÑÏö∞Î©??§Ïùå ÏßàÎ¨∏ ?ùÏÑ± ????
        }

        int nextIndex = interview.getAskedCount() + 1;
        String nextText = selectedQuestionText;
        InterviewTurn parentTurn = turnRepository.findFirstByInterviewIdOrderByTurnIndexDesc(interview.getId()).orElse(null);

        InterviewTurn.InterviewTurnBuilder turnBuilder = InterviewTurn.builder()
                .interview(interview)
                .turnIndex(nextIndex)
                .followUp(true) // AIÍ∞Ä ?ùÏÑ±??ÏßàÎ¨∏?Ä ?ÑÏÜç ÏßàÎ¨∏?ºÎ°ú Í∞ÑÏ£º
                .parentTurn(parentTurn)
                .analysisStatus(AnalysisStatus.PENDING);

        List<String> keywords = List.of();

        if (interview.getInterviewType() == InterviewType.CS) {
            Question nextQuestion = null;
            if (selectedQuestionId != null) {
                nextQuestion = questionRepository.findById(selectedQuestionId)
                        .orElseThrow(() -> new IllegalArgumentException("question not found. id=" + selectedQuestionId));
                if (nextText == null || nextText.isBlank()) {
                    nextText = nextQuestion.getContent();
                }
                // [?òÏ†ï?? ?ºÏ™Ω ÏΩîÎìú Î©îÏÑú???¨Ïö©
                keywords = getQuestionKeywords(selectedQuestionId);
            }
            turnBuilder.question(nextQuestion);
        } else { // PORTFOLIO
            PortfolioQuestion nextQuestion = null;
            if (selectedQuestionId != null) {
                nextQuestion = portfolioQuestionRepository.findById(selectedQuestionId)
                        .orElseThrow(() -> new IllegalArgumentException("portfolio_question not found. id=" + selectedQuestionId));
                if (nextText == null || nextText.isBlank()) {
                    nextText = nextQuestion.getContent();
                }
            }
            turnBuilder.portfolioQuestion(nextQuestion);
        }

        if (nextText == null || nextText.isBlank()) {
            throw new IllegalStateException("AI response missing selected question text.");
        }
        turnBuilder.questionText(nextText);

        InterviewTurn saved = turnRepository.save(turnBuilder.build());

        return new NextQuestionResponse(
                interview.getId(), saved.getId(), nextIndex, saved.getQuestionText(),
                true, parentTurn != null ? parentTurn.getId() : null, keywords
        );
    }

    private List<AiAnalyzeRequest.NextQuestionCandidate> buildNextQuestionCandidates(InterviewTurn turn, InterviewType interviewType) {
        if (interviewType == InterviewType.CS) {
            return collectQuestionCandidates(turn.getQuestion());
        }
        return collectPortfolioCandidates(turn.getPortfolioQuestion());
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

    private List<AiAnalyzeRequest.NextQuestionCandidate> collectPortfolioCandidates(PortfolioQuestion question) {
        if (question == null) {
            return List.of();
        }
        List<AiAnalyzeRequest.NextQuestionCandidate> candidates = new ArrayList<>();
        appendPortfolioChildren(question.getId(), candidates);
        return candidates;
    }

    private void appendPortfolioChildren(Long parentId, List<AiAnalyzeRequest.NextQuestionCandidate> accumulator) {
        portfolioQuestionRepository.findByParent_Id(parentId).forEach(child -> {
            accumulator.add(new AiAnalyzeRequest.NextQuestionCandidate(child.getId(), child.getContent()));
            appendPortfolioChildren(child.getId(), accumulator);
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
                .map(kw -> kw.getKeyword())
                .filter(k -> k != null && !k.isBlank())
                .toList();
    }
}
