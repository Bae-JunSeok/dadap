package com.example.dapdap.learning.repository;

import com.example.dapdap.learning.entity.Question;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    Page<Question> findByCategory_CategoryId(Long categoryId, Pageable pageable);
}
