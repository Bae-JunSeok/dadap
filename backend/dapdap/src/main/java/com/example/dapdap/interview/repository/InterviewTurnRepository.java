package com.example.dapdap.interview.repository;

import com.example.dapdap.interview.entity.InterviewTurn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface InterviewTurnRepository extends JpaRepository<InterviewTurn, Long> {

    Optional<InterviewTurn> findByIdAndInterview_Id(Long turnId, Long interviewId);

    List<InterviewTurn> findByInterview_IdOrderByTurnIndexAsc(Long interviewId);

    @Query("""
        select t.question.id
        from InterviewTurn t
        where t.interview.id = :interviewId
          and t.question is not null
    """)
    List<Long> findUsedQuestionIds(Long interviewId);

}
