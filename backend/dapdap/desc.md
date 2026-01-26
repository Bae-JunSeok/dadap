# 변경 요약

- 면접 종료 타이밍을 "질문 생성 시점"이 아니라 "해당 답변 분석 완료 후"로 변경했습니다.
- 면접 턴 조회 응답에 STT 점수와 오디오 presigned URL을 포함했습니다.

# 주요 변경 사항

## 수정 파일
- src/main/java/com/example/dapdap/interview/service/InterviewService.java
  - 질문 생성 시점에 면접을 종료하지 않도록 변경했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewAnalysisService.java
  - 질문 생성 전에 종료 처리하던 로직을 제거하고, 분석 완료 후 종료 처리만 수행하도록 변경했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewAudioAnalysisService.java
  - 질문 생성 전에 종료 처리하던 로직을 제거하고, 분석 완료 후 종료 처리만 수행하도록 변경했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewQueryService.java
  - audioKey를 presigned URL로 변환해 응답하도록 변경했습니다.
  - audioKey/videoKey를 presigned URL로 변환해 응답하도록 변경했습니다.
  - 턴 응답에 sttScore를 포함하도록 매핑을 추가했습니다.

- src/main/java/com/example/dapdap/interview/dto/response/InterviewTurnItemResponse.java
  - sttScore 필드를 추가했습니다.
