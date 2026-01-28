# 변경 요약

- MediaPipe JSON 기반 영상 분석 입력/조회 명세를 추가하고, AI 서버 요청을 MediaPipe JSON으로 전환했습니다.
- 기존 비디오 분석 시작 API는 video-analysis API 사용으로 안내되도록 변경했습니다.

# 주요 변경 사항

## 추가 파일
- src/main/java/com/example/dapdap/interview/dto/request/VideoAnalysisRequest.java
  - MediaPipe 분석 결과를 받기 위한 요청 DTO입니다.

- src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisAcceptedResponse.java
  - 영상 분석 입력 요청 수락 응답 DTO입니다.

- src/main/java/com/example/dapdap/interview/dto/response/VideoAnalysisResultResponse.java
  - 영상 분석 결과 조회 응답 DTO입니다.

## 수정 파일
- src/main/java/com/example/dapdap/interview/entity/AnalysisJob.java
  - MediaPipe 입력 JSON을 저장하기 위해 inputJson 컬럼을 추가했습니다.
  - queuedVideo 팩토리에 inputJson 인자를 추가했습니다.

- src/main/java/com/example/dapdap/interview/service/InterviewVideoAnalysisService.java
  - `/video-analysis` 입력/조회 로직을 추가했습니다.
  - 기존 `/analyze-video` API는 사용 중지 안내로 변경했습니다.

- src/main/java/com/example/dapdap/interview/controller/InterviewVideoAnalysisController.java
  - MediaPipe JSON 입력(POST)과 결과 조회(GET) 엔드포인트를 추가했습니다.

- src/main/java/com/example/dapdap/interview/service/VideoAnalysisWorker.java
  - AI 서버 요청 payload를 MediaPipe JSON 기반으로 구성하도록 변경했습니다.

- API.md
  - 영상 분석 입력/조회 명세를 추가하고 legacy `/analyze-video`는 비활성화 안내로 변경했습니다.

# Boards controller 요청/응답 예시

아래 예시는 `GlobalApiResponse` 형식(`status`, `message`, `data`) 기준입니다.
추가 규칙:
- 게시글 수정/삭제/이미지 업로드는 **작성자 본인만** 가능합니다.
- 댓글 삭제는 **작성자 본인만** 가능합니다.
- `liked`는 **로그인 사용자 기준**이며 비로그인 시 `false`입니다.

## 1) 게시글 목록 조회
- 요청: `GET /boards?sort=latest`
- sort 값: `latest` | `likes` | `views` (기본 `latest`)
- 응답 예시
```json
{
  "status": 200,
  "message": "OK",
  "data": {
    "posts": [
      {
        "postId": 10,
        "title": "면접 준비",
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
- Content-Type: `multipart/form-data`
- 파트:
  - `req` (JSON): `title`, `content`, `imageUrl`(선택)
  - `imageFile` (파일, 선택)
- 참고:
  - `imageFile`이 있으면 서버가 업로드 후 이미지 URL을 저장합니다.
  - `imageFile`이 없으면 `imageUrl` 값을 그대로 저장합니다.
- 요청 예시 (req JSON)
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
  "message": "게시글이 생성되었습니다",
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
    "title": "면접 준비",
    "authorName": "kim",
    "content": "면접을 어떻게 준비해야 할까요?",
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
            "content": "도움이 되셨다니 감사합니다",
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
- Content-Type: `multipart/form-data`
- 파트:
  - `req` (JSON): `title`, `content`, `imageUrl`(선택)
  - `imageFile` (파일, 선택)
- 참고:
  - `imageFile`이 있으면 서버가 업로드 후 이미지 URL을 저장합니다.
  - `imageFile`이 없으면 `imageUrl` 값을 사용합니다.
  - `imageFile`과 `imageUrl`이 모두 없으면 기존 이미지를 유지합니다.
- 요청 예시 (req JSON)
```json
{
  "title": "면접 준비(수정)",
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
    "title": "면접 준비(수정)",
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
  "message": "게시글이 삭제되었습니다",
  "data": null
}
```

## 6) 게시글 좋아요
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
- 요청 예시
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
  "message": "댓글이 삭제되었습니다",
  "data": null
}
```