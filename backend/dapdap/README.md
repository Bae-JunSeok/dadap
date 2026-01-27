## 변경 사항 (2026-01-27)

- `POST /api/interviews/{interviewId}/turns/{turnId}/video-analysis` 응답에 `jobId` 추가
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisAcceptedResponse.java`
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`
