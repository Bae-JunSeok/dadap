## 1. 면접 대화 진행 (Synchronous)

> 목표: 사용자의 답변(Audio)을 텍스트로 변환 및 분석하고, **다음에 물어볼 질문(ID & Text)**을 즉시 결정하여 반환합니다.
>

### 1.1 CS 기술 면접 턴 (Turn)

- **Endpoint:** `POST /api/v1/ai/interview/cs`
- **Host:** AI Server
- **Logic:** RAG 기반. Spring이 후보군(DB)을 주면, AI는 그중 가장 적절한 **ID 하나**를 선택합니다.

### **Request (Spring → AI)**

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
  "user_audio_url": "https://d203.s3.ap-northeast-2.amazonaws.com/test.wav",
  "next_question_candidates": [
    {
      "id": 6,
      "text": "DB 인덱스 자료구조로 해시 테이블보다 B-Tree를 선호하는 이유는?"
    },
    {
      "id": 7,
      "text": "DB 클러스터드 인덱스와 넌-클러스터드 인덱스의 차이는?"
    }
  ]
}
```

### **Response (AI → Spring)**

```json
{
  "status": "success",
  "stt_text": "데이터베이스의 검색 속도를 높이기 위해 사용하는 별도의 자료 구조입니다. 책의 세김처럼 동작하며 주로 비트리 구조를 사용합니다. 조회 성능은 높여주지만, 인덱스 생성에 따른 추가 저장 공간이 필요하고, 삽입, 수정, 삭제 시 성능 저하가 발생할 수 있습니다.",
  "evaluation": {
    "score": 100,
    "feedback": "사용자의 답변은 정밀하게 DB 인덱스의 역할과 사용 이유를 설명하고 있으며, 모범 답안과 매우 유사합니다. DB 인덱스가 검색 속도를 높이는 데 사용된다는 정확한 개념을 전달했고, 인덱스 생성에 따른 단점까지 잘 설명하였습니다. 제공된 모든 필수 키워드를 빠짐없이 포함하여 완벽한 답변을 작성하였습니다.",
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