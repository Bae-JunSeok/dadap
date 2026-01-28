# 변경 요약

- 게시글 생성/수정 API를 multipart로 변경했습니다. (이미지 파일을 함께 업로드)
- 인터뷰 결과 조회에서 각 턴의 영상 분석 이력을 모두 반환합니다.

# 사용 방법

## 게시글 생성 (POST /boards)
- Content-Type: multipart/form-data
- 파트
  - req (JSON): title, content, imageUrl(선택)
  - imageFile (파일, 선택)
- 동작
  - imageFile이 있으면 업로드 후 URL 저장
  - imageFile이 없으면 imageUrl 값을 그대로 저장

요청 예시 (req JSON)
```json
{
  "title": "First post",
  "content": "Hello boards",
  "imageUrl": "https://example.com/images/board-1.png"
}
```

## 게시글 수정 (PATCH /boards/{postId})
- Content-Type: multipart/form-data
- 파트
  - req (JSON): title, content, imageUrl(선택)
  - imageFile (파일, 선택)
- 동작
  - imageFile이 있으면 업로드 후 URL 저장
  - imageFile이 없으면 imageUrl 값을 사용
  - 둘 다 없으면 기존 이미지 유지

요청 예시 (req JSON)
```json
{
  "title": "Updated title",
  "content": "Updated content",
  "imageUrl": "https://example.com/images/board-1-updated.png"
}
```

# Interview 결과 조회 (GET /api/interviews/{interviewId}/result)

## 변경된 응답
- 각 턴에 videoAnalyses 배열이 포함됩니다.
- 배열에는 해당 턴의 모든 영상 분석 이력이 포함됩니다.
- 최신 결과가 필요하면 videoAnalyses[0]을 사용하세요.

응답 예시 (턴 단위)
```json
{
  "turnId": 42,
  "turnIndex": 2,
  "followUp": false,
  "parentTurnId": null,
  "questionText": "Explain REST vs RESTful",
  "answerText": "REST is an architectural style...",
  "feedbackText": "Good summary, add HTTP method examples.",
  "sttScore": 82,
  "analysisStatus": "DONE",
  "audioUrl": "https://cdn.dapdap.com/interviews/1001/turn-2/audio.mp3?X-Amz-Signature=...",
  "videoUrl": "https://cdn.dapdap.com/interviews/1001/turn-2/video.mp4?X-Amz-Signature=...",
  "videoAnalyses": [
    {
      "jobId": 301,
      "status": "DONE",
      "score": 78,
      "feedbackTitle": "Eye contact needs work",
      "detailedFeedback": [
        "Low direct eye contact",
        "Facial expression change is limited"
      ],
      "coachingMessage": "Practice looking at the camera for 2-3 seconds.",
      "errorMessage": null
    },
    {
      "jobId": 297,
      "status": "FAILED",
      "score": null,
      "feedbackTitle": null,
      "detailedFeedback": null,
      "coachingMessage": null,
      "errorMessage": "AI server timeout"
    }
  ]
}
```