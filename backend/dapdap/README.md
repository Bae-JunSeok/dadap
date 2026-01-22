# DapDap MVP API 명세서 작성 요청 스크립트

> 이 문서는 **현재 DapDap 백엔드 프로젝트(MVP)** 를 기준으로, 다른 AI에게 **API 명세서(API.md)** 를 작성하도록 요청하기 위한 스크립트이다.
> 결과물은 **Markdown 단일 문서**로 출력되어야 하며, 그대로 `API.md` 파일로 커밋 가능해야 한다.

---

## 1. 역할(Role)

너는 **백엔드 API 문서 작성자**이다.
제공된 Spring Boot 프로젝트 소스 코드를 분석하여, 현재 구현된 **MVP 수준의 API 명세서**를 작성하라.

---

## 2. 목표(Goal)

다음 조건을 만족하는 **API.md** 문서를 생성하라.

* 실제 구현된 API 기준으로 작성
* 각 API에 대해 다음을 명확히 기술

  * HTTP Method / URL
  * 인증 필요 여부
  * Request (JSON / multipart)
  * Response JSON (`GlobalApiResponse<T>` 구조)
  * 에러 케이스
  * 비즈니스 규칙 및 주의사항

---

## 3. 서비스 개요(Context)

* 서비스명: **DapDap**
* 서비스 유형: **AI 기반 면접 코칭 서비스**

### 3.1 면접 흐름

1. 인터뷰 생성
2. 질문 발급 (메인 질문 또는 꼬리질문)
3. 클라이언트에서 영상/음성 녹화
4. 서버가 **multipart 파일을 직접 수신**
5. 서버가 파일을 AWS S3에 업로드 후 key 저장
6. 서버가 AI 서버에 S3 key + 질문 텍스트 전달
7. AI 서버 응답

  * STT 기반 답변 텍스트
  * 답변 피드백
  * 꼬리질문 여부
  * 다음 질문 텍스트
8. 서버가 턴 데이터 저장 후 다음 질문 반환
9. 설정된 문제 수 도달 시 인터뷰 종료
10. 질문별 피드백 조회
11. 총괄 리포트 생성 및 조회

### 3.2 Turn 정의

* **Turn = 질문 1개 + 답변 1개 + 피드백 1개**
* 꼬리질문도 Turn으로 간주되며 문제 개수에 포함된다.

---

## 4. 문서 작성 범위(MVP)

아래 기능 범위를 반드시 포함하여 API 명세서를 작성하라.

### 4.1 인증(Auth / User)

* 회원가입
* 로그인
* 로그아웃
* 리프레시 토큰 재발급
* (구현되어 있다면) Github / Google 소셜 로그인

### 4.2 인터뷰(Interview)

* 인터뷰 생성
* 다음 질문 요청 (메인 질문 / 꼬리질문 포함)
* 답변 영상/음성 업로드 (multipart)
* 턴 분석 요청 및 결과 반환

### 4.3 조회(Query)

* 인터뷰 턴 목록 조회 (질문별 피드백 화면)
* 총괄 리포트 생성 트리거
* 총괄 리포트 조회

### 4.4 스토리지(Storage)

* presigned download URL 발급 (영상/음성 재생용)

---

## 5. 코드 기반 추출 규칙 (중요)

* 반드시 실제 코드 기준으로 API를 추출하라.
* 다음 요소를 기준으로 분석하라.

  * `@RestController`
  * `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`
  * Request DTO (`*Request`)
  * Response DTO (`*Response`)
  * 공통 응답 래퍼 `GlobalApiResponse<T>`

### 5.1 추정이 필요한 경우

* 코드에 일부 정보가 누락된 경우, 합리적인 범위 내에서 추정할 수 있다.
* 단, 반드시 아래와 같이 표기하라.

```
[ASSUMPTION] 이 필드는 코드에 명시되어 있지 않으나, MVP 동작을 위해 추정함
```

---

## 6. 출력 포맷 (반드시 준수)

각 API는 아래 템플릿을 그대로 사용하여 작성하라.

### API 템플릿

* **API 이름**
* **Method**: `GET | POST | PUT | DELETE`
* **URL**: `/api/...`
* **Auth**: `Required | Optional | None`
* **Description**: 한 줄 설명

#### Headers

* `Authorization: Bearer <accessToken>` (필요 시)
* `Content-Type: application/json` 또는 `multipart/form-data`

#### Path Variables

* `변수명: 타입`

#### Query Parameters

* `파라미터명: 타입`

#### Request Body (JSON)

```json
{
  "example": "value"
}
```

| 필드명 | 타입 | 필수 | 설명 |
| --- | -- | -- | -- |

#### Request (multipart)

| 파트명 | 타입 | 설명 |
| --- | -- | -- |

#### Response Body (JSON)

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "example": "value"
  }
}
```

| 필드명 | 타입 | nullable | 설명 |
| --- | -- | -------- | -- |

#### Error Cases

* `400 BAD_REQUEST` – 잘못된 요청
* `401 UNAUTHORIZED` – 인증 실패
* `403 FORBIDDEN` – 권한 없음
* `404 NOT_FOUND` – 리소스 없음

#### Notes

* 턴 증가 규칙
* 꼬리질문 포함 규칙
* presigned URL 만료 관련 주의사항

---

## 7. JSON 작성 규칙

* 모든 Request / Response 예시는

  * 실제 DTO 필드명 사용
  * 현실적인 예시 값 사용
  * nullable 여부 명확히 표현

* 문서 전체에서 아래 중 **하나의 방식만** 사용하라.

  * JSON 예시 + 필드 테이블
  * 필드 테이블만

권장: **JSON 예시 + 필드 테이블**

---

## 8. 비즈니스 규칙(반드시 문서화)

* `isFollowUp = true` → 다음 질문은 꼬리질문
* 꼬리질문도 문제 개수에 포함됨
* `askedCount >= maxQuestions` 시 인터뷰 종료
* presigned URL은 만료되므로 영구 저장하지 않음

---

## 9. 최종 문서 목차(반드시 포함)

1. Base URL / 공통 규칙
2. 공통 응답 포맷 (GlobalApiResponse)
3. 인증(Auth) API
4. 인터뷰(Interview) API
5. 스토리지(Storage) API
6. 피드백 / 리포트 API
7. 공통 에러 코드 및 에러 응답 규격
8. 부록: Enum / 상태값 정의

---

## 10. 품질 요구사항

* 기능 단위로 API를 묶어 작성할 것
* 테스트용 API는 `[TEST ONLY]` 라벨을 붙일 것
* 불확실한 부분은 반드시 `[ASSUMPTION]` 표기
* 문서는 바로 `API.md`로 커밋 가능해야 함

---

## 11. AI에게 제공할 입력 자료

* Controller 전체 코드
* Request / Response DTO 전체
* `GlobalApiResponse`
* 인증/보안 흐름(JWT)
* Enum 정의 (`InterviewStatus`, `AnalysisStatus`, `ReportStatus` 등)

---

이 스크립트를 기반으로 **DapDap MVP API 명세서(API.md)** 를 작성하라.
