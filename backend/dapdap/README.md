# AI 요청 스크립트: Spring ↔ AI 통신 JSON 통일 + S3 Key → Presigned URL 전환

아래 지시사항을 기준으로 **현재 프로젝트 코드(엔티티/DTO/필드명/변수명)를 최우선(Source of Truth)**으로 삼아, Spring ↔ AI 서버 통신 포맷을 지정된 JSON 표준안에 맞게 **리팩터링/매핑**해 주세요.

---

## 0. 최우선 원칙 (매우 중요)

1. **실제 코드 우선**

* 내가 제공한 예시 JSON의 필드명과, 현재 프로젝트의 엔티티/DTO/변수명이 다를 수 있습니다.
* 이 경우 **예시 JSON의 내부 네이밍을 강제하지 말고**, **현재 코드의 네이밍을 유지**하세요.

2. **외부 통신 스펙(JSON)만 표준안 고정**

* Spring ↔ AI 서버 간 HTTP 통신에서 오가는 JSON은 아래 표준안을 반드시 따릅니다.
* 내부 엔티티/서비스 네이밍은 유지하되, **통신 DTO에서만 표준 필드명(snake_case)로 노출**되게 구현하세요.

  * 예: `@JsonProperty("interview_id")` 등

3. **매핑 계층 분리(Assembler/Mapper)**

* 엔티티 ↔ 통신 DTO 변환은 **Assembler/Mapper 계층**을 만들어 한 곳에서 관리하세요.
* 컨트롤러/서비스에 변환 로직이 흩어지지 않도록 구성하세요.

---

## 1. 목표

현재 Spring 서버와 AI 서버 사이의 요청/응답 JSON 구조가 일관되지 않습니다.
아래 **표준 JSON 포맷**으로 통일하여:

* Spring → AI 서버 Request DTO
* AI 서버 → Spring Response DTO
* (현재 엔티티/필드명 ↔ 표준 JSON) 매핑
* 저장(DB) 값 매핑

을 완성해 주세요.

---

## 2. 표준 Request JSON (Spring → AI)

Spring 서버는 “현재 질문 정보 + 사용자 음성 파일 접근 URL + 꼬리질문 후보”를 AI 서버에 전달합니다.

### ✅ Request JSON 형식

```json
{
  "interview_id": 102,
  "current_question_id": 5,
  "current_question_text": "DB 인덱스(Index)란 무엇이고 왜 사용하나요?",
  "model_answer": "데이터베이스의 검색 속도를 높이기 위해 사용하는 별도의 자료구조입니다. 책의 색인처럼 동작하며 주로 B-Tree 구조를 사용합니다. 조회 성능은 높여주지만, 인덱스 생성에 따른 추가 저장 공간이 필요하고 삽입/수정/삭제 시 성능 저하가 발생할 수 있습니다.",
  "key_terms": [
    "검색 속도",
    "자료구조",
    "B-Tree",
    "쓰기 성능 저하",
    "추가 저장 공간"
  ],
  "user_audio_url": "https://<presigned-url>",
  "next_question_candidates": [
    { "id": 6, "text": "DB 인덱스 자료구조로 해시 테이블보다 B-Tree를 선호하는 이유는?" },
    { "id": 7, "text": "DB 클러스터드 인덱스와 넌-클러스터드 인덱스의 차이는?" }
  ]
}
```

### Request 필드 의미

* `interview_id`: 인터뷰 세션 ID
* `current_question_id`: 현재 질문 ID
* `current_question_text`: 현재 질문 본문
* `model_answer`: 모범 답안
* `key_terms`: 평가 키워드 목록
* `user_audio_url`: **Presigned GET URL** (Spring에서 발급)
* `next_question_candidates`: 다음 질문 후보 배열

> 필요 시 비디오 분석까지 포함하려면 `user_video_url`도 동일 방식으로 추가하세요.

---

## 3. 표준 Response JSON (AI → Spring)

AI 서버는 STT 결과, 평가 결과, 선택된 꼬리질문 정보를 반환합니다.

### ✅ Response JSON 형식

```json
{
  "status": "success",
  "stt_text": "데이터베이스의 검색 속도를 높이기 위해 사용하는 별도의 자료 구조입니다. 책의 색인처럼 동작하며 주로 B-Tree 구조를 사용합니다.",
  "evaluation": {
    "score": 100,
    "feedback": "사용자의 답변은 DB 인덱스의 개념과 장단점을 정확히 설명하고 있습니다.",
    "missing_keywords": [],
    "found_keywords": [
      "검색 속도",
      "자료구조",
      "B-Tree",
      "쓰기 성능 저하",
      "추가 저장 공간"
    ]
  },
  "selected_question_id": 6,
  "selected_question_text": null
}
```

### Response 필드 의미

* `status`: 처리 상태 (`success` / `fail`)
* `stt_text`: STT 변환 텍스트
* `evaluation.score`: 점수
* `evaluation.feedback`: 피드백
* `evaluation.missing_keywords`: 누락 키워드
* `evaluation.found_keywords`: 포함 키워드
* `selected_question_id`: 선택된 다음 질문 ID
* `selected_question_text`: (옵션) 질문 텍스트

---

## 4. 핵심 변경 요구사항: S3 Key 전달 → Presigned URL 전달

현재는 Spring이 AI 서버에게 S3 객체의 `key`(예: `interviews/..../audio-uuid.webm`)를 전달하고 있습니다.
이를 아래와 같이 변경해 주세요.

1. **Spring은 DB에 저장된 S3 key를 유지**한다. (DB에는 key 저장 권장)
2. Spring은 **AI 호출 직전에** S3 key로부터 **Presigned GET URL(다운로드용)**을 발급한다.
3. Spring → AI 요청에는 key를 보내지 않고, 아래 필드로 보낸다.

  * `user_audio_url`: Presigned GET URL
  * (필요 시) `user_video_url`: Presigned GET URL
4. Presigned URL 만료시간은 application 설정을 사용한다.

  * `app.s3.presign.download-expire-seconds`
5. AI 서버는 AWS 자격증명 없이, 전달받은 URL로 HTTP GET 다운로드 후 처리한다.
6. 다운로드 실패(만료/권한/404 등) 시 Response는 아래 원칙으로 반환한다.

  * `status = "fail"`
  * 실패 사유를 담는 필드 추가를 허용 (예: `error_code`, `message`)

> 참고: Spring에서 Presigned URL 발급을 위해 IAM 권한에 `s3:GetObject`가 필요합니다.

---

## 5. 네이밍 불일치 처리 요구사항 (중요)

예시 JSON의 snake_case 필드명과, 실제 코드의 camelCase/다른 네이밍이 다를 수 있습니다.

### 반드시 지킬 것

1. **통신 DTO에서만** 표준 필드명(snake_case)을 노출한다.

* `@JsonProperty("interview_id")` 등 사용

2. **내부 엔티티/서비스 네이밍은 기존 코드 유지**

* 엔티티/도메인 모델/변수명을 예시 JSON에 맞춰 억지로 바꾸지 않는다.

3. **Assembler/Mapper 계층에서 변환 책임을 집중**

* 엔티티/도메인 → Request DTO 변환
* AI Response DTO → 도메인/저장 모델 변환

---

## 6. DB 저장 매핑 요구사항

AI 응답으로부터 아래 값은 반드시 DB에 저장 가능해야 합니다.

* `stt_text` (STT 결과)
* `evaluation.score` (점수)
* `evaluation.feedback` (피드백)
* `selected_question_id` (선택된 다음 질문 ID)
* (선택) `missing_keywords`, `found_keywords` 목록

DB 구조가 다르다면, **기존 테이블/컬럼을 우선으로 매핑**하고 필요한 경우 최소 변경(컬럼 추가) 제안도 포함해 주세요.

---

## 7. 최종 산출물(반드시 포함)

1. **Spring → AI 요청 DTO 코드**

  * 현재 코드 네이밍과의 매핑 포함(@JsonProperty)
2. **AI → Spring 응답 DTO 코드**

  * 현재 코드 네이밍과의 매핑 포함(@JsonProperty)
3. **Assembler/Mapper 코드**

  * 엔티티/도메인 ↔ 통신 DTO 변환
4. **Spring의 Presigned URL 발급 코드**

  * `S3Presigner` 기반
  * 만료시간은 `app.s3.presign.download-expire-seconds`
5. **Spring에서 AI 호출부 리팩터링 포인트**

  * WebClient/RestTemplate 중 현재 프로젝트에 맞춰 반영
6. **저장 로직(엔티티/테이블/컬럼 매핑)**
7. **변경 영향 범위 체크리스트**

  * 컨트롤러/서비스/테스트/설정(app.s3.*)

---

## 8. 추가 조건

* 프로젝트는 Spring Boot 기반이며, 기존에 `GlobalApiResponse` 같은 래퍼 응답이 있을 수 있습니다.
* 단, **Spring ↔ AI 내부 통신 JSON은 래퍼 없이 위 표준안을 그대로 사용**하세요.
* 가능한 한 breaking change를 최소화하고, 필요한 경우 단계적 마이그레이션(기존 API 유지 + 신규 DTO 도입)도 제안해 주세요.

---

## 9. 한 줄 요약

> 실제 프로젝트 코드(엔티티/변수명)를 최우선으로 유지하되, Spring ↔ AI 서버 간 통신 DTO에서만 표준 JSON(snake_case)을 강제하고, S3 key 대신 Spring이 발급한 Presigned GET URL로 AI 서버가 음성/영상 파일을 가져가도록 리팩터링해 주세요.
