package com.example.dapdap.interview.service;

import com.example.dapdap.ai.client.AiClient;
import com.example.dapdap.ai.dto.AiReportRequest;
import com.example.dapdap.ai.dto.AiReportResponse;
import com.example.dapdap.ai.dto.AiReportTurnItem;
import com.example.dapdap.interview.dto.response.ReportResponse;
import com.example.dapdap.interview.entity.Report;
import com.example.dapdap.interview.entity.ReportStatus;
import com.example.dapdap.interview.repository.ReportRepository;
import com.example.dapdap.interview.entity.Interview;
import com.example.dapdap.interview.entity.InterviewStatus;
import com.example.dapdap.interview.entity.InterviewTurn;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;
    private final ReportRepository reportRepository;

    private final AiClient aiClient;

    @Transactional(readOnly = true)
    public ReportResponse getReport(Long userId, Long interviewId) {
        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        Report report = reportRepository.findByInterview_Id(interviewId)
                .orElseThrow(() -> new IllegalArgumentException("리포트가 아직 생성되지 않았습니다."));

        return toResponse(interview.getId(), report);
    }

    /**
     * 총괄 리포트 생성 트리거 (MVP: 동기 호출)
     * - FINISHED 인터뷰만 가능
     * - report가 없으면 PENDING으로 생성
     * - DONE이면 그대로 반환
     * - RUNNING이면 현재 상태 반환
     */
    @Transactional
    public ReportResponse generateReport(Long userId, Long interviewId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.FINISHED) {
            throw new IllegalArgumentException("면접이 종료된 후에만 총괄 리포트를 생성할 수 있습니다.");
        }

        Report report = reportRepository.findByInterview_Id(interviewId)
                .orElseGet(() -> reportRepository.save(
                        Report.builder()
                                .interview(interview)
                                .status(ReportStatus.PENDING)
                                .totalScore(0)
                                .totalFeedback(null)
                                .fullVideoKey(null)
                                .fullAudioKey(null)
                                .summaryJson(null)
                                .build()
                ));

        // 이미 완성된 리포트면 그대로 반환
        if (report.getStatus() == ReportStatus.DONE) {
            return toResponse(interviewId, report);
        }
        // 생성 중이면 그대로 반환 (중복 트리거 방지)
        if (report.getStatus() == ReportStatus.RUNNING) {
            return toResponse(interviewId, report);
        }

        // RUNNING으로 전환
        report = setStatusRunning(report);

        // 턴 목록 가져오기 (turnIndex 오름차순)
        List<InterviewTurn> turns = turnRepository.findByInterview_IdOrderByTurnIndexAsc(interviewId);

        List<AiReportTurnItem> items = turns.stream()
                .map(t -> new AiReportTurnItem(
                        t.getTurnIndex(),
                        t.isFollowUp(),
                        t.getQuestionText(),
                        t.getAnswerText(),
                        t.getAudioKey(),
                        t.getVideoKey()
                ))
                .toList();

        AiReportRequest req = new AiReportRequest(interviewId, items);

        try {
            AiReportResponse aiRes = aiClient.generateReport(req);
            applyDone(report, aiRes);
        } catch (Exception e) {
            log.error("AI report generation failed: interviewId={}", interviewId, e);
            setStatusFailed(report);
            throw new IllegalStateException("총괄 리포트 생성 실패: " + e.getMessage(), e);
        }

        return toResponse(interviewId, report);
    }

    // --------------------
    // Internal helpers
    // --------------------
    private ReportResponse toResponse(Long interviewId, Report report) {
        return new ReportResponse(
                interviewId,
                report.getStatus(),
                report.getTotalScore(),
                report.getTotalFeedback(),
                report.getSummaryJson(),
                report.getFullVideoKey(),
                report.getFullAudioKey()
        );
    }

    private Report setStatusRunning(Report report) {
        // Report 엔티티에 도메인 메서드가 없으면(현재 코드 기준),
        // 여기서는 최소 변경을 위해 status 필드를 갱신해야 하는데 @Setter가 없으므로 불가.
        // => 권장: 엔티티에 markRunning/markDone/markFailed 추가.
        // 일단 지금은 가장 안전한 방식으로 "새 Report를 만들어 merge" 하지 말고,
        // 엔티티에 메서드 추가하는 것을 전제로 진행합니다.
        report.markRunning();
        return report;
    }

    private void applyDone(Report report, AiReportResponse aiRes) {
        report.markDone(
                aiRes.getTotalScore(),
                aiRes.getTotalFeedback(),
                aiRes.getSummaryJson()
        );
    }

    private void setStatusFailed(Report report) {
        report.markFailed();
    }
}
