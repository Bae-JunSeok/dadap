너는 Spring Boot 백엔드 개발자야.
우리 프로젝트(DapDap)에서 마이페이지(Account Settings) 기능을 REST API로만 구현해야 해.

중요 조건:
- 프론트 구현은 필요 없음. REST API만 구현.
- DB 테이블/엔티티는 이미 프로젝트에 존재함. 엔티티/DDL을 새로 만들지 말 것.
- users/ 모듈 하위 패키지에 코드를 구성할 것.
- JWT 인증 기반이며 컨트롤러에서 @AuthenticationPrincipal CustomUserDetails 로 현재 사용자 식별.
- 응답은 프로젝트의 GlobalApiResponse<T> 래핑 규칙을 따를 것.

구현해야 하는 기능:
1) 내 정보 조회
2) 기본 정보 수정(닉네임/직무/소개)
3) 프로필 이미지 업로드(multipart) + 프로필 이미지 제거(동작 필수)
4) 비밀번호 변경

-----------------------------------------
1) API 명세
-----------------------------------------

[1.1] 내 정보 조회
- Method: GET
- URL: /users/me
- Auth: Required
- Response data 예시:
  {
  "userId": 1,
  "email": "dev_jaegak@DADAP.com",
  "nickname": "Choi Jae Gak",
  "jobTitle": "FRONTEND_DEVELOPER",
  "bio": "한줄로 나를 소개해주세요.",
  "profileImageUrl": "https://.../users/1/profile.png",
  "createdAt": "2026-01-26T10:00:00",
  "updatedAt": "2026-01-26T10:00:00"
  }

[1.2] 기본 정보 수정 (JSON)
- Method: PATCH
- URL: /users/me
- Auth: Required
- Content-Type: application/json
- Request:
  {
  "nickname": "Choi Jae Gak",
  "jobTitle": "FRONTEND_DEVELOPER",
  "bio": "안녕하세요. 프론트엔드 개발자입니다."
  }
- Validation:
    - nickname: 미전달(null)이면 변경 안 함 / 전달 시 2~20자
    - bio: 미전달(null)이면 변경 안 함 / 전달 시 0~100자
    - jobTitle: 미전달(null)이면 변경 안 함 / 전달 시 enum 검증
- Response data 예시:
  {
  "userId": 1,
  "email": "dev_jaegak@DADAP.com",
  "nickname": "Choi Jae Gak",
  "jobTitle": "FRONTEND_DEVELOPER",
  "bio": "안녕하세요. 프론트엔드 개발자입니다.",
  "profileImageUrl": "https://.../users/1/profile.png",
  "updatedAt": "2026-01-26T10:05:00"
  }

[1.3] 프로필 이미지 업로드 (Multipart, 동작 필수)
- Method: POST
- URL: /users/me/profile-image
- Auth: Required
- Content-Type: multipart/form-data
- Form Data:
    - file: (jpg/png), max 2MB
- 요구사항:
    - 파일 MIME 검사(image/png, image/jpeg)
    - 크기 검사(<= 2MB)
    - 기존 이미지가 존재하면:
        - (옵션) S3에서 이전 파일 삭제 또는 DB만 갱신 (프로젝트 정책에 맞춰)
    - 업로드 성공 시 DB에 profileImageUrl(또는 key+url)을 저장하고 반환
- Response:
  {
  "profileImageUrl": "https://.../users/1/profile/20260126_100000.png",
  "updatedAt": "2026-01-26T10:05:30"
  }

[1.4] 프로필 이미지 제거 (동작 필수)
- Method: DELETE
- URL: /users/me/profile-image
- Auth: Required
- 요구사항:
    - DB의 프로필 이미지 필드(url/key)를 null 처리
    - (옵션) S3에서 실제 파일 삭제까지 수행할지 정책에 따라 구현
    - “이미 프로필이 없는 상태”에서도 멱등하게 동작(에러 대신 성공 반환 권장)
- Response:
  {
  "profileImageUrl": null,
  "updatedAt": "2026-01-26T10:06:00"
  }

[1.5] 비밀번호 변경
- Method: PATCH
- URL: /users/me/password
- Auth: Required
- Content-Type: application/json
- Request:
  {
  "currentPassword": "oldPass123!",
  "newPassword": "newPass123!",
  "confirmPassword": "newPass123!"
  }
- Validation:
    - current/new/confirm 모두 필수
    - new == confirm
    - new password 정책: 최소 8자 + 영문/숫자/특수문자 조합
    - currentPassword 불일치 시 400 또는 401 중 프로젝트 규칙으로 통일
- Response:
  {
  "success": true
  }

-----------------------------------------
2) 백엔드 구현 요구사항
-----------------------------------------
- 패키지 구조(users/ 하위):
    - com.example.dapdap.users.controller.UserMeController
    - com.example.dapdap.users.service.UserMeService
    - com.example.dapdap.users.dto.request.*
    - com.example.dapdap.users.dto.response.*
    - 필요 시 users.exception.* (프로젝트 전역 예외 스타일과 일관성 유지)

- 기존 User 엔티티/Repository를 사용하여 구현할 것.
- CustomUserDetails에서 userId(또는 email)로 사용자 조회.
- 수정은 @Transactional로 처리.
- SecurityConfig에 /users/me/** 인증 필요하도록 matcher 추가가 필요하면 “추가 코드”로 제시.
- 비밀번호 인코딩은 프로젝트의 PasswordEncoder 빈을 사용.

- 파일 저장은 프로젝트의 기존 S3 업로더/스토리지 컴포넌트가 있으면 그것을 사용하고,
  없으면 최소 구현으로:
    - S3 버킷 경로 예: users/{userId}/profile/{uuid}.png
    - 업로드 후 public URL 생성(또는 CloudFront URL) 방식은 프로젝트 설정에 맞춰
    - 삭제 시 key 기반 삭제

-----------------------------------------
3) 산출물(반드시)
-----------------------------------------
1) 위 API가 실제로 동작하도록 “파일 단위”로 코드 전체 작성
    - Controller / Service / DTO / (필요 시) Exception / Validator / S3 업로드/삭제 연동 코드
2) 각 API별 Request/Response JSON 스키마 정리
3) curl 또는 Postman 테스트 예시 제공
4) 프론트 SAVE 버튼 1번 기준 호출 흐름 설명
    - 예: PATCH /users/me -> (선택) POST /users/me/profile-image -> (선택) PATCH /users/me/password
      주의:
- 엔티티/테이블 새로 만들지 말 것. 이미 존재한다고 가정하고 연결만.
- GlobalApiResponse 스타일을 깨지 말 것.
