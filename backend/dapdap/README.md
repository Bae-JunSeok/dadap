## 변경 사항 (2026-01-27)

- `POST /api/interviews/{interviewId}/turns/{turnId}/video-analysis` 응답에 `jobId` 추가
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisAcceptedResponse.java`
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`
- 비동기 작업이 커밋 전에 실행되어 DB 조회 실패하던 문제 해결
  - 변경 내용: 저장 후 커밋 완료 시점에 비동기 AI 호출 시작 (`@TransactionalEventListener` + AFTER_COMMIT)
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`
    - `src/main/java/com/example/dapdap/interview/event/VideoAnalysisRequestedEvent.java`
    - `src/main/java/com/example/dapdap/interview/event/VideoAnalysisRequestedListener.java`
