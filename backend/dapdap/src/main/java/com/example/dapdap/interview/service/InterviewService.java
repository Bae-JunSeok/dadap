package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.request.InterviewCreateRequest;
import com.example.dapdap.interview.dto.response.InterviewCreateResponse;
import com.example.dapdap.interview.dto.response.InterviewTitleResponse;
import com.example.dapdap.interview.dto.response.NextQuestionResponse;
import com.example.dapdap.interview.entity.*;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import com.example.dapdap.learning.repository.QuestionKeywordRepository;
import com.example.dapdap.portfolio.entity.PortfolioQuestion;
import com.example.dapdap.portfolio.repository.PortfolioQuestionRepository;
import com.example.dapdap.question.entity.Category;
import com.example.dapdap.question.entity.Question;
import com.example.dapdap.question.repository.CategoryRepository;
import com.example.dapdap.question.repository.QuestionRepository;
import com.example.dapdap.users.entity.User;
import com.example.dapdap.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final QuestionRepository questionRepository;
    private final PortfolioQuestionRepository portfolioQuestionRepository; // ?섏〈??異붽?
    private final QuestionKeywordRepository questionKeywordRepository;

    @Transactional
    public InterviewCreateResponse createInterview(Long userId, InterviewCreateRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("?좎?瑜?李얠쓣 ???놁뒿?덈떎. userId=" + userId));

        int targetCount = (req.getTargetQuestionCount() == null || req.getTargetQuestionCount() <= 0)
                ? 5
                : req.getTargetQuestionCount();

        Category category = null;
        if (req.getInterviewType() == InterviewType.CS) {
            if (req.getCategoryId() == null) {
                throw new IllegalArgumentException("CS 硫댁젒? categoryId媛 ?꾩슂?⑸땲??");
            }
            category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new IllegalArgumentException("移댄뀒怨좊━瑜?李얠쓣 ???놁뒿?덈떎. categoryId=" + req.getCategoryId()));
        } else {
            if (req.getPortfolioId() == null) {
                throw new IllegalArgumentException("PORTFOLIO 硫댁젒? portfolioId媛 ?꾩슂?⑸땲??");
            }
        }

        Interview interview = Interview.builder()
                .user(user)
                .portfolioId(req.getPortfolioId())
                .interviewType(req.getInterviewType())
                .runMode(req.getRunMode())
                .category(category)
                .status(InterviewStatus.IN_PROGRESS)
                .targetQuestionCount(targetCount)
                .askedCount(0)
                .optionJson(req.getOptionJson())
                .build();

        Interview saved = interviewRepository.save(interview);

        return new InterviewCreateResponse(saved.getId());
    }

    @Transactional
    public NextQuestionResponse nextQuestion(Long userId, Long interviewId) {
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("硫댁젒??李얠쓣 ???놁뒿?덈떎. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("吏꾪뻾 以묒씤 硫댁젒???꾨떃?덈떎. status=" + interview.getStatus());
        }

        interview.startIfNeeded();

        if (interview.isFinishedByCount()) {
            return new NextQuestionResponse(interviewId, null, interview.getAskedCount(), null, false, null, List.of());
        }

        int nextIndex = interview.getAskedCount() + 1;
        InterviewTurn turn;
        List<String> keywords = List.of();

        if (interview.getInterviewType() == InterviewType.CS) {
            // CS 硫댁젒 濡쒖쭅
            long categoryId = interview.getCategory().getId();
            List<Long> usedIds = turnRepository.findUsedQuestionIds(interviewId);

            Question picked = usedIds.isEmpty()
                    ? questionRepository.findRandomMainByCategory(categoryId)
                    .orElseThrow(() -> new IllegalArgumentException("?대떦 移댄뀒怨좊━??吏덈Ц???놁뒿?덈떎. categoryId=" + categoryId))
                    : questionRepository.findRandomMainByCategoryExclude(categoryId, usedIds)
                    .orElseThrow(() -> new IllegalArgumentException("?ъ슜 媛?ν븳 吏덈Ц?????댁긽 ?놁뒿?덈떎. categoryId=" + categoryId));

            keywords = getQuestionKeywords(picked.getId());

            turn = InterviewTurn.builder()
                    .interview(interview)
                    .turnIndex(nextIndex)
                    .followUp(false)
                    .parentTurn(null)
                    .question(picked) // CS 吏덈Ц ?ㅼ젙
                    .portfolioQuestion(null)
                    .questionText(picked.getContent())
                    .analysisStatus(AnalysisStatus.PENDING)
                    .build();

        } else {
            // ?쒕쪟(?ы듃?대━?? 硫댁젒 濡쒖쭅
            Long portfolioId = interview.getPortfolioId();
            if (portfolioId == null) {
                throw new IllegalStateException("?ы듃?대━??硫댁젒??portfolioId媛 ?ㅼ젙?섏? ?딆븯?듬땲??");
            }
            List<Long> usedIds = turnRepository.findUsedPortfolioQuestionIds(interviewId);

            PortfolioQuestion picked = usedIds.isEmpty()
                    ? portfolioQuestionRepository.findRandomMainByPortfolio(portfolioId)
                    .orElseThrow(() -> new IllegalArgumentException("?대떦 ?ы듃?대━?ㅼ뿉 ?앹꽦??吏덈Ц???놁뒿?덈떎. portfolioId=" + portfolioId))
                    : portfolioQuestionRepository.findRandomMainByPortfolioExclude(portfolioId, usedIds)
                    .orElseThrow(() -> new IllegalArgumentException("?ъ슜 媛?ν븳 吏덈Ц?????댁긽 ?놁뒿?덈떎. portfolioId=" + portfolioId));

            turn = InterviewTurn.builder()
                    .interview(interview)
                    .turnIndex(nextIndex)
                    .followUp(false)
                    .parentTurn(null)
                    .question(null)
                    .portfolioQuestion(picked) // ?쒕쪟 吏덈Ц ?ㅼ젙
                    .questionText(picked.getContent())
                    .analysisStatus(AnalysisStatus.PENDING)
                    .build();
        }

        InterviewTurn savedTurn = turnRepository.save(turn);
        interview.increaseAskedCount();

        return new NextQuestionResponse(
                interviewId,
                savedTurn.getId(),
                nextIndex,
                savedTurn.getQuestionText(),
                false,
                null,
                keywords
        );
    }

    @Transactional
    public InterviewTitleResponse updateTitle(Long userId, Long interviewId, String title) {
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("筌롫똻???筌≪뼚??????곷뮸??덈뼄. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.FINISHED) {
            throw new IllegalArgumentException("筌롫똻????ル굝利??뤿선??title??? ?諭???? ??녿릭??щ빍??");
        }

        interview.updateTitle(title);
        return new InterviewTitleResponse(interview.getId(), interview.getTitle());
    }

    private List<String> getQuestionKeywords(Long questionId) {
        if (questionId == null) {
            return List.of();
        }
        return questionKeywordRepository.findKeywordsByQuestionId(questionId);
    }
}
