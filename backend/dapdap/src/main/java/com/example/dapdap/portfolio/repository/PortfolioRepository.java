package com.example.dapdap.portfolio.repository;

import com.example.dapdap.portfolio.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    // 필요한 경우 추가 메서드 정의 (예: findByUser_Id)
}