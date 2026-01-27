package com.example.dapdap.portfolio.repository;

import com.example.dapdap.portfolio.entity.PortfolioQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PortfolioQuestionRepository extends JpaRepository<PortfolioQuestion, Long> {
    // 특정 포트폴리오의 질문을 조회하거나 삭제할 때 사용
}