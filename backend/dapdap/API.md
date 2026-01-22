# DapDap API 명세 (README 기준, 현재 코드 반영)

이 문서는 `README.md`의 서비스 흐름과 현재 Spring 코드의 컨트롤러/DTO를 기준으로 작성한 MVP API 명세이다.

---

## 1. 공통

### 1.1 Base URL

- 별도 명시 없음 (상대 경로 사용)

### 1.2 인증

- Access Token: `Authorization: Bearer <accessToken>`
- Refresh Token: `refresh` 쿠키로 관리

### 1.3 공통 응답 포맷 (GlobalApiResponse)

대부분의 API는 아래 래퍼로 응답한다.

```json
{
  "status": 200,
  "message": "OK",
  "data": {}
}
```

| 필드 | 타입 | nullable | 설명 |
| --- | --- | --- | --- |
| status | number | N | HTTP 상태 코드 |
| message | string | N | 응답 메시지 |
| data | object | Y | 실제 응답 데이터 |

### 1.4 에러 코드

`GlobalApiResponse`로 아래 메시지 조합을 반환한다.

- `INVALID_PARAMETER` (400)
- `TYPE_MISMATCH` (400)
- `UNAUTHORIZED` (401)
- `FORBIDDEN` (403)
- `NOT_FOUND` (404)
- `CONFLICT` (409)
- `VALIDATION_FAILED` (422)
- `INTERNAL_ERROR` (500)

### 1.5 Enum

- `InterviewType`: `CS`, `PORTFOLIO`
- `RunMode`: `PRACTICE`, `REAL`
- `InterviewStatus`: `IN_PROGRESS`, `FINISHED`, `CANCELLED`
- `AnalysisStatus`: `PENDING`, `RUNNING`, `DONE`, `FAILED`
- `ReportStatus`: `PENDING`, `RUNNING`, `DONE`, `FAILED`

---

## 2. Auth API

### 2.1 회원가입

**Method**: `POST`  
**URL**: `/auth/signup`  
**Auth**: None

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "pass1234",
  "nickname": "dapdap"
}
```

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| email | string | Y | 이메일 |
| password | string | Y | 비밀번호 |
| nickname | string | Y | 닉네임 |

**Response**

```json
{
  "status": 200,
  "message": "회원가입 완료",
  "data": null
}
```

---

### 2.2 로그인

**Method**: `POST`  
**URL**: `/auth/login`  
**Auth**: None

**Request Body**

```json
{
  "email": "user@example.com",
  "password": "pass1234"
}
```

**Response Body**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "userId": 1,
    "email": "user@example.com",
    "nickname": "dapdap",
    "role": "USER",
    "accessToken": "jwt...",
    "profileImageUrl": "https://..."
  }
}
```

**Headers**

- `Authorization: Bearer <accessToken>`
- `Set-Cookie: refresh=<token>; HttpOnly; Path=/`

---

### 2.3 토큰 재발급

**Method**: `POST`  
**URL**: `/auth/reissue`  
**Auth**: Refresh Cookie 필요

**Request Body**: 없음

**Response**

```json
{
  "status": 200,
  "message": "토큰이 재발급되었습니다.",
  "data": null
}
```

**Headers**

- `Authorization: Bearer <newAccessToken>`
- `Set-Cookie: refresh=<newRefresh>; HttpOnly; Path=/`

---

### 2.4 로그아웃

**Method**: `POST`  
**URL**: `/auth/logout`  
**Auth**: Required

**Response**

```json
{
  "status": 200,
  "message": "로그아웃 완료",
  "data": null
}
```

---

### 2.5 비밀번호 초기화 (메일 발송)

**Method**: `POST`  
**URL**: `/auth/password/reset`  
**Auth**: None

**Request Body**

```json
{
  "email": "user@example.com"
}
```

**Response**

```json
{
  "status": 200,
  "message": "메일로 인증 코드가 발송되었습니다",
  "data": null
}
```

---

### 2.6 비밀번호 초기화 확인

**Method**: `POST`  
**URL**: `/auth/password/reset-confirm`  
**Auth**: None

**Request Body**

```json
{
  "email": "user@example.com",
  "code": "123456"
}
```

**Response**

```json
{
  "status": 200,
  "message": "임시 비밀번호가 메일로 발송되었습니다",
  "data": null
}
```

---

### 2.7 GitHub 로그인

**Method**: `POST`  
**URL**: `/auth/github/doLogin`  
**Auth**: None

**Request Body**

```json
{
  "code": "github_oauth_code"
}
```

**Response**: 로그인과 동일 (Access/Refresh 발급 포함)

---

### 2.8 Google 로그인

**Method**: `POST`  
**URL**: `/auth/google/doLogin`  
**Auth**: None

**Request Body**

```json
{
  "code": "google_oauth_code"
}
```

**Response**: 로그인과 동일 (Access/Refresh 발급 포함)

---

## 3. Interview API

### 3.1 면접 생성

**Method**: `POST`  
**URL**: `/api/interviews`  
**Auth**: Required

**Request Body**

```json
{
  "interviewType": "CS",
  "runMode": "PRACTICE",
  "categoryId": 1,
  "portfolioId": null,
  "targetQuestionCount": 3,
  "optionJson": "{}"
}
```

| 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| interviewType | string | Y | `CS` 또는 `PORTFOLIO` |
| runMode | string | Y | `PRACTICE` 또는 `REAL` |
| categoryId | number | 조건부 | CS 면접일 때 필수 |
| portfolioId | number | 선택 | 포트폴리오 면접일 때 사용 |
| targetQuestionCount | number | 선택 | 없거나 0 이하이면 기본 5 |
| optionJson | string | 선택 | 추가 옵션 JSON 문자열 |

**Response**

```json
{
  "status": 201,
  "message": "면접이 생성되었습니다.",
  "data": {
    "interviewId": 10
  }
}
```

---

### 3.2 다음 질문 요청

**Method**: `POST`  
**URL**: `/api/interviews/{interviewId}/next-question`  
**Auth**: Required

**Response**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 10,
    "turnId": 100,
    "turnIndex": 1,
    "questionText": "TCP와 UDP의 차이는?",
    "isFollowUp": false,
    "parentTurnId": null
  }
}
```

**Notes**

- 질문 수가 목표치에 도달하면 `questionText`/`turnId`가 `null`로 반환될 수 있다.
- 현재 코드 기준으로 `PORTFOLIO` 면접의 질문 생성 로직은 미구현(예외 발생).

---

### 3.3 턴 음성 업로드

**Method**: `POST`  
**URL**: `/api/interviews/{interviewId}/turns/{turnId}/upload-audio`  
**Auth**: Required  
**Content-Type**: `multipart/form-data`

**Request (multipart)**

| 파트명 | 타입 | 설명 |
| --- | --- | --- |
| audioFile | file | 음성 파일 |

**Response**

```json
{
  "status": 200,
  "message": "오디오 업로드가 완료되었습니다.",
  "data": {
    "interviewId": 10,
    "turnId": 100,
    "turnIndex": 1,
    "mediaType": "AUDIO",
    "key": "interviews/10/1/audio.wav",
    "size": 12345,
    "contentType": "audio/wav"
  }
}
```

---

### 3.4 턴 영상 업로드

**Method**: `POST`  
**URL**: `/api/interviews/{interviewId}/turns/{turnId}/upload-video`  
**Auth**: Required  
**Content-Type**: `multipart/form-data`

**Request (multipart)**

| 파트명 | 타입 | 설명 |
| --- | --- | --- |
| videoFile | file | 영상 파일 |

**Response**: `upload-audio`와 동일 형식 (`mediaType = "VIDEO"`)

---

### 3.5 턴 AI 분석 요청

**Method**: `POST`  
**URL**: `/api/interviews/{interviewId}/turns/{turnId}/analyze`  
**Auth**: Required

**Response**

```json
{
  "status": 200,
  "message": "AI 분석이 완료되었습니다.",
  "data": {
    "finished": false,
    "interviewId": 10,
    "turnId": 100,
    "turnIndex": 1,
    "questionText": "TCP와 UDP의 차이는?",
    "answerText": "TCP는 ...",
    "feedbackText": "핵심 개념을 잘 설명했어요.",
    "followUpTurn": false,
    "nextTurn": {
      "interviewId": 10,
      "turnId": 101,
      "turnIndex": 2,
      "questionText": "3-way handshake를 설명해보세요.",
      "isFollowUp": true,
      "parentTurnId": 100
    }
  }
}
```

---

### 3.6 면접 턴 목록 조회

**Method**: `GET`  
**URL**: `/api/interviews/{interviewId}/turns`  
**Auth**: Required

**Response**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 10,
    "status": "IN_PROGRESS",
    "targetQuestionCount": 3,
    "askedCount": 2,
    "turns": [
      {
        "turnId": 100,
        "turnIndex": 1,
        "followUp": false,
        "parentTurnId": null,
        "questionText": "TCP와 UDP의 차이는?",
        "answerText": "TCP는 ...",
        "feedbackText": "핵심 개념을 잘 설명했어요.",
        "analysisStatus": "DONE",
        "audioKey": "interviews/10/1/audio.wav",
        "videoKey": "interviews/10/1/video.mp4"
      }
    ]
  }
}
```

---

### 3.7 총괄 리포트 조회

**Method**: `GET`  
**URL**: `/api/interviews/{interviewId}/report`  
**Auth**: Required

**Response**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 10,
    "status": "DONE",
    "totalScore": 85,
    "totalFeedback": "전반적으로 논리 전개가 좋았습니다.",
    "summaryJson": "{}",
    "fullVideoKey": "interviews/10/full/video.mp4",
    "fullAudioKey": "interviews/10/full/audio.wav"
  }
}
```

---

### 3.8 총괄 리포트 생성

**Method**: `POST`  
**URL**: `/api/interviews/{interviewId}/report/generate`  
**Auth**: Required

**Response**: `GET /report`와 동일 형식

---

## 4. Learning API (질문 학습)

> 이 모듈은 `GlobalApiResponse`가 아닌 **직접 DTO**를 반환한다.

### 4.1 질문 목록 조회

**Method**: `GET`  
**URL**: `/learning/questions`  
**Auth**: None

**Query Parameters**

| 파라미터 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- |
| categoryId | number | N | 카테고리 필터 |
| page | number | N | 기본값 0 |
| size | number | N | 기본값 20 |

**Response**

```json
{
  "items": [
    {
      "questionId": 1,
      "title": "TCP와 UDP 차이를 설명하세요",
      "difficulty": 2,
      "parentIId": null
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1
}
```

**Notes**

- 응답 필드명은 DTO 기준으로 `parentIId`(I 두 개)이다.

---

### 4.2 질문 상세 조회

**Method**: `GET`  
**URL**: `/learning/questions/{questionId}`  
**Auth**: None

**Response**

```json
{
  "questionId": 1,
  "difficulty": 2,
  "parentId": null,
  "content": "TCP와 UDP의 차이를 설명하세요",
  "modelAnswer": "TCP는 ..."
}
```

---

## 5. Storage API (테스트용)

### 5.1 영상 업로드 (테스트)

**Method**: `POST`  
**URL**: `/api/storage/test/upload-video`  
**Auth**: None  
**Content-Type**: `multipart/form-data`

**Request (multipart)**

| 파라미터 | 타입 | 설명 |
| --- | --- | --- |
| interviewId | number | 면접 ID |
| turnIndex | number | 턴 순번 |
| videoFile | file | 업로드 파일 |

**Response**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interviews/10/1/video.mp4",
    "size": 12345,
    "contentType": "video/mp4"
  }
}
```

---

### 5.2 음성 업로드 (테스트)

**Method**: `POST`  
**URL**: `/api/storage/test/upload-audio`  
**Auth**: None  
**Content-Type**: `multipart/form-data`

**Request (multipart)**: `upload-video`와 동일 (`audioFile` 사용)

---

### 5.3 Presign Download 발급 (테스트)

**Method**: `POST`  
**URL**: `/api/storage/test/presign-download`  
**Auth**: None

**Request Body**

```json
{
  "key": "interviews/10/1/video.mp4"
}
```

**Response**

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interviews/10/1/video.mp4",
    "url": "https://s3...",
    "expiresInSeconds": 600
  }
}
```

---

## 6. 테스트 API

> `GlobalApiResponse` 동작 확인용. 운영 기능 아님.

- `GET /api/test/success`
- `GET /api/test/success-message`
- `POST /api/test/created`
- `DELETE /api/test/no-content`
- `GET /api/test/bad-request`
- `GET /api/test/not-found`
- `GET /api/test/conflict`
- `POST /api/test/validation`
- `GET /api/test/type-mismatch/{id}`
- `GET /api/test/server-error`

---

## 7. AI 서버 연동 규격 (README 기준)

AI 서버는 아래 데이터를 Spring 서버에 반환한다.

```json
{
  "isFollowUp": false,
  "nextQuestionText": "다음 질문",
  "answerText": "STT 변환 답변",
  "questionText": "현재 질문",
  "feedbackText": "질문별 피드백"
}
```

---

## 8. 면접 흐름 요약 (README 기준)

1) 면접 생성  
2) 질문 요청/응답  
3) 녹화 파일 업로드 (S3)  
4) AI 분석 요청 및 결과 저장  
5) 질문별 피드백 제공  
6) 총괄 리포트 생성/조회
