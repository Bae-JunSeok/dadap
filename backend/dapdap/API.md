# DapDap API 명세서 (현재 코드 기준)

이 문서는 현재 백엔드 구현을 기준으로 작성되었습니다.
대부분의 응답은 `GlobalApiResponse<T>`로 래핑됩니다.

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    // API별 응답 데이터
  }
}
```

예외
- `/learning/**`는 `GlobalApiResponse`로 래핑되지 않습니다.

공통
- Auth: `Required`인 경우 `Authorization: Bearer <accessToken>` 필요
- Content-Type: JSON 요청은 `application/json`

---

## 1. 인증 (Auth)

### 1.1 회원가입
- Method: `POST`
- URL: `/auth/signup`
- Auth: None
- Description: 이메일/비밀번호/닉네임으로 회원가입

Request Body (JSON)
```json
{
  "email": "test@example.com",
  "password": "password123!",
  "nickname": "테스트유저"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| email | String | O | 사용자 이메일 |
| password | String | O | 비밀번호 |
| nickname | String | O | 닉네임 |

Response
```json
{
  "status": 200,
  "message": "회원가입 완료",
  "data": null
}
```

---

### 1.1.1 닉네임 중복 체크 (회원가입)
- Method: `GET`
- URL: `/auth/nickname-available`
- Auth: None
- Description: 닉네임 사용 가능 여부 확인

Query Parameters

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| nickname | String | O | 확인할 닉네임 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "available": true
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| available | boolean | X | 사용 가능 여부 |

---

### 1.2 로그인
- Method: `POST`
- URL: `/auth/login`
- Auth: None
- Description: 이메일/비밀번호 로그인 및 토큰 발급

Request Body (JSON)
```json
{
  "email": "test@example.com",
  "password": "password123!"
}
```

Response
- `Authorization` 헤더에 Access Token
- `refresh` 쿠키에 Refresh Token

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "userId": 1,
    "email": "test@example.com",
    "nickname": "테스트유저",
    "role": "ROLE_USER",
    "accessToken": "ey...",
    "profileImageUrl": "https://example.com/profile.jpg"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| userId | Long | X | 사용자 ID |
| email | String | X | 이메일 |
| nickname | String | X | 닉네임 |
| role | String | X | 사용자 권한 (`ROLE_USER`, `ROLE_ADMIN`) |
| accessToken | String | X | Access Token |
| profileImageUrl | String | O | 프로필 이미지 URL |

---

### 1.3 토큰 재발급
- Method: `POST`
- URL: `/auth/reissue`
- Auth: None
- Description: Refresh Token으로 Access/Refresh 토큰 재발급

Request
- Cookie: `refresh=<refreshToken>`

Response
- `Authorization` 헤더에 새 Access Token
- `refresh` 쿠키에 새 Refresh Token

```json
{
  "status": 200,
  "message": "토큰이 재발급되었습니다.",
  "data": null
}
```

---

### 1.4 로그아웃
- Method: `POST`
- URL: `/auth/logout`
- Auth: Required
- Description: Refresh Token 삭제 및 쿠키 만료

Response
```json
{
  "status": 200,
  "message": "로그아웃 완료",
  "data": null
}
```

---

### 1.5 비밀번호 초기화 요청 (인증코드 발송)
- Method: `POST`
- URL: `/auth/password/reset`
- Auth: None
- Description: 이메일로 인증 코드 발송

Request Body (JSON)
```json
{
  "email": "test@example.com"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| email | String | O | 가입된 사용자 이메일 |

Response
```json
{
  "status": 200,
  "message": "이메일로 인증 코드가 발송되었습니다.",
  "data": null
}
```

---

### 1.6 비밀번호 초기화 확인 (임시 비밀번호 발송)
- Method: `POST`
- URL: `/auth/password/reset-confirm`
- Auth: None
- Description: 인증코드 확인 후 임시 비밀번호 발송

Request Body (JSON)
```json
{
  "email": "test@example.com",
  "code": "123456"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| email | String | O | 가입된 사용자 이메일 |
| code | String | O | 이메일로 받은 인증 코드 |

Response
```json
{
  "status": 200,
  "message": "임시 비밀번호가 이메일로 전송되었습니다.",
  "data": null
}
```

---

### 1.7 Github 소셜 로그인
- Method: `POST`
- URL: `/auth/github/doLogin`
- Auth: None
- Description: Github OAuth 코드로 로그인/회원가입

Request Body (JSON)
```json
{
  "code": "github_oauth_code"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| code | String | O | Github OAuth 코드 |

Response
- 로그인과 동일한 `LoginResponse`

---

### 1.8 Google 소셜 로그인
- Method: `POST`
- URL: `/auth/google/doLogin`
- Auth: None
- Description: Google OAuth 코드로 로그인/회원가입

Request Body (JSON)
```json
{
  "code": "google_oauth_code"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| code | String | O | Google OAuth 코드 |

Response
- 로그인과 동일한 `LoginResponse`

---

## 2. 인터뷰 (Interview)

### 2.1 인터뷰 생성
- Method: `POST`
- URL: `/api/interviews`
- Auth: Required
- Description: 면접 세션 생성

Request Body (JSON)
```json
{
  "interviewType": "CS",
  "runMode": "PRACTICE",
  "categoryId": 1,
  "portfolioId": null,
  "targetQuestionCount": 5,
  "optionJson": "{ \"difficulty\": \"easy\" }"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewType | String | O | `CS`, `PORTFOLIO` |
| runMode | String | O | `PRACTICE`, `REAL` |
| categoryId | Long | 조건 | CS면접일 때 필요 |
| portfolioId | Long | 조건 | PORTFOLIO면접일 때 사용 |
| targetQuestionCount | Integer | O | 총 질문 수(꼬리질문 포함) |
| optionJson | String | X | 옵션(JSON 문자열) |

Response
```json
{
  "status": 201,
  "message": "면접이 생성되었습니다.",
  "data": {
    "interviewId": 123
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 생성된 면접 ID |

---

### 2.2 다음 질문 요청
- Method: `POST`
- URL: `/api/interviews/{interviewId}/next-question`
- Auth: Required
- Description: 다음 메인 질문 요청

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 123,
    "turnId": 456,
    "turnIndex": 1,
    "questionText": "JVM의 구조에 대해 설명해주세요.",
    "followUp": false,
    "parentTurnId": null
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 면접 ID |
| turnId | Long | O | 생성된 턴 ID (없으면 null) |
| turnIndex | int | X | 턴 순서 |
| questionText | String | O | 질문 내용 (없으면 null) |
| followUp | boolean | X | 꼬리질문 여부 |
| parentTurnId | Long | O | 부모 턴 ID |

---

### 2.3 답변 음성 업로드
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/upload-audio`
- Auth: Required
- Description: 음성 파일 업로드

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |
| turnId | Long | O | 턴 ID |

Request (multipart/form-data)

| 파트명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| audioFile | File | O | 음성 파일 |

Response
```json
{
  "status": 200,
  "message": "오디오 업로드가 완료되었습니다.",
  "data": {
    "interviewId": 123,
    "turnId": 456,
    "turnIndex": 1,
    "mediaType": "AUDIO",
    "key": "interviews/123/turn-1/audio-xxxx.webm",
    "size": 123456,
    "contentType": "audio/webm"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 면접 ID |
| turnId | Long | X | 턴 ID |
| turnIndex | int | X | 턴 순서 |
| mediaType | String | X | `AUDIO` |
| key | String | X | S3 객체 키 |
| size | long | X | 파일 크기 |
| contentType | String | X | MIME 타입 |

---

### 2.4 답변 영상 업로드
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/upload-video`
- Auth: Required
- Description: 영상 파일 업로드

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |
| turnId | Long | O | 턴 ID |

Request (multipart/form-data)

| 파트명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| videoFile | File | O | 영상 파일 |

Response
- `upload-audio`와 동일하며 `mediaType`이 `VIDEO`

---

### 2.5 턴 음성 분석 요청 (동기)
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/analyze-audio`
- Auth: Required
- Description: AI 음성 분석 및 피드백 반환

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |
| turnId | Long | O | 턴 ID |

Response
```json
{
  "status": 200,
  "message": "오디오 분석이 완료되었습니다.",
  "data": {
    "finished": false,
    "interviewId": 123,
    "turnId": 456,
    "turnIndex": 1,
    "questionText": "JVM의 구조에 대해 설명해주세요.",
    "answerText": "제가 알기로 JVM은...",
    "feedbackText": "답변이 다소 짧습니다...",
    "followUpTurn": true,
    "nextTurn": {
      "interviewId": 123,
      "turnId": 457,
      "turnIndex": 2,
      "questionText": "클래스 로더 시스템에 대해 더 설명해주세요.",
      "followUp": true,
      "parentTurnId": 456
    }
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| finished | boolean | X | 면접 종료 여부 |
| interviewId | Long | X | 면접 ID |
| turnId | Long | X | 현재 턴 ID |
| turnIndex | int | X | 턴 순서 |
| questionText | String | X | 질문 텍스트 |
| answerText | String | O | STT 결과 텍스트 |
| feedbackText | String | O | 피드백 텍스트 |
| followUpTurn | boolean | X | 꼬리질문 생성 여부 |
| nextTurn | Object | O | 다음 턴 정보 |

---

### 2.6 영상 분석 업로드 (MediaPipe JSON)
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/video-analysis`
- Auth: Required
- Content-Type: `application/json`
- Description: MediaPipe 분석 결과(JSON)를 업로드하고 비동기 분석을 요청합니다. 요청 바디는 그대로 저장되며 AI 서버로 전달됩니다.

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |
| turnId | Long | O | 턴 ID |

Request Body (JSON)
```json
{
  "interview_id": 101,
  "turn_id": 1,
  "summary": {
    "duration": 45,
    "eyeContactScore": 85,
    "poseStabilityScore": 92,
    "movementScore": 30,
    "mainEmotion": "smile",
    "emotionTop3": [
      { "emotion": "smile", "percent": 60 },
      { "emotion": "neutral", "percent": 30 },
      { "emotion": "browDown", "percent": 10 }
    ]
  }
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interview_id | Long | X | 인터뷰 ID (옵션, 저장 및 AI 전달용) |
| turn_id | Long | X | 턴 ID (옵션, 저장 및 AI 전달용) |
| summary | Object | O | MediaPipe 요약 결과 |

Response
```json
{
  "status": 202,
  "message": "VIDEO_ANALYSIS_ACCEPTED",
  "data": {
    "interviewId": 1,
    "turnId": 10,
    "status": "PROCESSING"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 면접 ID |
| turnId | Long | X | 턴 ID |
| status | String | X | 처리 상태 (`PROCESSING`) |

---

### 2.7 영상 분석 결과 조회
- Method: `GET`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/video-analysis`
- Auth: Required
- Description: 영상 분석 결과를 조회합니다.

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |
| turnId | Long | O | 턴 ID |

Response (Processing)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "status": "PROCESSING"
  }
}
```

Response (Done)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "status": "DONE",
    "totalScore": 88,
    "feedbackTitle": "자신감 넘치는 미소가 돋보이는 지원자",
    "detailedFeedback": [
      "시선 처리가 85점으로 매우 안정적이며, 면접관과 아이컨택이 잘 되고 있습니다.",
      "자세가 흐트러짐 없이 바르며 불필요한 움직임이 적어 신뢰감을 줍니다.",
      "전반적으로 미소를 띠고 있어 긍정적인 인상을 주지만, 가끔 미간을 찌푸리는 습관은 주의가 필요합니다."
    ],
    "coachingMessage": "지금처럼 밝은 표정을 유지하되, 답변을 고민할 때 무의식적으로 찡그리는 표정만 조금 더 신경 써주세요!"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| status | String | X | `PROCESSING`, `DONE`, `FAILED` |
| totalScore | Integer | O | 총점 |
| feedbackTitle | String | O | 피드백 제목 |
| detailedFeedback | List | O | 상세 피드백 목록 |
| coachingMessage | String | O | 코칭 메시지 |

---

### 2.8 턴 영상 분석 시작 (Legacy)
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/analyze-video`
- Auth: Required
- Description: 기존 비디오 분석 시작 API (현재는 사용 중지)

Response
- `400 BAD_REQUEST` (새 `video-analysis` API 사용 필요)

---

### 2.9 턴 분석 요청 (Legacy)
- Method: `POST`
- URL: `/api/interviews/{interviewId}/turns/{turnId}/analyze`
- Auth: Required
- Description: 기존 analyze API (현재는 음성 분석으로 위임)

Response
- `analyze-audio`와 동일
- 메시지: `오디오 분석이 완료되었습니다. (기존 analyze API는 향후 제거 예정)`

---

## 3. 조회 (Query)

### 3.1 인터뷰 턴 목록 조회
- Method: `GET`
- URL: `/api/interviews/{interviewId}/turns`
- Auth: Required
- Description: 면접 턴 목록 조회

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 123,
    "status": "FINISHED",
    "targetQuestionCount": 5,
    "askedCount": 5,
    "turns": [
      {
        "turnId": 456,
        "turnIndex": 1,
        "followUp": false,
        "parentTurnId": null,
        "questionText": "JVM의 구조에 대해 설명해주세요.",
        "answerText": "제가 알기로 JVM은...",
        "feedbackText": "답변이 다소 짧습니다...",
        "sttScore": 85,
        "analysisStatus": "DONE",
        "audioKey": "https://s3.../presigned-audio-url",
        "videoKey": "https://s3.../presigned-video-url"
      }
    ]
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 면접 ID |
| status | String | X | `IN_PROGRESS`, `FINISHED`, `CANCELLED` |
| targetQuestionCount | int | X | 목표 질문 수 |
| askedCount | int | X | 현재 질문 수 |
| turns | List | X | 턴 목록 |

Turn Item Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| turnId | Long | X | 턴 ID |
| turnIndex | int | X | 턴 순서 |
| followUp | boolean | X | 꼬리질문 여부 |
| parentTurnId | Long | O | 부모 턴 ID |
| questionText | String | X | 질문 텍스트 |
| answerText | String | O | STT 결과 텍스트 |
| feedbackText | String | O | 피드백 텍스트 |
| sttScore | Integer | O | STT 점수 |
| analysisStatus | String | X | `PENDING`, `RUNNING`, `DONE`, `FAILED` |
| audioKey | String | O | Presigned URL (키 이름 유지) |
| videoKey | String | O | Presigned URL (키 이름 유지) |

---

## 4. 리포트 (Report)

### 4.1 총괄 리포트 생성
- Method: `POST`
- URL: `/api/interviews/{interviewId}/report/generate`
- Auth: Required
- Description: 총괄 리포트 생성

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |

Response
```json
{
  "status": 200,
  "message": "총괄 리포트를 생성했습니다.",
  "data": {
    "interviewId": 123,
    "status": "DONE",
    "totalScore": 85,
    "totalFeedback": "전반적으로 CS 지식은 훌륭하지만...",
    "summaryJson": "{ ... }",
    "fullVideoKey": null,
    "fullAudioKey": "interviews/123/report/full_audio.mp3"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | X | 면접 ID |
| status | String | X | `PENDING`, `RUNNING`, `DONE`, `FAILED` |
| totalScore | int | X | 총점 |
| totalFeedback | String | X | 총평 |
| summaryJson | String | O | 요약 JSON 문자열 |
| fullVideoKey | String | O | S3 객체 키 |
| fullAudioKey | String | O | S3 객체 키 |

---

### 4.2 총괄 리포트 조회
- Method: `GET`
- URL: `/api/interviews/{interviewId}/report`
- Auth: Required
- Description: 총괄 리포트 조회

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | Long | O | 면접 ID |

Response
- `report/generate`와 동일한 `ReportResponse`

---

## 5. 분석 작업 (Analysis Jobs)

### 5.1 분석 작업 상태 조회
- Method: `GET`
- URL: `/api/analysis-jobs/{jobId}`
- Auth: Required
- Description: 비동기 분석 작업 상태 조회

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| jobId | Long | O | 작업 ID |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "jobId": 789,
    "type": "VIDEO_ANALYSIS",
    "status": "DONE",
    "resultJson": "{...}",
    "score": 90,
    "errorMessage": null
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| jobId | Long | X | 작업 ID |
| type | String | X | 작업 유형 |
| status | String | X | 작업 상태 |
| resultJson | String | O | 결과 JSON |
| score | Integer | O | 점수 |
| errorMessage | String | O | 오류 메시지 |

---

## 6. 스토리지 (Storage)

### 6.1 Presigned Download URL 발급
- Method: `POST`
- URL: `/api/storage/test/presign-download`
- Auth: Required
- Description: S3 객체 키로 Presigned URL 발급

Request Body (JSON)
```json
{
  "key": "interviews/123/turn-1/audio-xxxx.webm"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| key | String | O | S3 객체 키 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interviews/123/turn-1/audio-xxxx.webm",
    "url": "https://s3.ap-northeast-2.amazonaws.com/...",
    "expiresInSeconds": 3600
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| key | String | X | S3 객체 키 |
| url | String | X | Presigned URL |
| expiresInSeconds | long | X | 만료 시간(초) |

---

### 6.2 [TEST ONLY] S3 음성 파일 직접 업로드
- Method: `POST`
- URL: `/api/storage/test/upload-audio`
- Auth: Required
- Description: 음성 파일 업로드 테스트

Query Parameters

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | long | O | 면접 ID |
| turnIndex | int | O | 턴 인덱스 |

Request (multipart/form-data)

| 파트명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| audioFile | File | O | 음성 파일 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interviews/123/turn-1/audio-xxxx.webm",
    "size": 123456,
    "contentType": "audio/webm"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| key | String | X | S3 객체 키 |
| size | long | X | 파일 크기 |
| contentType | String | X | MIME 타입 |

---

### 6.3 [TEST ONLY] S3 영상 파일 직접 업로드
- Method: `POST`
- URL: `/api/storage/test/upload-video`
- Auth: Required
- Description: 영상 파일 업로드 테스트

Query Parameters

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewId | long | O | 면접 ID |
| turnIndex | int | O | 턴 인덱스 |

Request (multipart/form-data)

| 파트명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| videoFile | File | O | 영상 파일 |

Response
- `upload-audio`와 동일

---

## 7. 학습 (Learning)

### 7.1 질문 목록 조회
- Method: `GET`
- URL: `/learning/questions`
- Auth: None
- Description: 질문 목록 페이지 조회

Query Parameters

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| categoryId | Long | X | 카테고리 ID |
| page | int | X | 페이지 (default: 0) |
| size | int | X | 페이지 크기 (default: 20) |

Response (JSON)
```json
{
  "items": [
    {
      "questionId": 1,
      "title": "JVM의 구조에 대해 설명해주세요.",
      "difficulty": 3,
      "parentId": null
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 100,
  "totalPages": 5
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| items | List | X | 질문 목록 |
| page | int | X | 현재 페이지 |
| size | int | X | 페이지 크기 |
| totalElements | long | X | 전체 개수 |
| totalPages | int | X | 총 페이지 |

Question Item Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| questionId | Long | X | 질문 ID |
| title | String | X | 질문 제목 |
| difficulty | int | X | 난이도 |
| parentId | Long | O | 부모 질문 ID |

---

### 7.2 질문 상세 조회
- Method: `GET`
- URL: `/learning/questions/{questionId}`
- Auth: None
- Description: 질문 상세 조회

Path Variables

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| questionId | Long | O | 질문 ID |

Response (JSON)
```json
{
  "questionId": 1,
  "difficulty": 3,
  "parentId": null,
  "content": "JVM의 메모리 구조와 실행 과정에 대해 상세히 설명해주세요.",
  "modelAnswer": "JVM은 크게 클래스 로더..."
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| questionId | Long | X | 질문 ID |
| difficulty | int | X | 난이도 |
| parentId | Long | O | 부모 질문 ID |
| content | String | X | 질문 내용 |
| modelAnswer | String | X | 모범 답안 |

---

## 8. 테스트 전용 (Test Only)

### 8.1 테스트 API
- Method: `GET`, `POST`, `DELETE`
- URL: `/api/test/**`
- Auth: Required
- Description: 테스트용 엔드포인트

Response
- `GlobalApiResponse` 형태 (상세는 `TestController` 참고)

---

## 9. 사용자 (Users)

### 9.1 내 정보 조회
- Method: `GET`
- URL: `/users/me`
- Auth: Required
- Description: 내 프로필 정보 조회

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "userId": 1,
    "email": "test@example.com",
    "nickname": "테스트유저",
    "jobTitle": "BACKEND",
    "bio": "안녕하세요",
    "profileImageUrl": "https://cdn.dapdap.com/...",
    "createdAt": "2026-01-27T08:56:00",
    "updatedAt": "2026-01-27T08:56:00"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| userId | Long | X | 사용자 ID |
| email | String | X | 이메일 |
| nickname | String | X | 닉네임 |
| jobTitle | String | O | 직무 |
| bio | String | O | 자기소개 |
| profileImageUrl | String | O | 프로필 이미지 URL |
| createdAt | LocalDateTime | X | 생성 시각 |
| updatedAt | LocalDateTime | X | 수정 시각 |

---

### 9.2 내 프로필 수정
- Method: `PATCH`
- URL: `/users/me`
- Auth: Required
- Description: 닉네임/직무/소개 수정 (필드별 부분 업데이트)

Request Body (JSON)
```json
{
  "nickname": "새닉네임",
  "jobTitle": "FRONTEND",
  "bio": "자기소개"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| nickname | String | X | 닉네임 (2~20자) |
| jobTitle | String | X | 직무 (Enum 문자열) |
| bio | String | X | 자기소개 (최대 100자) |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "userId": 1,
    "email": "test@example.com",
    "nickname": "새닉네임",
    "jobTitle": "FRONTEND",
    "bio": "자기소개",
    "profileImageUrl": "https://cdn.dapdap.com/...",
    "updatedAt": "2026-01-27T08:56:00"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| userId | Long | X | 사용자 ID |
| email | String | X | 이메일 |
| nickname | String | X | 닉네임 |
| jobTitle | String | O | 직무 |
| bio | String | O | 자기소개 |
| profileImageUrl | String | O | 프로필 이미지 URL |
| updatedAt | LocalDateTime | X | 수정 시각 |

---

### 9.3 닉네임 중복 체크 (마이페이지)
- Method: `GET`
- URL: `/users/me/nickname-available`
- Auth: Required
- Description: 로그인 사용자 기준으로 닉네임 사용 가능 여부 확인 (현재 닉네임은 사용 가능으로 처리)

Query Parameters

| 이름 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| nickname | String | O | 확인할 닉네임 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "available": true
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| available | boolean | X | 사용 가능 여부 |

---

### 9.4 프로필 이미지 업로드
- Method: `POST`
- URL: `/users/me/profile-image`
- Auth: Required
- Description: 프로필 이미지 업로드 (PNG/JPEG, 최대 5MB)
- Content-Type: `multipart/form-data`

Request (multipart/form-data)

| 파트명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| file | File | O | 이미지 파일 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "profileImageUrl": "https://cdn.dapdap.com/...",
    "updatedAt": "2026-01-27T08:56:00"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| profileImageUrl | String | O | 프로필 이미지 URL |
| updatedAt | LocalDateTime | X | 수정 시각 |

---

### 9.5 프로필 이미지 삭제
- Method: `DELETE`
- URL: `/users/me/profile-image`
- Auth: Required
- Description: 프로필 이미지 제거 (URL null)

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "profileImageUrl": null,
    "updatedAt": "2026-01-27T08:56:00"
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| profileImageUrl | String | O | 프로필 이미지 URL |
| updatedAt | LocalDateTime | X | 수정 시각 |

---

### 9.6 비밀번호 변경
- Method: `PATCH`
- URL: `/users/me/password`
- Auth: Required
- Description: 비밀번호 변경

Request Body (JSON)
```json
{
  "currentPassword": "oldPass123!",
  "newPassword": "newPass123!",
  "confirmPassword": "newPass123!"
}
```

Fields

| 필드명 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| currentPassword | String | O | 현재 비밀번호 |
| newPassword | String | O | 새 비밀번호 |
| confirmPassword | String | O | 새 비밀번호 확인 |

Response
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "success": true
  }
}
```

Fields

| 필드명 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| success | boolean | X | 변경 성공 여부 |
