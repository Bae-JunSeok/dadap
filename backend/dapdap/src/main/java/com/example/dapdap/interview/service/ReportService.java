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
                .orElseThrow(() -> new IllegalArgumentException("ë©´ì ‘??ì°¾ì„ ???†ìŠµ?ˆë‹¤. interviewId=" + interviewId));

        Report report = reportRepository.findByInterview_Id(interviewId)
                .orElseThrow(() -> new IllegalArgumentException("ë¦¬í¬?¸ê? ?„ì§ ?ì„±?˜ì? ?Šì•˜?µë‹ˆ??"));

        return toResponse(interview.getId(), report);
    }

    /**
     * ì´ê´„ ë¦¬í¬???ì„± ?¸ë¦¬ê±?(MVP: ?™ê¸° ?¸ì¶œ)
     * - FINISHED ?¸í„°ë·°ë§Œ ê°€??
     * - reportê°€ ?†ìœ¼ë©?PENDING?¼ë¡œ ?ì„±
     * - DONE?´ë©´ ê·¸ë?ë¡?ë°˜í™˜
     * - RUNNING?´ë©´ ?„ì¬ ?íƒœ ë°˜í™˜
     */
    @Transactional
    public ReportResponse generateReport(Long userId, Long interviewId) {

        Interview interview = interviewRepository.findByIdAndUser_IdAndDeletedAtIsNull(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("ë©´ì ‘??ì°¾ì„ ???†ìŠµ?ˆë‹¤. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.FINISHED) {
            throw new IllegalArgumentException("ë©´ì ‘??ì¢…ë£Œ???„ì—ë§?ì´ê´„ ë¦¬í¬?¸ë? ?ì„±?????ˆìŠµ?ˆë‹¤.");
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

        // ?´ë? ?„ì„±??ë¦¬í¬?¸ë©´ ê·¸ë?ë¡?ë°˜í™˜
        if (report.getStatus() == ReportStatus.DONE) {
            return toResponse(interviewId, report);
        }
        // ?ì„± ì¤‘ì´ë©?ê·¸ë?ë¡?ë°˜í™˜ (ì¤‘ë³µ ?¸ë¦¬ê±?ë°©ì?)
        if (report.getStatus() == ReportStatus.RUNNING) {
            return toResponse(interviewId, report);
        }

        // RUNNING?¼ë¡œ ?„í™˜
        report = setStatusRunning(report);

        // ??ëª©ë¡ ê°€?¸ì˜¤ê¸?(turnIndex ?¤ë¦„ì°¨ìˆœ)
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
            throw new IllegalStateException("ì´ê´„ ë¦¬í¬???ì„± ?¤íŒ¨: " + e.getMessage(), e);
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
        // Report ?”í‹°?°ì— ?„ë©”??ë©”ì„œ?œê? ?†ìœ¼ë©??„ì¬ ì½”ë“œ ê¸°ì?),
        // ?¬ê¸°?œëŠ” ìµœì†Œ ë³€ê²½ì„ ?„í•´ status ?„ë“œë¥?ê°±ì‹ ?´ì•¼ ?˜ëŠ”??@Setterê°€ ?†ìœ¼ë¯€ë¡?ë¶ˆê?.
        // => ê¶Œì¥: ?”í‹°?°ì— markRunning/markDone/markFailed ì¶”ê?.
        // ?¼ë‹¨ ì§€ê¸ˆì? ê°€???ˆì „??ë°©ì‹?¼ë¡œ "??Reportë¥?ë§Œë“¤??merge" ?˜ì? ë§ê³ ,
        // ?”í‹°?°ì— ë©”ì„œ??ì¶”ê??˜ëŠ” ê²ƒì„ ?„ì œë¡?ì§„í–‰?©ë‹ˆ??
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
