package com.example.dapdap.learning.repository;

import com.example.dapdap.learning.entity.QuestionKeyword;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionKeywordRepository extends JpaRepository<QuestionKeyword, Long> {
    List<QuestionKeyword> findByQuestion_Id(Long questionId);
}
