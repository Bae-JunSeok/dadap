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

# Boards controller 요청/응답 예시

아래 예시는 `GlobalApiResponse` 포맷(`status`, `message`, `data`) 기준입니다.
추가 정책:
- 게시글 수정/삭제/이미지 업로드는 **작성자 본인만** 가능합니다.
- 댓글 삭제는 **작성자 본인만** 가능합니다.
- `liked`는 **로그인 사용자 기준**의 좋아요 여부입니다. 비로그인 상태면 `false`로 내려옵니다.

## 1) 게시글 목록 조회
- 요청: `GET /boards?sort=latest`
- sort 값: `latest` | `likes` | `views` (그 외는 `latest`로 정규화)
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "posts": [
      {
        "postId": 10,
        "title": "면접 준비 팁",
        "authorName": "kim",
        "views": 123,
        "likes": 7,
        "liked": true,
        "createdAt": "2026-01-27T12:34:56",
        "updatedAt": "2026-01-27T13:00:00"
      }
    ]
  }
}
```

## 2) 게시글 생성
- 요청: `POST /boards`
- 본문 예시
```json
{
  "title": "첫 글입니다",
  "content": "내용입니다",
  "imageUrl": "https://example.com/images/board-1.png"
}
```
- 응답 예시
```json
{
  "status": 201,
  "message": "게시글이 생성되었습니다.",
  "data": {
    "postId": 11,
    "title": "첫 글입니다",
    "authorName": "kim",
    "content": "내용입니다",
    "imageUrl": "https://example.com/images/board-1.png",
    "views": 0,
    "likes": 0,
    "liked": false,
    "createdAt": "2026-01-27T12:40:00",
    "updatedAt": "2026-01-27T12:40:00",
    "comments": []
  }
}
```

## 3) 게시글 상세 조회
- 요청: `GET /boards/{postId}`
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "postId": 10,
    "title": "면접 준비 팁",
    "authorName": "kim",
    "content": "준비는 이렇게 했어요",
    "imageUrl": null,
    "views": 124,
    "likes": 7,
    "liked": true,
    "createdAt": "2026-01-27T12:34:56",
    "updatedAt": "2026-01-27T13:00:00",
    "comments": [
      {
        "commentId": 100,
        "parentCommentId": null,
        "authorName": "lee",
        "content": "좋은 정보 감사합니다",
        "createdAt": "2026-01-27T13:10:00",
        "replies": [
          {
            "commentId": 101,
            "parentCommentId": 100,
            "authorName": "kim",
            "content": "읽어주셔서 감사합니다",
            "createdAt": "2026-01-27T13:12:00",
            "replies": []
          }
        ]
      }
    ]
  }
}
```

## 4) 게시글 수정
- 요청: `PATCH /boards/{postId}`
- 본문 예시
```json
{
  "title": "면접 준비 팁 (수정)",
  "content": "내용을 업데이트했습니다",
  "imageUrl": "https://example.com/images/board-1-updated.png"
}
```
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "postId": 10,
    "title": "면접 준비 팁 (수정)",
    "authorName": "kim",
    "content": "내용을 업데이트했습니다",
    "imageUrl": "https://example.com/images/board-1-updated.png",
    "views": 124,
    "likes": 7,
    "liked": true,
    "createdAt": "2026-01-27T12:34:56",
    "updatedAt": "2026-01-27T13:30:00",
    "comments": []
  }
}
```

## 5) 게시글 삭제
- 요청: `DELETE /boards/{postId}`
- 응답 예시
```json
{
  "status": 204,
  "message": "게시글이 삭제되었습니다.",
  "data": null
}
```

## 6) 게시글 좋아요 토글
- 요청: `POST /boards/{postId}/like`
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "postId": 10,
    "views": 124,
    "likes": 8,
    "liked": true
  }
}
```

## 7) 댓글 작성
- 요청: `POST /boards/{postId}/comments`
- 본문 예시
```json
{
  "content": "질문 있어요",
  "parentCommentId": null
}
```
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "commentId": 200,
    "parentCommentId": null,
    "authorName": "park",
    "content": "질문 있어요",
    "createdAt": "2026-01-27T14:00:00",
    "replies": []
  }
}
```

## 8) 댓글 삭제
- 요청: `DELETE /boards/{postId}/comments/{commentId}`
- 응답 예시
```json
{
  "status": 204,
  "message": "댓글이 삭제되었습니다.",
  "data": null
}
```

## 9) 게시글 이미지 업로드
- 요청: `POST /boards/{postId}/image`
- Content-Type: `multipart/form-data`
- 필드: `imageFile` (파일)
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "postId": 10,
    "title": "면접 준비 팁",
    "authorName": "kim",
    "content": "준비는 이렇게 했어요",
    "imageUrl": "https://example.com/images/board-10.png",
    "views": 124,
    "likes": 7,
    "liked": true,
    "createdAt": "2026-01-27T12:34:56",
    "updatedAt": "2026-01-27T14:10:00",
    "comments": []
  }
}
```
