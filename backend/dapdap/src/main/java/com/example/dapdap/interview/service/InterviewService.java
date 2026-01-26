package com.example.dapdap.interview.service;

import com.example.dapdap.interview.dto.request.InterviewCreateRequest;
import com.example.dapdap.interview.dto.response.InterviewCreateResponse;
import com.example.dapdap.interview.dto.response.NextQuestionResponse;
import com.example.dapdap.interview.entity.*;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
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

    @Transactional
    public InterviewCreateResponse createInterview(Long userId, InterviewCreateRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("유저를 찾을 수 없습니다. userId=" + userId));

        // 정책: targetQuestionCount 기본값
        int targetCount = (req.getTargetQuestionCount() == null || req.getTargetQuestionCount() <= 0)
                ? 5
                : req.getTargetQuestionCount();

        Category category = null;
        if (req.getInterviewType() == InterviewType.CS) {
            if (req.getCategoryId() == null) {
                throw new IllegalArgumentException("CS 면접은 categoryId가 필요합니다.");
            }
            category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new IllegalArgumentException("카테고리를 찾을 수 없습니다. categoryId=" + req.getCategoryId()));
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
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        interview.startIfNeeded();

        if (interview.isFinishedByCount()) {
            interview.finish();
            return new NextQuestionResponse(interviewId, null, interview.getAskedCount(), null, false, null);
        }

        if (interview.getInterviewType() != InterviewType.CS) {
            // 포트폴리오 면접은 질문 선택 정책이 아직 없으니, 일단 명시적으로 막아둠
            throw new IllegalArgumentException("PORTFOLIO 면접의 질문 제공 로직은 아직 구현되지 않았습니다.");
        }

        long categoryId = interview.getCategory().getId();

        // 중복 방지: 이 면접에서 이미 사용한 question_id들을 제외하고 랜덤 선택
        List<Long> usedIds = turnRepository.findUsedQuestionIds(interviewId);

        Question picked = usedIds.isEmpty()
                ? questionRepository.findRandomMainByCategory(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("해당 카테고리에 질문이 없습니다. categoryId=" + categoryId))
                : questionRepository.findRandomMainByCategoryExclude(categoryId, usedIds)
                .orElseThrow(() -> new IllegalArgumentException("사용 가능한 질문이 더 이상 없습니다. categoryId=" + categoryId));

        int nextIndex = interview.getAskedCount() + 1;

        InterviewTurn turn = InterviewTurn.builder()
                .interview(interview)
                .turnIndex(nextIndex)
                .followUp(false)
                .parentTurn(null)
                .question(picked)
                .questionText(picked.getContent())
                .analysisStatus(AnalysisStatus.PENDING)
                .build();

        InterviewTurn savedTurn = turnRepository.save(turn);

        // askedCount는 “질문을 클라이언트에 발급한 시점”에 올리는 게 일반적으로 안정적
        interview.increaseAskedCount();

        // 질문 반환
        return new NextQuestionResponse(
                interviewId,
                savedTurn.getId(),
                nextIndex,
                savedTurn.getQuestionText(),
                false,
                null
        );
    }
}
