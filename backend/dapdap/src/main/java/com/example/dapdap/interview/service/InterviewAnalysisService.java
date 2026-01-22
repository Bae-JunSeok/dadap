package com.example.dapdap.interview.service;

import com.example.dapdap.ai.dto.AiAnalyzeRequest;
import com.example.dapdap.ai.dto.AiAnalyzeResponse;
import com.example.dapdap.ai.service.AiAnalyzeService;
import com.example.dapdap.interview.dto.response.AnalyzeTurnResponse;
import com.example.dapdap.interview.dto.response.NextQuestionResponse;
import com.example.dapdap.interview.entity.*;
import com.example.dapdap.interview.repository.InterviewRepository;
import com.example.dapdap.interview.repository.InterviewTurnRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterviewAnalysisService {

    private final InterviewRepository interviewRepository;
    private final InterviewTurnRepository turnRepository;

    private final AiAnalyzeService aiAnalyzeService;

    @Transactional
    public AnalyzeTurnResponse analyzeTurn(Long userId, Long interviewId, Long turnId) {

        Interview interview = interviewRepository.findByIdAndUser_Id(interviewId, userId)
                .orElseThrow(() -> new IllegalArgumentException("면접을 찾을 수 없습니다. interviewId=" + interviewId));

        if (interview.getStatus() != InterviewStatus.IN_PROGRESS) {
            throw new IllegalArgumentException("진행 중인 면접이 아닙니다. status=" + interview.getStatus());
        }

        InterviewTurn turn = turnRepository.findByIdAndInterview_Id(turnId, interviewId)
                .orElseThrow(() -> new IllegalArgumentException("턴을 찾을 수 없습니다. turnId=" + turnId));

        // 분석 조건 검증
        if (turn.getAudioKey() == null || turn.getAudioKey().isBlank()) {
            throw new IllegalArgumentException("분석을 위해 audioKey가 필요합니다. 먼저 오디오 업로드를 완료하세요.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.DONE) {
            throw new IllegalArgumentException("이미 분석 완료된 턴입니다.");
        }
        if (turn.getAnalysisStatus() == AnalysisStatus.RUNNING) {
            throw new IllegalArgumentException("현재 분석 중인 턴입니다.");
        }

        // 중복 호출 방지: AI 호출 전에 RUNNING 표시
        turn.markAnalysisRunning();

        AiAnalyzeRequest req = new AiAnalyzeRequest(
                interviewId,
                turnId,
                turn.getQuestionText(),
                turn.getAudioKey(),
                turn.getVideoKey()
        );

        AiAnalyzeResponse aiRes;
        try {
            aiRes = aiAnalyzeService.analyze(req);
        } catch (Exception e) {
            log.error("AI analyze failed: interviewId={}, turnId={}", interviewId, turnId, e);
            turn.markAnalysisFailed();
            throw new IllegalStateException("AI 분석 실패: " + e.getMessage(), e);
        }

        // 현재 턴에 분석 결과 저장
        turn.applyAnalysisResult(
                aiRes.getAnswerText(),
                aiRes.getFeedbackText(),
                aiRes.getFeedbackJson(),
                aiRes.getScore()
        );
        turn.markAnalysisDone();

        NextQuestionResponse nextTurn = null;

        // 꼬리질문 생성 여부
        if (aiRes.isFollowUp()) {

            if (aiRes.getNextQuestionText() == null || aiRes.getNextQuestionText().isBlank()) {
                throw new IllegalStateException("AI 응답 isFollowUp=true 이지만 nextQuestionText가 비어있습니다.");
            }

            // 규칙: 꼬리질문도 문제 개수에 포함
            // - 이미 askedCount가 target에 도달했다면 꼬리질문 발급 불가 → 종료 처리
            if (interview.isFinishedByCount()) {
                interview.finish();
            } else {
                int nextIndex = interview.getAskedCount() + 1;

                InterviewTurn followUpTurn = InterviewTurn.builder()
                        .interview(interview)
                        .turnIndex(nextIndex)
                        .followUp(true)
                        .parentTurn(turn)
                        .question(null) // AI 생성 질문
                        .questionText(aiRes.getNextQuestionText())
                        .analysisStatus(AnalysisStatus.PENDING)
                        .build();

                InterviewTurn saved = turnRepository.save(followUpTurn);

                // 꼬리질문을 "발급"했으므로 askedCount 증가
                interview.increaseAskedCount();

                nextTurn = new NextQuestionResponse(
                        interviewId,
                        saved.getId(),
                        nextIndex,
                        saved.getQuestionText(),
                        true,
                        turn.getId()
                );
            }
        }

        // 면접 종료 판단 (최종)
        boolean finished = false;
        if (interview.isFinishedByCount()) {
            interview.finish();
            finished = true;
        }

        return new AnalyzeTurnResponse(
                finished,
                interviewId,
                turn.getId(),
                turn.getTurnIndex(),
                turn.getQuestionText(),
                turn.getAnswerText(),
                turn.getFeedbackText(),
                turn.isFollowUp(),
                nextTurn
        );
    }
}
