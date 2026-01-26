# 🎥 영상 분석 처리 흐름 (Front MediaPipe → Spring → AI Server)

본 문서는 DapDap 프로젝트에서 **기존 비디오 파일 기반 분석 로직을 제거**하고,
**프론트엔드(MediaPipe)에서 분석한 결과(JSON)를 Spring 서버로 전달**하여
이를 저장 및 AI 서버 분석에 활용하는 새로운 영상 분석 아키텍처를 설명한다.

---

## 1. 변경 배경

* 기존 구조

    * 프론트 → 비디오 업로드 → AI 서버가 직접 영상 분석
* 변경 구조

    * 프론트(MediaPipe)에서 실시간 영상 분석 수행
    * 분석 결과(JSON)를 Spring 서버에 전달
    * Spring은 원본 데이터를 저장하고 AI 서버에 **텍스트 기반 피드백 생성 요청**

이 방식으로 **영상 처리 부하를 줄이고**, 프론트–백엔드–AI 서버 간 역할을 명확히 분리한다.

---

## 2. 전체 처리 흐름

1. 사용자가 면접 답변을 종료한다.
2. 프론트엔드는 MediaPipe로 영상 분석을 수행한다.
3. 분석 결과(JSON)를 Spring 서버로 전송한다.
4. Spring 서버는:

    * interviewId / turnId 기준으로 데이터 저장
    * AI 서버에 비동기 분석 요청
5. AI 서버는 MediaPipe JSON을 기반으로 **영상 피드백 텍스트**를 생성한다.
6. Spring 서버는 AI 분석 결과를 DB에 저장한다.
7. 프론트엔드는 상태 조회 API를 통해 분석 완료 여부 및 결과를 확인한다.

---

## 3. 프론트 → Spring 영상 분석 업 describes

### 3.1 영상 분석 업로드 API

* **Method**: `POST`
* **URL**: `/interviews/{interviewId}/turns/{turnId}/video-analysis`
* **Auth**: Required
* **Content-Type**: `application/json`

#### Request Body (MediaPipe 결과)

```json
{
  "summary": {
    "duration": 15,
    "eyeContactScore": 85,
    "poseStabilityScore": 92,
    "movementScore": 45,
    "mainEmotion": "smile",
    "emotionTop3": [
      { "emotion": "smile", "percent": 60 },
      { "emotion": "neutral", "percent": 30 },
      { "emotion": "browDown", "percent": 10 }
    ]
  }
}
```

> `interviewId`, `turnId`는 URL Path로 전달하며, 각 turn당 1개의 영상 분석 데이터가 저장된다.

#### Response (요청 수락)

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

---

## 4. Spring 서버 내부 처리

### 4.1 MediaPipe 원본 데이터 저장

* 저장 단위: **interviewId + turnId**
* 저장 내용:

    * MediaPipe 분석 원본 JSON
    * 분석 상태 (`PROCESSING / DONE / FAILED`)

> emotionTop3 등 구조적 데이터는 JSON 또는 TEXT 컬럼으로 저장한다.

---

## 5. Spring → AI 서버 분석 요청

### 5.1 AI 서버 요청

Spring 서버는 MediaPipe JSON 저장 후 **비동기 방식**으로 AI 서버에 분석을 요청한다.

```json
{
  "interview_id": 1,
  "turn_id": 10,
  "mediapipe": {
    "summary": {
      "duration": 15,
      "eyeContactScore": 85,
      "poseStabilityScore": 92,
      "movementScore": 45,
      "mainEmotion": "smile",
      "emotionTop3": [
        { "emotion": "smile", "percent": 60 },
        { "emotion": "neutral", "percent": 30 },
        { "emotion": "browDown", "percent": 10 }
      ]
    }
  }
}
```

---

## 6. AI 서버 → Spring 응답

AI 서버는 영상 데이터를 해석하여 **텍스트 기반 면접 피드백**을 반환한다.

```json
{
  "total_score": 88,
  "feedback_title": "자신감 넘치는 미소가 돋보이는 지원자",
  "detailed_feedback": [
    "시선 처리가 85점으로 매우 안정적이며, 면접관과 아이컨택이 잘 되고 있습니다.",
    "자세가 흐트러짐 없이 바르며 불필요한 움직임이 적어 신뢰감을 줍니다.",
    "전반적으로 미소를 띠고 있어 긍정적인 인상을 주지만, 가끔 미간을 찌푸리는 습관은 주의가 필요합니다."
  ],
  "coaching_message": "지금처럼 밝은 표정을 유지하되, 답변을 고민할 때 무의식적으로 찡그리는 표정만 조금 더 신경 써주세요!"
}
```

Spring 서버는 해당 데이터를 turn 단위로 DB에 저장하고 상태를 `DONE`으로 변경한다.

---

## 7. 영상 분석 결과 조회 API (폴링)

### 7.1 결과 조회

* **Method**: `GET`
* **URL**: `/interviews/{interviewId}/turns/{turnId}/video-analysis`
* **Auth**: Required

#### Response (처리중)

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "status": "PROCESSING"
  }
}
```

#### Response (완료)

```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "status": "DONE",
    "total_score": 88,
    "feedback_title": "자신감 넘치는 미소가 돋보이는 지원자",
    "detailed_feedback": [
      "시선 처리가 85점으로 매우 안정적이며, 면접관과 아이컨택이 잘 되고 있습니다.",
      "자세가 흐트러짐 없이 바르며 불필요한 움직임이 적어 신뢰감을 줍니다.",
      "전반적으로 미소를 띠고 있어 긍정적인 인상을 주지만, 가끔 미간을 찌푸리는 습관은 주의가 필요합니다."
    ],
    "coaching_message": "지금처럼 밝은 표정을 유지하되, 답변을 고민할 때 무의식적으로 찡그리는 표정만 조금 더 신경 써주세요!"
  }
}
```

---

## 8. 설계 포인트 요약

* 영상 분석 책임을 프론트(MediaPipe)로 이동
* Spring 서버는 **저장 + 오케스트레이션 역할**에 집중
* AI 서버는 영상 데이터를 기반으로 **정성적 피드백 생성**만 수행
* Turn 단위 분석 구조 유지 → 기존 인터뷰/턴 엔티티와 자연스럽게 결합
* 비동기 처리로 사용자 응답 지연 최소화

---

본 구조는 기존 DapDap 인터뷰/턴 기반 설계를 유지하면서도, 확장성과 성능을 고려한 영상 분석 파이프라인을 제공한다.
