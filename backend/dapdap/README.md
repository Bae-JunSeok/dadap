# Dapdap Backend

## Project Structure

```
com.example.dapdap
│
├─ DapdapApplication.java
│
├─ auth
│  ├─ config
│  │   ├─ SecurityConfig.java
│  │   └─ MailConfig.java
│  │
│  ├─ controller
│  │   └─ AuthController.java
│  │
│  ├─ domain
│  │   ├─ CustomUserDetails.java
│  │   ├─ Role.java
│  │   └─ UserStatus.java
│  │
│  ├─ dto
│  │   ├─ LoginRequest.java
│  │   ├─ LoginResponse.java
│  │   ├─ SignupRequest.java
│  │   ├─ PasswordResetEmailRequest.java
│  │   └─ PasswordResetConfirmRequest.java
│  │
│  ├─ entity
│  │   └─ RefreshToken.java
│  │
│  ├─ jwt
│  │   ├─ JwtFilter.java
│  │   ├─ JwtUtil.java
│  │   └─ JwtProperties.java
│  │
│  ├─ repository
│  │   └─ RefreshTokenRepository.java
│  │
│  └─ service
│      └─ AuthService.java
│
├─ users
│  ├─ entity
│  │   └─ User.java
│  │
│  └─ repository
│      └─ UserRepository.java
│
├─ storage                ⭐ 변경 핵심
│  ├─ config
│  │   └─ S3Config.java
│  │
│  ├─ controller
│  │   ├─ StorageUploadTestController.java   // multipart → S3 업로드 테스트
│  │   └─ StoragePresignController.java      // 영상 조회용 presign GET (테스트)
│  │
│  ├─ dto
│  │   ├─ S3UploadResponse.java
│  │   ├─ PresignDownloadRequest.java
│  │   └─ PresignDownloadResponse.java
│  │
│  └─ service
│      ├─ S3UploadService.java               // MultipartFile → S3 PutObject
│      ├─ PresignService.java                // Presigned GET URL 발급
│      └─ S3KeyFactory.java                  // interview/portfolio key 생성 규칙
│
├─ interview               ⭐ 앞으로 핵심 도메인
│  ├─ controller
│  │   └─ InterviewController.java           // 시작 / 답변 제출 / 다음 질문
│  │
│  ├─ dto
│  │   ├─ InterviewStartResponse.java
│  │   ├─ InterviewAnswerRequest.java
│  │   ├─ InterviewNextQuestionResponse.java
│  │   └─ InterviewVideoResponse.java
│  │
│  ├─ entity
│  │   ├─ Interview.java
│  │   ├─ InterviewLog.java
│  │   └─ InterviewAnalysisJob.java
│  │
│  ├─ repository
│  │   ├─ InterviewRepository.java
│  │   ├─ InterviewLogRepository.java
│  │   └─ InterviewAnalysisJobRepository.java
│  │
│  └─ service
│      ├─ InterviewService.java              // 흐름 오케스트레이션
│      ├─ InterviewAnswerService.java         // 업로드 + 로그 저장
│      └─ InterviewQueryService.java          // 조회 전용 (영상 조회 등)
│
├─ ai                     ⭐ 서버 간 통신
│  ├─ controller
│  │   └─ AiCallbackController.java          // AI 분석 결과 콜백
│  │
│  ├─ dto
│  │   ├─ AiAnalysisRequest.java
│  │   └─ AiAnalysisResultRequest.java
│  │
│  └─ service
│      └─ AiClientService.java               // AI 서버 호출(WebClient)
│
├─ global
│  ├─ config
│  │   └─ JpaAuditingConfig.java
│  │
│  ├─ entity
│  │   └─ BaseTimeEntity.java
│  │
│  ├─ exception
│  │   ├─ GlobalExceptionHandler.java
│  │   ├─ CustomException.java
│  │   └─ ErrorCode.java
│  │
│  └─ response
│      └─ GlobalApiResponse.java
│
└─ ex
    └─ TestController.java   // 임시 테스트용

```
