## 변경 사항 (2026-01-27)

- 비디오 분석 요청 응답에 `jobId` 추가
  - 변경 이유: 클라이언트가 비동기 작업 상태를 `/api/analysis-jobs/{jobId}`로 추적할 수 있어야 함
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisAcceptedResponse.java`
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`

- 비동기 AI 호출을 커밋 이후에 시작하도록 변경
  - 변경 이유: 저장 전 워커 실행으로 DB 조회 실패(작업 미존재) 문제가 발생
  - 변경 내용: `@TransactionalEventListener(phase = AFTER_COMMIT)`로 이벤트 기반 실행
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`
    - `src/main/java/com/example/dapdap/interview/event/VideoAnalysisRequestedEvent.java`
    - `src/main/java/com/example/dapdap/interview/event/VideoAnalysisRequestedListener.java`

- 비디오 분석 엔드포인트 분리
  - 변경 이유: 영상 분석은 `/api/v1/video/analyze`로 보내야 함 (오디오는 기존 엔드포인트 유지)
  - 변경 파일:
    - `src/main/resources/application.properties`

- 동일 interviewId/turnId 재요청 시 분석 작업 갱신
  - 변경 이유: 같은 면접/턴 요청이 들어오면 신규 insert 대신 기존 작업을 재큐잉해야 함
  - 변경 내용: 기존 `AnalysisJob`이 있으면 상태/결과를 초기화하고 업데이트
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/entity/AnalysisJob.java`
    - `src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java`

- 마이페이지 면접 목록/상세 조회 추가
  - 변경 이유: 로그인 유저가 본인 면접 목록을 보고, 선택한 면접의 턴/분석 결과까지 상세 조회 필요
  - 변경 내용:
    - `GET /api/interviews` 로그인 유저의 면접 목록 조회
    - `GET /api/interviews/{interviewId}/result` 인터뷰 상세(턴 + 최신 분석 결과) 조회
  - 변경 파일:
    - `src/main/java/com/example/dapdap/interview/controller/InterviewQueryController.java`
    - `src/main/java/com/example/dapdap/interview/service/InterviewQueryService.java`
    - `src/main/java/com/example/dapdap/interview/repository/InterviewRepository.java`
    - `src/main/java/com/example/dapdap/interview/repository/AnalysisJobRepository.java`
    - `src/main/java/com/example/dapdap/interview/dto/response/InterviewListItemResponse.java`
    - `src/main/java/com/example/dapdap/interview/dto/response/InterviewListResponse.java`
    - `src/main/java/com/example/dapdap/interview/dto/response/InterviewResultResponse.java`
    - `src/main/java/com/example/dapdap/interview/dto/response/InterviewResultTurnResponse.java`
    - `src/main/java/com/example/dapdap/interview/dto/response/AnalysisJobResultResponse.java`
