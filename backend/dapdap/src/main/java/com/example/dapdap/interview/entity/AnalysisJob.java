package com.example.dapdap.interview.entity;

import com.example.dapdap.global.entity.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@Entity
@Table(
        name = "analysis_jobs",
        indexes = {
                @Index(name = "idx_analysis_jobs_turn", columnList = "interview_id, turn_id"),
                @Index(name = "idx_analysis_jobs_status", columnList = "status")
        }
)
public class AnalysisJob extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "analysis_job_id")
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AnalysisJobType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AnalysisJobStatus status;

    @Column(name = "interview_id", nullable = false)
    private Long interviewId;

    @Column(name = "turn_id", nullable = false)
    private Long turnId;

    // 비디오 분석 결과(면접 종료 후 조회용)
    @Lob
    @Column(name = "result_json", columnDefinition = "json")
    private String resultJson;

    // 비디오 분석 입력(MediaPipe 원본)
    @Lob
    @Column(name = "input_json", columnDefinition = "json")
    private String inputJson;

    @Column(name = "score")
    private Integer score;

    @Column(name = "error_message", length = 500)
    private String errorMessage;

    public static AnalysisJob queuedVideo(Long interviewId, Long turnId, String inputJson) {
        AnalysisJob j = new AnalysisJob();
        j.type = AnalysisJobType.VIDEO;
        j.status = AnalysisJobStatus.QUEUED;
        j.interviewId = interviewId;
        j.turnId = turnId;
        j.inputJson = inputJson;
        return j;
    }

    public void markRunning() {
        this.status = AnalysisJobStatus.RUNNING;
    }

    public void markDone(String resultJson, Integer score) {
        this.status = AnalysisJobStatus.DONE;
        this.resultJson = resultJson;
        this.score = score;
    }

    public void markFailed(String errorMessage) {
        this.status = AnalysisJobStatus.FAILED;
        this.errorMessage = errorMessage;
    }
}
