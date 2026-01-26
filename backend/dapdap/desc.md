# 변경 요약

- AI 통신 DTO를 내부 모델과 분리하고 외부 통신용 DTO에 snake_case 매핑을 적용했습니다.
- S3 key를 presigned GET URL로 변환해 AI 서버에 전달하도록 매핑 레이어를 추가했습니다.
- AI 응답에서 선택된 다음 질문 정보를 내부 응답 모델로 반영했습니다.
- 분석 서비스가 선택된 질문을 기반으로 다음 질문 턴을 생성하도록 변경했습니다.
- AI 분석 요청 경로를 `/api/v1/ai/interview/cs`로 맞췄습니다.
- 오디오/비디오 분석도 동일한 AI 엔드포인트(`/api/v1/ai/interview/cs`)로 호출하도록 설정했습니다.

# 주요 변경 사항

## 새 파일
- src/main/java/com/example/dapdap/ai/dto/external/AiAnalyzeRequestPayload.java
  - AI 서버로 보내는 요청 JSON 스키마(snake_case)를 표현하는 DTO입니다.
  - interview_id, current_question_id, model_answer, key_terms, user_audio_url, user_video_url, next_question_candidates를 포함합니다.

- src/main/java/com/example/dapdap/ai/dto/external/AiAnalyzeResponsePayload.java
  - AI 서버의 응답 JSON 스키마(snake_case)를 표현하는 DTO입니다.
  - status, stt_text, evaluation(score/feedback/missing_keywords/found_keywords), selected_question_id, selected_question_text, error_code, message를 포함합니다.

- src/main/java/com/example/dapdap/ai/mapper/AiAnalyzeMapper.java
  - 내부 요청/응답 모델과 외부 통신 DTO 간 변환을 담당합니다.
  - S3 key를 presigned URL로 바꿔 user_audio_url/user_video_url에 넣습니다.
  - AI 응답 status가 success가 아니면 예외로 처리합니다.

## 수정 파일
- src/main/java/com/example/dapdap/ai/client/AiClient.java
  - AI 서버 통신에 내부 DTO 대신 외부 통신 DTO를 사용하도록 변경했습니다.

- src/main/resources/application.properties
  - AI 분석 요청 경로(app.ai.analyze-path)를 `/api/v1/ai/interview/cs`로 변경했습니다.
  - 오디오/비디오 분석 경로(app.ai.analyze-audio-path, app.ai.analyze-video-path)를 동일한 엔드포인트로 설정했습니다.

- src/main/java/com/example/dapdap/ai/service/AiAnalyzeService.java
  - 매핑 레이어를 통해 외부 DTO를 생성/해석하도록 변경했습니다.
  - mock 응답도 확장된 내부 모델을 채우도록 맞췄습니다.

- src/main/java/com/example/dapdap/ai/dto/AiAnalyzeRequest.java
  - 기존 필드에 currentQuestionId, modelAnswer, keyTerms, nextQuestionCandidates를 추가했습니다.
  - 내부 모델은 camelCase를 유지하며, 외부 통신은 Mapper에서 snake_case로 변환됩니다.

- src/main/java/com/example/dapdap/ai/dto/AiAnalyzeResponse.java
  - selectedQuestionId, selectedQuestionText 필드를 추가했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewAnalysisService.java
  - AI 응답의 selected_question_id/text를 기반으로 다음 질문 턴을 생성하도록 변경했습니다.
  - 기존의 follow-up 플로우 대신 선택 질문 플로우를 반영했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewAudioAnalysisService.java
  - 오디오 분석도 selected_question_id/text 기반으로 다음 질문을 생성하도록 변경했습니다.

- src/main/java/com/example/dapdap/interview/service/VideoAnalysisWorker.java
  - 확장된 AiAnalyzeRequest 생성 방식으로 변경했습니다.

# 기존과의 차이점

- 기존: AI 서버에 camelCase 내부 DTO 그대로 전달
- 변경: 외부 통신 DTO로 분리하고 snake_case JSON으로 전송

- 기존: AI 서버에 S3 key만 전달
- 변경: Spring에서 presigned GET URL을 발급해 AI 서버에 전달

- 기존: AI 응답의 follow-up 질문 생성 로직 사용
- 변경: AI가 선택한 다음 질문(selected_question_id/text)을 기반으로 다음 턴 생성

- 기존: AI 응답의 추가 정보(missing_keywords/found_keywords)를 JSON에 반영하지 않음
- 변경: feedback_json에 missing_keywords/found_keywords를 JSON으로 포함

# 확인 필요 사항

- key_terms, next_question_candidates는 현재 빈 배열로 전송되므로 실제 데이터 채움 로직이 필요합니다.
- selected_question_id가 질문 테이블에 없으면 예외가 발생합니다.
- AI 서버가 status=fail을 반환하는 경우 예외 처리 흐름이 필요한지 확인이 필요합니다.

# 테스트용 JSON (Postman)

## 1) 클라이언트 -> Spring API

### 오디오 분석 요청
- Method: POST
- URL: /api/interviews/{interviewId}/turns/{turnId}/analyze-audio
- Headers:
  - Authorization: Bearer <access_token>
- Body: 없음

예시 응답 (GlobalApiResponse 래핑)
```json
{
  "status": 200,
  "message": "오디오 분석이 완료되었습니다.",
  "data": {
    "finished": false,
    "interviewId": 102,
    "turnId": 55,
    "turnIndex": 3,
    "questionText": "DB 인덱스란 무엇인가요?",
    "answerText": "...STT 결과...",
    "feedbackText": "...피드백...",
    "followUpTurn": false,
    "nextTurn": {
      "interviewId": 102,
      "turnId": 56,
      "turnIndex": 4,
      "questionText": "B-Tree를 쓰는 이유는?",
      "followUp": false,
      "parentTurnId": null
    }
  }
}
```

### 비디오 분석 요청(작업 시작)
- Method: POST
- URL: /api/interviews/{interviewId}/turns/{turnId}/analyze-video
- Headers:
  - Authorization: Bearer <access_token>
- Body: 없음

예시 응답
```json
{
  "status": 200,
  "message": "비디오 분석 작업을 시작했습니다.",
  "data": {
    "interviewId": 102,
    "turnId": 55,
    "jobId": 9001,
    "status": "QUEUED"
  }
}
```

## 2) Spring -> AI 서버 요청(JSON)

Spring이 AI 서버로 보내는 실제 요청 페이로드 예시입니다.
```json
{
  "interview_id": 102,
  "current_question_id": 5,
  "current_question_text": "DB 인덱스란 무엇인가요?",
  "model_answer": "...모범답안...",
  "key_terms": ["검색 속도", "B-Tree"],
  "user_audio_url": "https://<presigned-audio-url>",
  "user_video_url": "https://<presigned-video-url>",
  "next_question_candidates": [
    { "id": 6, "text": "B-Tree를 쓰는 이유는?" },
    { "id": 7, "text": "클러스터드/논클러스터드 인덱스 차이는?" }
  ]
}
```

현재 구현에서는 key_terms, next_question_candidates가 빈 배열로 전달될 수 있습니다.

## 3) AI -> Spring 응답(JSON)

AI 서버가 Spring에 반환해야 하는 응답 페이로드 예시입니다.
```json
{
  "status": "success",
  "stt_text": "...STT 결과...",
  "evaluation": {
    "score": 92,
    "feedback": "...피드백...",
    "missing_keywords": [],
    "found_keywords": ["검색 속도", "B-Tree"]
  },
  "selected_question_id": 6,
  "selected_question_text": null
}
```

실패 시 예시
```json
{
  "status": "fail",
  "error_code": "S3_DOWNLOAD_FAILED",
  "message": "Presigned URL이 만료되었습니다."
}
```
