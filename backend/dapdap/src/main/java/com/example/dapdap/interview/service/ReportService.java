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
        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
            .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        Report report = reportRepository.findByInterview_Id(interviewId)
            .orElseThrow(() -> new IllegalArgumentException("리포트를 아직 생성하지 않았습니다."));

        return toResponse(interview.getId(), report);
    }

    /**
     * 총괄 리포???�성 ?�리�?(MVP: ?�기 ?�출)
     * - FINISHED ?�터뷰만 가??
     * - report가 ?�으�?PENDING?�로 ?�성
     * - DONE?�면 그�?�?반환
     * - RUNNING?�면 ?�재 ?�태 반환
     */
    @Transactional
    public ReportResponse generateReport(Long userId, Long interviewId) {

        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접??찾을 ???�습?�다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.FINISHED) {
            throw new IllegalArgumentException("면접이 종료된 이후에만 총괄 리포트를 생성할 수 있습니다.");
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

        // ?��? ?�성??리포?�면 그�?�?반환
        if (report.getStatus() == ReportStatus.DONE) {
            return toResponse(interviewId, report);
        }
        // ?�성 중이�?그�?�?반환 (중복 ?�리�?방�?)
        if (report.getStatus() == ReportStatus.RUNNING) {
            return toResponse(interviewId, report);
        }

        // RUNNING?�로 ?�환
        report = setStatusRunning(report);

        // ??목록 가?�오�?(turnIndex ?�름차순)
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
        // Report ?�티?�에 ?�메??메서?��? ?�으�??�재 코드 기�?),
        // ?�기?�는 최소 변경을 ?�해 status ?�드�?갱신?�야 ?�는??@Setter가 ?�으므�?불�?.
        // => 권장: ?�티?�에 markRunning/markDone/markFailed 추�?.
        // ?�단 지금�? 가???�전??방식?�로 "??Report�?만들??merge" ?��? 말고,
        // ?�티?�에 메서??추�??�는 것을 ?�제�?진행?�니??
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
