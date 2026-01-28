package com.example.dapdap.interview.repository;

import com.example.dapdap.interview.entity.Interview;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InterviewRepository extends JpaRepository<Interview, Long> {
    Optional<Interview> findByIdAndUser_Id(Long interviewId, Long userId);

    List<Interview> findByUser_IdOrderByCreatedAtDesc(Long userId);
}
