# Dapdap Backend

## Project Structure

```
com.example.dapdap
 ├─ auth
 │   ├─ domain
 │   │   └─ CustomUserDetails.java                 (이미 있음)
 │   ├─ jwt / filter / handler ...                 (이미 있거나 예정)
 │
 ├─ users
 │   ├─ entity
 │   │   └─ User.java                              (이미 있음)
 │   ├─ repository
 │   │   └─ UserRepository.java                    (필수)
 │   └─ service / controller / dto                 (필요 시)
 │
 ├─ global
 │   ├─ entity
 │   │   └─ BaseTimeEntity.java                    (이미 있음)
 │   ├─ exception
 │   │   ├─ GlobalExceptionHandler.java            (이미 있음)
 │   │   ├─ CustomException.java                   (있다고 가정)
 │   │   └─ ErrorCode.java                         (있다고 가정)
 │   ├─ response
 │   │   └─ GlobalApiResponse.java                 (이미 있음)
 │   └─ config
 │       └─ JpaAuditingConfig.java                 (추가 권장)
 │
 ├─ storage
 │   ├─ config
 │   │   └─ S3Config.java                          (이미 있음)
 │   ├─ controller
 │   │   ├─ StorageUploadTestController.java       (현재 test)
 │   │   └─ StoragePresignController.java          (현재 test)
 │   ├─ dto
 │   │   ├─ S3UploadResponse.java                  (이미 있음)
 │   │   ├─ PresignDownloadRequest/Response.java   (이미 있음)
 │   │   └─ PresignUploadRequest/Response.java     (현재 DTO만 있음)
 │   └─ service
 │       ├─ S3UploadService.java                   (이미 있음)
 │       ├─ PresignService.java                    (이미 있음)
 │       └─ S3KeyFactory.java                      (이미 있음)
 │
 ├─ interviews                                      ★ 다음 단계 핵심 도메인
 │   ├─ entity
 │   │   ├─ Interview.java                          (필수)
 │   │   ├─ InterviewTurn.java                      (필수)
 │   │   └─ Report.java                             (필수)
 │   ├─ repository
 │   │   ├─ InterviewRepository.java                (필수)
 │   │   ├─ InterviewTurnRepository.java            (필수)
 │   │   └─ ReportRepository.java                   (필수)
 │   ├─ dto
 │   │   ├─ request
 │   │   │   ├─ InterviewCreateRequest.java         (필수)
 │   │   │   ├─ NextQuestionRequest.java            (선택: 필요 시)
 │   │   │   └─ TurnUploadCompleteRequest.java      (선택)
 │   │   └─ response
 │   │       ├─ InterviewCreateResponse.java        (필수)
 │   │       ├─ NextQuestionResponse.java           (필수)
 │   │       └─ TurnListResponse.java               (조회용)
 │   ├─ service
 │   │   ├─ InterviewService.java                   (필수)
 │   │   ├─ InterviewTurnService.java               (필수)
 │   │   └─ InterviewQueryService.java              (선택: 조회 분리)
 │   └─ controller
 │       ├─ InterviewController.java                (필수)
 │       └─ InterviewTurnController.java            (필수)
 │
 ├─ questions                                       ★ 질문 은행 도메인(분리 권장)
 │   ├─ entity
 │   │   ├─ Category.java                           (필수)
 │   │   ├─ Question.java                           (필수)
 │   │   └─ QuestionKeyword.java                    (선택)
 │   ├─ repository
 │   │   ├─ CategoryRepository.java                 (필수)
 │   │   └─ QuestionRepository.java                 (필수)
 │   └─ service
 │       └─ QuestionPicker.java                     (필수: 랜덤 선택 로직)
 │
 ├─ ai                                              ★ AI 서버 연동 도메인
 │   ├─ client
 │   │   └─ AiClient.java                           (필수: WebClient)
 │   ├─ dto
 │   │   ├─ AiAnalyzeRequest.java                   (필수)
 │   │   └─ AiAnalyzeResponse.java                  (필수)
 │   ├─ service
 │   │   └─ AiAnalyzeService.java                   (필수: 오케스트레이션)
 │   └─ config
 │       └─ AiClientConfig.java                     (필수: baseUrl, timeout)
 │
 └─ DapdapApplication.java

```
