# DapDap MVP API 명세서

이 문서는 DapDap MVP 백엔드 API 명세서입니다.
대부분의 응답은 `GlobalApiResponse<T>` 형태로 래핑되어 반환됩니다.

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    // ... API별 데이터
  }
}
```

---

## 1. 인증 (Auth)

### 1.1 회원가입

* **Method**: `POST`
* **URL**: `/auth/signup`
* **Auth**: `None`
* **Description**: 이메일, 비밀번호, 닉네임으로 회원가입합니다.

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "email": "test@example.com",
  "password": "password123!",
  "nickname": "테스트유저"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `email` | `String` | O | 사용자 이메일 (로그인 ID) |
| `password` | `String` | O | 비밀번호 |
| `nickname` | `String` | O | 사용자 닉네임 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "회원가입 완료",
  "data": null
}
```

#### Error Cases
* `409 CONFLICT` – 이미 등록된 이메일일 경우

---

### 1.2 로그인

* **Method**: `POST`
* **URL**: `/auth/login`
* **Auth**: `None`
* **Description**: 이메일, 비밀번호로 로그인하고 토큰을 발급받습니다.

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "email": "test@example.com",
  "password": "password123!"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `email` | `String` | O | 사용자 이메일 |
| `password` | `String` | O | 비밀번호 |

#### Response Body (JSON)
* `Authorization` 헤더에 Access Token이 포함됩니다.
* `refresh` 쿠키에 Refresh Token이 설정됩니다.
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
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `userId` | `Long` | X | 사용자 ID |
| `email` | `String` | X | 이메일 |
| `nickname` | `String` | X | 닉네임 |
| `role` | `String` | X | 사용자 권한 (`ROLE_USER` 또는 `ROLE_ADMIN`) |
| `accessToken` | `String` | X | Access Token |
| `profileImageUrl` | `String` | O | 프로필 이미지 URL |

#### Error Cases
* `401 UNAUTHORIZED` – 이메일 또는 비밀번호가 일치하지 않을 경우

---

### 1.3 토큰 재발급

* **Method**: `POST`
* **URL**: `/auth/reissue`
* **Auth**: `None`
* **Description**: 쿠키의 Refresh Token을 사용하여 Access/Refresh 토큰을 재발급합니다.

#### Headers
* `Cookie: refresh=<refreshToken>`

#### Response Body (JSON)
* `Authorization` 헤더에 새로운 Access Token이 포함됩니다.
* `refresh` 쿠키에 새로운 Refresh Token이 설정됩니다.
```json
{
  "status": 200,
  "message": "토큰이 재발급되었습니다.",
  "data": null
}
```

#### Error Cases
* `401 UNAUTHORIZED` – Refresh Token이 없거나, 만료되었거나, 유효하지 않을 경우

---

### 1.4 로그아웃

* **Method**: `POST`
* **URL**: `/auth/logout`
* **Auth**: `Required`
* **Description**: 서버에 저장된 Refresh Token을 삭제하고 쿠키를 만료시킵니다.

#### Headers
* `Authorization: Bearer <accessToken>`

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "로그아웃 완료",
  "data": null
}
```

#### Error Cases
* `401 UNAUTHORIZED` – 인증 정보가 유효하지 않을 경우

---

### 1.5 비밀번호 초기화 요청 (인증코드 발송)

* **Method**: `POST`
* **URL**: `/auth/password/reset`
* **Auth**: `None`
* **Description**: 가입된 이메일로 비밀번호 초기화 인증 코드를 발송합니다.

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "email": "test@example.com"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `email` | `String` | O | 가입된 사용자 이메일 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "이메일로 인증 코드가 발송되었습니다.",
  "data": null
}
```

#### Error Cases
* `404 NOT_FOUND` – 해당 이메일로 가입된 사용자가 없을 경우

---

### 1.6 비밀번호 초기화 확인 (임시 비밀번호 발송)

* **Method**: `POST`
* **URL**: `/auth/password/reset-confirm`
* **Auth**: `None`
* **Description**: 인증 코드를 확인하고, 맞다면 해당 이메일로 임시 비밀번호를 발송합니다.

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "email": "test@example.com",
  "code": "123456"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `email` | `String` | O | 가입된 사용자 이메일 |
| `code` | `String` | O | 이메일로 받은 인증 코드 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "임시 비밀번호가 이메일로 전송되었습니다.",
  "data": null
}
```

#### Error Cases
* `400 BAD_REQUEST` – 인증 코드가 일치하지 않을 경우
* `404 NOT_FOUND` – 해당 이메일로 가입된 사용자가 없을 경우

---

### 1.7 Github 소셜 로그인

* **Method**: `POST`
* **URL**: `/auth/github/doLogin`
* **Auth**: `None`
* **Description**: Github OAuth 인증 후 받은 코드로 로그인/회원가입 처리

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "code": "github_oauth_code"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `code` | `String` | O | Github에서 리디렉션 시 받은 인증 코드 |

#### Response Body (JSON)
* `login` API와 동일한 `LoginResponse` 반환

#### Error Cases
* `400 BAD_REQUEST` – Github에서 access token 또는 프로필 정보를 가져오지 못한 경우

---

### 1.8 Google 소셜 로그인

* **Method**: `POST`
* **URL**: `/auth/google/doLogin`
* **Auth**: `None`
* **Description**: Google OAuth 인증 후 받은 코드로 로그인/회원가입 처리

#### Headers
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "code": "google_oauth_code"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `code` | `String` | O | Google에서 리디렉션 시 받은 인증 코드 |

#### Response Body (JSON)
* `login` API와 동일한 `LoginResponse` 반환

#### Error Cases
* `400 BAD_REQUEST` – Google에서 access token 또는 프로필 정보를 가져오지 못한 경우

---

## 2. 인터뷰 (Interview)

### 2.1 인터뷰 생성

* **Method**: `POST`
* **URL**: `/api/interviews`
* **Auth**: `Required`
* **Description**: 새로운 면접 세션을 생성합니다.

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: application/json`

#### Request Body (JSON)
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
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `interviewType` | `String` | O | `CS` 또는 `PORTFOLIO` |
| `runMode` | `String` | O | `PRACTICE` 또는 `REAL` |
| `categoryId` | `Long` | `CS` 선택 시 O | CS 질문 카테고리 ID |
| `portfolioId` | `Long` | `PORTFOLIO` 선택 시 O | 포트폴리오 ID |
| `targetQuestionCount` | `Integer` | O | 목표 질문 개수 (꼬리질문 포함) |
| `optionJson` | `String` | X | 기타 옵션 (JSON 형식의 문자열) |

#### Response Body (JSON)
```json
{
  "status": 201,
  "message": "면접이 생성되었습니다.",
  "data": {
    "interviewId": 123
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `interviewId` | `Long` | X | 생성된 면접 ID |

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `404 NOT_FOUND` – 카테고리 등 관련 리소스 없음

---

### 2.2 다음 질문 요청

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/next-question`
* **Auth**: `Required`
* **Description**: 면접의 첫 질문 또는 다음 메인 질문을 요청합니다.

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 123,
    "turnId": 456,
    "turnIndex": 1,
    "questionText": "JVM의 구조에 대해 설명해주세요.",
    "isFollowUp": false,
    "parentTurnId": null
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `interviewId` | `Long` | X | 면접 ID |
| `turnId` | `Long` | X | 생성된 턴 ID |
| `turnIndex` | `int` | X | 현재 턴 순서 (1부터 시작) |
| `questionText` | `String` | X | 질문 내용 |
| `isFollowUp` | `boolean` | X | 꼬리질문 여부 |
| `parentTurnId` | `Long` | O | 부모 턴 ID (꼬리질문일 경우) |

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 해당 면접에 대한 권한 없음
* `404 NOT_FOUND` – 면접을 찾을 수 없음
* `409 CONFLICT` – 면접이 이미 종료되었거나, 더 이상 질문을 생성할 수 없음

---

### 2.3 답변 음성 업로드

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/turns/{turnId}/upload-audio`
* **Auth**: `Required`
* **Description**: 특정 턴에 대한 답변 음성 파일을 업로드합니다.

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: multipart/form-data`

#### Path Variables
* `interviewId: Long` - 면접 ID
* `turnId: Long` - 턴 ID

#### Request (multipart)
| 파트명 | 타입 | 설명 |
| --- | -- | -- |
| `audioFile` | `File` | 사용자의 답변 음성 파일 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "오디오 업로드가 완료되었습니다.",
  "data": {
    "interviewId": 123,
    "turnId": 456,
    "turnIndex": 1,
    "mediaType": "AUDIO",
    "key": "interview/123/audio/1_456.webm",
    "size": 123456,
    "contentType": "audio/webm"
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `interviewId` | `Long` | X | 면접 ID |
| `turnId` | `Long` | X | 턴 ID |
| `turnIndex` | `int` | X | 현재 턴 순서 |
| `mediaType` | `String` | X | `"AUDIO"` |
| `key` | `String` | X | S3에 저장된 객체 키 |
| `size` | `long` | X | 파일 크기 (bytes) |
| `contentType` | `String` | X | 파일의 MIME 타입 |

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 턴 없음

---

### 2.4 답변 영상 업로드

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/turns/{turnId}/upload-video`
* **Auth**: `Required`
* **Description**: 특정 턴에 대한 답변 영상 파일을 업로드합니다.

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: multipart/form-data`

#### Path Variables
* `interviewId: Long` - 면접 ID
* `turnId: Long` - 턴 ID

#### Request (multipart)
| 파트명 | 타입 | 설명 |
| --- | -- | -- |
| `videoFile` | `File` | 사용자의 답변 영상 파일 |

#### Response Body (JSON)
* `upload-audio` 와 응답 형식 동일 (`mediaType`이 `"VIDEO"`로 변경)

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 턴 없음

---

### 2.5 턴 음성 분석 요청

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/turns/{turnId}/analyze-audio`
* **Auth**: `Required`
* **Description**: 업로드된 음성을 AI로 분석하고 피드백과 다음 질문을 받습니다. (동기)

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID
* `turnId: Long` - 턴 ID

#### Response Body (JSON)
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
    "feedbackText": "답변이 다소 짧습니다. 클래스 로더 시스템에 대해 더 설명해주시면 좋습니다.",
    "followUpTurn": true,
    "nextTurn": {
      "interviewId": 123,
      "turnId": 457,
      "turnIndex": 2,
      "questionText": "클래스 로더 시스템에 대해 더 자세히 설명해주시겠어요?",
      "isFollowUp": true,
      "parentTurnId": 456
    }
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `finished` | `boolean` | X | 면접이 이 턴으로 종료되었는지 여부 |
| `interviewId` | `Long` | X | 면접 ID |
| `turnId` | `Long` | X | 현재 턴 ID |
| `turnIndex` | `int` | X | 현재 턴 순서 |
| `questionText` | `String` | X | 현재 턴의 질문 |
| `answerText` | `String` | X | STT 결과 텍스트 |
| `feedbackText`| `String` | X | 답변에 대한 AI 피드백 |
| `followUpTurn`| `boolean` | X | AI가 꼬리질문을 생성했는지 여부 |
| `nextTurn` | `NextQuestionResponse` | O | 다음 턴 정보. `finished`가 true이거나 꼬리질문이 없으면 null |

#### Notes
* 이 API는 AI 서버와 통신하므로 응답 시간이 길 수 있습니다.
* `finished = true` 이면 면접이 종료된 것이므로 클라이언트는 종료 화면으로 이동해야 합니다.
* `nextTurn`이 존재하면 해당 정보로 다음 턴을 진행합니다.

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 턴 없음
* `409 CONFLICT` – 아직 미디어 파일이 업로드되지 않았거나 이미 분석된 턴일 경우

---

### 2.6 턴 영상 분석 시작

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/turns/{turnId}/analyze-video`
* **Auth**: `Required`
* **Description**: 업로드된 영상에 대한 분석 작업을 시작합니다. (비동기)

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID
* `turnId: Long` - 턴 ID

#### Response Body (JSON)
```json
{
    "status": 200,
    "message": "비디오 분석 작업이 시작되었습니다.",
    "data": {
        "interviewId": 123,
        "turnId": 456,
        "jobId": 789,
        "status": "IN_PROGRESS"
    }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `interviewId` | `Long` | X | 면접 ID |
| `turnId` | `Long` | X | 턴 ID |
| `jobId` | `Long` | X | 생성된 분석 작업 ID |
| `status` | `String` | X | 작업 상태 (예: `IN_PROGRESS`) |

#### Notes
* 이 API는 비동기적으로 동작하며, 분석 작업 ID(`jobId`)를 즉시 반환합니다.
* 클라이언트는 반환된 `jobId`를 사용하여 `GET /api/analysis-jobs/{jobId}`로 분석 진행 상태를 폴링해야 합니다.

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 턴 없음

---

### 2.7 턴 분석 요청 (Legacy)

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/turns/{turnId}/analyze`
* **Auth**: `Required`
* **Description**: [하위 호환성용] 턴 분석을 요청합니다. 현재는 음성 분석으로 동작합니다.

#### Notes
* 이 API는 `analyze-audio`와 동일하게 동작합니다. 향후 제거될 수 있으므로 `analyze-audio` 사용을 권장합니다.

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 턴 없음
* `409 CONFLICT` – 아직 미디어 파일이 업로드되지 않았거나 이미 분석된 턴일 경우

---

## 3. 조회 (Query)

### 3.1 인터뷰 턴 목록 조회

* **Method**: `GET`
* **URL**: `/api/interviews/{interviewId}/turns`
* **Auth**: `Required`
* **Description**: 특정 면접에 속한 모든 턴의 목록과 요약 정보를 조회합니다. (결과 피드백 화면용)

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID

#### Response Body (JSON)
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
        "analysisStatus": "COMPLETED",
        "audioKey": "interview/123/audio/1_456.webm",
        "videoKey": null
      }
    ]
  }
}
```

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 없음

---

### 3.2 총괄 리포트 생성

* **Method**: `POST`
* **URL**: `/api/interviews/{interviewId}/report/generate`
* **Auth**: `Required`
* **Description**: 종료된 면접에 대한 총괄 리포트 생성을 요청합니다.

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID

#### Response Body (JSON)
* 생성된 `ReportResponse`를 즉시 반환합니다. (아래 3.3 API 참고)

#### Notes
* 이 API는 AI 서버와 통신하여 리포트를 생성하므로 응답 시간이 길 수 있습니다.
* 이미 생성된 리포트가 있다면 다시 생성하지 않고 기존 리포트를 반환할 수 있습니다.

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 없음
* `409 CONFLICT` – 면접이 아직 종료되지 않았을 경우

---

### 3.3 총괄 리포트 조회

* **Method**: `GET`
* **URL**: `/api/interviews/{interviewId}/report`
* **Auth**: `Required`
* **Description**: 생성된 총괄 리포트 정보를 조회합니다.

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `interviewId: Long` - 면접 ID

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "interviewId": 123,
    "status": "COMPLETED",
    "totalScore": 85,
    "totalFeedback": "전반적으로 CS 지식은 훌륭하지만, 답변을 좀 더 구조화하는 연습이 필요합니다...",
    "summaryJson": "{ \"keyword_scores\": { ... } }",
    "fullVideoKey": null,
    "fullAudioKey": "interview/123/report/full_audio.mp3"
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `interviewId`| `Long` | X | 면접 ID |
| `status` | `String` | X | 리포트 상태 (`NOT_GENERATED`, `IN_PROGRESS`, `COMPLETED`, `FAILED`) |
| `totalScore` | `int` | X | 총점 |
| `totalFeedback`| `String`| X | 총평 |
| `summaryJson` | `String`| O | 요약 데이터 (JSON 형식의 문자열) |
| `fullVideoKey`| `String`| O | 전체 영상 S3 키 |
| `fullAudioKey`| `String`| O | 전체 음성 S3 키 |

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 면접 또는 리포트가 없음 (`NOT_GENERATED` 상태일 때)

---

### 3.4 분석 작업 상태 조회

* **Method**: `GET`
* **URL**: `/api/analysis-jobs/{jobId}`
* **Auth**: `Required`
* **Description**: 비동기 분석 작업의 진행 상태를 조회합니다.

#### Headers
* `Authorization: Bearer <accessToken>`

#### Path Variables
* `jobId: Long` - `analyze-video` 등에서 반환받은 작업 ID

#### Response Body (JSON)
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
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `jobId` | `Long` | X | 작업 ID |
| `type` | `String` | X | 작업 유형 (예: `VIDEO_ANALYSIS`) |
| `status` | `String` | X | 작업 상태 (예: `IN_PROGRESS`, `DONE`, `FAILED`) |
| `resultJson` | `String` | O | 작업 완료 시 결과 데이터 (JSON 문자열) |
| `score` | `Integer` | O | 작업 완료 시 산출된 점수 |
| `errorMessage` | `String` | O | 작업 실패 시 에러 메시지 |

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `404 NOT_FOUND` – 해당 ID의 작업을 찾을 수 없음

---

## 4. 스토리지 (Storage)

### 4.1 Presigned Download URL 발급

* **Method**: `POST`
* **URL**: `/api/storage/test/presign-download`
* **Auth**: `Required`
* **Description**: S3 객체 키에 대한 다운로드용 Presigned URL을 발급합니다.

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: application/json`

#### Request Body (JSON)
```json
{
  "key": "interview/123/audio/1_456.webm"
}
```
| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |
| `key` | `String` | O | 다운로드할 S3 객체 키 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interview/123/audio/1_456.webm",
    "url": "https://s3.ap-northeast-2.amazonaws.com/...",
    "expiresInSeconds": 3600
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `key` | `String` | X | 요청한 S3 객체 키 |
| `url` | `String` | X | 서명된 URL |
| `expiresInSeconds`| `long` | X | URL 만료 시간(초) |

#### Notes
* 발급된 URL은 `expiresInSeconds` 이후 만료되므로 영구적으로 저장하여 사용하면 안 됩니다.
* **[주의]** 현재 API 경로가 `/api/storage/test`로 되어 있으나, 테스트 전용이 아닌 핵심 기능입니다.

#### Error Cases
* `401 UNAUTHORIZED` – 인증 실패
* `404 NOT_FOUND` – 해당 키의 S3 객체를 찾을 수 없을 경우

---

## 5. 학습 (Learning)

### 5.1 질문 목록 조회

* **Method**: `GET`
* **URL**: `/learning/questions`
* **Auth**: `None`
* **Description**: 학습용 질문 목록을 페이지 단위로 조회합니다.

#### Query Parameters
* `categoryId: Long` (Optional) - 특정 카테고리의 질문만 조회
* `page: int` (Optional, default: 0) - 페이지 번호
* `size: int` (Optional, default: 20) - 페이지 당 항목 수

#### Response Body (JSON)
* **주의**: 이 API는 `GlobalApiResponse`로 래핑되지 않고 직접 `PageResponse` 객체를 반환합니다.
```json
{
    "items": [
        {
            "questionId": 1,
            "title": "JVM의 구조에 대해 설명해주세요.",
            "difficulty": 3,
            "parentIId": null
        }
    ],
    "page": 0,
    "size": 20,
    "totalElements": 100,
    "totalPages": 5
}
```
| 필드명 | 타입 | 설명 |
| --- | -- | -- |
| `items` | `List<QuestionListItemResponse>` | 질문 목록 |
| `page` | `int` | 현재 페이지 번호 |
| `size` | `int` | 페이지 크기 |
| `totalElements` | `long` | 전체 항목 수 |
| `totalPages` | `int` | 전체 페이지 수 |

---

### 5.2 질문 상세 조회

* **Method**: `GET`
* **URL**: `/learning/questions/{questionId}`
* **Auth**: `None`
* **Description**: 특정 학습용 질문의 상세 내용을 조회합니다.

#### Path Variables
* `questionId: Long` - 질문 ID

#### Response Body (JSON)
* **주의**: 이 API는 `GlobalApiResponse`로 래핑되지 않고 직접 `QuestionDetailResponse` 객체를 반환합니다.
```json
{
    "questionId": 1,
    "difficulty": 3,
    "parentId": null,
    "content": "JVM의 메모리 구조와 실행 과정에 대해 상세히 설명해주세요.",
    "modelAnswer": "JVM은 크게 클래스 로더, 실행 엔진, 메모리 영역(Runtime Data Areas)으로 구성됩니다..."
}
```
| 필드명 | 타입 | 설명 |
| --- | -- | -- |
| `questionId` | `Long` | 질문 ID |
| `difficulty` | `int` | 난이도 |
| `parentId` | `Long` | 부모 질문 ID (꼬리 질문일 경우) |
| `content` | `String` | 질문 내용 (HTML 또는 Markdown) |
| `modelAnswer` | `String` | 모범 답안 |

---

## 6. 테스트 전용 (Test Only)

> **주의**: 이 API들은 개발 및 테스트 목적으로만 사용되어야 합니다.

### 6.1 [TEST ONLY] S3 음성 파일 직접 업로드

* **Method**: `POST`
* **URL**: `/api/storage/test/upload-audio`
* **Auth**: `Required`
* **Description**: 음성 파일을 S3에 직접 업로드 테스트

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: multipart/form-data`

#### Query Parameters
* `interviewId: long`
* `turnIndex: int`

#### Request (multipart)
| 파트명 | 타입 | 설명 |
| --- | -- | -- |
| `audioFile` | `File` | 업로드할 음성 파일 |

#### Response Body (JSON)
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "key": "interview/123/audio/1_456.webm",
    "size": 123456,
    "contentType": "audio/webm"
  }
}
```
| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |
| `key` | `String` | X | S3에 저장된 객체 키 |
| `size` | `long` | X | 파일 크기 (bytes) |
| `contentType` | `String` | X | 파일의 MIME 타입 |

---

### 6.2 [TEST ONLY] S3 영상 파일 직접 업로드

* **Method**: `POST`
* **URL**: `/api/storage/test/upload-video`
* **Auth**: `Required`
* **Description**: 영상 파일을 S3에 직접 업로드 테스트

#### Headers
* `Authorization: Bearer <accessToken>`
* `Content-Type: multipart/form-data`

#### Query Parameters
* `interviewId: long`
* `turnIndex: int`

#### Request (multipart)
| 파트명 | 타입 | 설명 |
| --- | -- | -- |
| `videoFile` | `File` | 업로드할 영상 파일 |

#### Response Body (JSON)
* `upload-audio` 테스트 API와 응답 동일

---

### 6.3 [TEST ONLY] 일반 테스트 API들

* **Method**: `GET`, `POST`, `DELETE`
* **URL**: `/api/test/**`
* **Auth**: `Required`
* **Description**: 다양한 응답 케이스 및 오류 처리를 테스트하기 위한 API들.

#### Notes
* 이 API들은 `TestController`에 정의되어 있으며, 개발 및 테스트 환경에서만 사용해야 합니다.
* 구체적인 Request/Response는 `TestController.java` 코드를 직접 참조하십시오.
