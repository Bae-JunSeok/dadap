package com.example.dapdap.interview.repository;

import com.example.dapdap.interview.entity.InterviewTurn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {

    Optional<InterviewTurn> findByIdAndInterview_Id(Long turnId, Long interviewId);

    List<InterviewTurn> findByInterview_IdOrderByTurnIndexAsc(Long interviewId);

    /**
     * 특정 면접에서 가장 마지막 차례(turn)를 조회
     * @param interviewId 면접 ID
     * @return 가장 마지막 InterviewTurn
     */
    Optional<InterviewTurn> findFirstByInterviewIdOrderByTurnIndexDesc(Long interviewId);

    @Query("""
        select t.question.id
        from InterviewTurn t
        where t.interview.id = :interviewId
          and t.question is not null
    """)
    List<Long> findUsedQuestionIds(@Param("interviewId") Long interviewId);

    @Query("""
        select t.portfolioQuestion.id
        from InterviewTurn t
        where t.interview.id = :interviewId
          and t.portfolioQuestion is not null
    """)
    List<Long> findUsedPortfolioQuestionIds(@Param("interviewId") Long interviewId);

}
