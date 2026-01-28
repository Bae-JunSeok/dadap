package com.example.dapdap.portfolio.entity;

import com.example.dapdap.users.entity.User;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Table(name = "portfolios")
@EntityListeners(AuditingEntityListener.class) // 생성일자 자동 관리
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Portfolio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "portfolio_id")
    private Long id;

    // 어떤 유저의 포트폴리오인지 (N:1)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(name = "file_key", nullable = false, length = 500)
    private String fileKey; // S3 저장 키

    @Column(name = "file_url", length = 500)
    private String fileUrl; // S3 접근 URL

    @Column(name = "original_filename")
    private String originalFilename;

    @Column(name = "content_type", length = 100)
    private String contentType;

    @Column(name = "file_size")
    private Long fileSize;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // [핵심] 이 포트폴리오에 달린 AI 질문들 (1:N)
    // CascadeType.ALL: 포트폴리오 지우면 질문도 싹 다 지워짐
    @OneToMany(mappedBy = "portfolio", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PortfolioQuestion> questions = new ArrayList<>();

    @Builder
    public Portfolio(User user, String title, String fileKey, String fileUrl,
                     String originalFilename, String contentType, Long fileSize) {
        this.user = user;
        this.title = title;
        this.fileKey = fileKey;
        this.fileUrl = fileUrl;
        this.originalFilename = originalFilename;
        this.contentType = contentType;
        this.fileSize = fileSize;
    }
}