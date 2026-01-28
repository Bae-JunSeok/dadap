# 변경 요약

- MediaPipe JSON 기반 영상 분석 업로드/조회 흐름을 추가하고, AI 서버 요청을 MediaPipe JSON으로 전환했습니다.
- 기존 비디오 분석 시작 API는 새 video-analysis API 사용을 안내하도록 변경했습니다.

# 주요 변경 사항

## 새 파일
- src/main/java/com/example/dapdap/interview/dto/request/VideoAnalysisRequest.java
  - MediaPipe 분석 결과를 받기 위한 요청 DTO입니다.

- src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisAcceptedResponse.java
  - 영상 분석 업로드 요청 수락 응답 DTO입니다.

- src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisResultResponse.java
  - 영상 분석 결과 조회 응답 DTO입니다.

## 수정 파일
- src/main/java/com/example/dapdap/interview/entity/AnalysisJob.java
  - MediaPipe 원본 입력 JSON을 저장할 수 있도록 inputJson 컬럼을 추가했습니다.
  - queuedVideo 팩토리에 inputJson 인자를 추가했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java
  - `/video-analysis` 업로드/조회 로직을 추가했습니다.
  - 기존 `/analyze-video`는 새 API 사용을 안내하도록 변경했습니다.

- src/main/java/com/example/dapdap/interview/controller/InterviewVideoAnalysisController.java
  - MediaPipe JSON 업로드(POST)와 결과 조회(GET) 엔드포인트를 추가했습니다.

- src/main/java/com/example/dapdap/interview/service/VideoAnalysisWorker.java
  - AI 서버 요청 payload를 MediaPipe JSON 기반으로 구성하도록 변경했습니다.

- API.md
  - 영상 분석 업로드/조회 명세를 추가하고 legacy `/analyze-video`를 비활성화 안내로 변경했습니다.
