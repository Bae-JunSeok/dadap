package com.example.dapdap.portfolio.entity;


import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Table(name = "portfolio_questions") // DB 테이블명 지정
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PortfolioQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content; // 질문 내용

    @Column(columnDefinition = "VARCHAR(255)")
    private String intent;  // 질문 의도 (AI가 생성해줌)

    @Column(columnDefinition = "VARCHAR(100)")
    private String topic;   // 주제 (중복 방지용 키워드, 메인 질문에만 주로 존재)

    private int depth;      // 0: 메인, 1: 1차 꼬리, 2: 2차 꼬리

    // ==========================================
    // 🔗 연관 관계 매핑 (Relationships)
    // ==========================================

    // 1. 포트폴리오와의 관계 (N:1)
    // 질문은 특정 포트폴리오에 속해야 합니다.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "portfolio_id", nullable = false)
    private Portfolio portfolio;

    // 2. 부모 질문과의 관계 (N:1, 자기 참조)
    // 꼬리 질문은 부모 질문을 가집니다. (메인 질문은 null)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private PortfolioQuestion parent;

    // 3. 자식 질문들과의 관계 (1:N, 자기 참조)
    // 부모 질문을 지우면 꼬리 질문들도 같이 사라지도록 Cascade 설정
    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PortfolioQuestion> children = new ArrayList<>();

    // ==========================================
    // 🛠️ 생성자 (Builder)
    // ==========================================
    @Builder
    public PortfolioQuestion(String content, String intent, String topic, int depth, Portfolio portfolio, PortfolioQuestion parent) {
        this.content = content;
        this.intent = intent;
        this.topic = topic;
        this.depth = depth;
        this.portfolio = portfolio;
        this.parent = parent;
    }

    // ==========================================
    // 🔗 연관 관계 편의 메서드
    // ==========================================

    // 자식 질문을 추가할 때 부모도 자동으로 세팅해주는 메서드
    public void addChild(PortfolioQuestion child) {
        this.children.add(child);
        child.setParent(this);
    }

    // 내부적으로 부모 설정을 위해 사용
    private void setParent(PortfolioQuestion parent) {
        this.parent = parent;
    }
}