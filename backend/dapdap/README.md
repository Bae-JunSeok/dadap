## 1. 서비스 개요

**DapDap**은 실제 면접과 최대한 유사한 환경을 제공하는 **AI 기반 면접 코칭 서비스**이다.

사용자는 CS 면접 또는 포트폴리오 면접을 선택하여 면접을 시작할 수 있으며, 질문에 대한 답변을 **영상·음성으로 녹화**한다. AI는 이 답변을 분석하여 **질문별 피드백**과 **면접 전체에 대한 총괄 피드백**을 제공한다.

본 서비스의 핵심 목적은 단순한 정답 여부 판단이 아니라, 실제 면접관 관점에서 다음 요소를 종합적으로 평가하는 것이다.

- 질문 이해도 및 답변 충실도
- 논리 전개 방식
- 말하기 습관
- 표정, 억양, 시선 처리 등 비언어적 요소

---

## 2. 면접 시작 전 사용자 설정

사용자는 면접 시작 시 다음 항목을 설정한다.

### 2.1 면접 유형

- CS 면접
- 포트폴리오 면접

### 2.2 CS 면접 카테고리 (CS 선택 시)

- OS
- DB
- Network
- Backend 등

### 2.3 면접 모드

- **연습 모드**: 사용자가 직접 녹화 시작/종료
- **실전 모드**: 자동 녹화 방식

### 2.4 문제 개수 설정

- 전체 면접에서 진행할 질문 개수
- **꼬리질문도 문제 개수에 포함**

예시:

- 문제 개수 = 3
- 질문 1 → 꼬리질문 2 → 질문 3
- 총 3 Turn 진행 후 면접 종료

---

## 3. 면접 진행 기본 구조

면접은 **질문 단위(Turn)**로 진행된다.

> 질문 1개 + 사용자 답변 1개 + AI 피드백 1개 = 1 Turn
>
- 꼬리질문도 동일한 Turn 개념으로 취급된다.
- Turn 수가 사용자가 설정한 문제 개수에 도달하면 면접은 종료된다.

---

## 4. 질문 제공 방식

- Spring 서버는 DB에 저장된 질문 풀(Question Bank)에서 질문을 선택한다.
- 선택 기준
    - 면접 유형 (CS / 포트폴리오)
    - 카테고리 (CS 면접일 경우)
- 질문은 **랜덤으로 선택**되며, 동일 면접 내에서는 중복되지 않는다.

---

## 5. 사용자 답변 수집 방식

### 5.1 연습 모드

1. 질문 화면 표시
2. 사용자가 **답변 시작** 버튼 클릭
3. 녹화 및 녹음 시작
4. 사용자가 **답변 종료** 버튼 클릭
5. 녹화 및 녹음 종료

### 5.2 실전 모드

1. 질문 화면 표시
2. 5초 카운트다운
3. 자동 녹화 및 녹음 시작
4. 조건 충족 또는 사용자 동작으로 녹화 종료

---

## 6. 미디어 업로드 및 AI 분석 요청

1. 답변 종료 후 Spring 서버는 다음을 수행한다.
    - 사용자 영상/음성 파일 수신
    - AWS S3에 파일 업로드
2. 업로드 완료 후 Spring 서버는 AI 서버에 다음 정보를 전달한다.
    - 답변 음성/영상의 S3 Key
    - 현재 질문 텍스트

---

## 7. AI 서버의 역할

AI 서버는 전달받은 정보를 기반으로 아래 작업을 수행한다.

### 7.1 음성 인식 (STT)

- 음성 파일을 분석하여 사용자 답변을 텍스트로 변환

### 7.2 답변 충분성 판단

- 질문의 핵심을 충실히 다루었는지 판단
- 주요 개념 누락 여부 및 답변 완성도 평가

### 7.3 꼬리질문 생성

- 답변이 충분하지 않을 경우 꼬리질문 생성
- 충분할 경우 다음 질문으로 이동

### 7.4 질문별 피드백 생성

- 질문에 대한 답변 품질 평가
- 잘한 점, 부족한 점, 개선 방향 제시

---

## 8. AI 서버 → Spring 서버 응답 규격

AI 서버는 다음 데이터를 Spring 서버에 반환한다.

- **isFollowUp** (boolean)
    - true: 꼬리질문
    - false: 다음 질문
- **nextQuestionText** (string)
    - 꼬리질문 또는 다음 질문 텍스트
- **answerText** (string)
    - STT로 변환된 사용자 답변 텍스트
- **questionText** (string)
    - 평가 대상 질문
- **feedbackText** (string)
    - 질문별 AI 피드백

---

## 9. Spring 서버의 처리 역할

Spring 서버는 AI 서버 응답을 받아 다음을 수행한다.

1. DB 저장
    - 질문 텍스트
    - 사용자 답변 텍스트
    - 답변 영상/음성 S3 Key
    - 질문별 피드백
    - 꼬리질문 여부
2. 클라이언트 응답
    - 다음 질문 또는 꼬리질문 반환
3. 면접 종료 판단
    - Turn 수가 설정된 문제 개수에 도달하면 면접 종료 처리

---

## 10. 면접 종료 후 피드백 제공

### 10.1 질문별 피드백 화면

면접 종료 후 사용자는 각 질문에 대해 다음 정보를 즉시 조회할 수 있다.

- 질문
- 사용자 답변 텍스트
- 답변 영상
- 질문별 AI 피드백

※ 질문별 피드백은 면접 진행 중 이미 생성되므로 별도 대기 없이 제공된다.

---

### 10.2 총괄 피드백 화면

총괄 피드백은 개별 질문이 아닌 **면접 전체를 기준으로 한 평가**이다.

AI는 전체 녹화/녹음 데이터를 기반으로 다음 항목을 종합 분석한다.

- 면접 점수
- 말하기 습관
- 표정
- 억양
- 시선 처리
- 전반적인 면접 태도 및 개선 방향

총괄 피드백은 **면접 세션 단위로 1회 생성**된다.

---

## 11. 서비스 설계 핵심 원칙

- 본 서비스는 단순한 Q&A 시스템이 아닌 **실전 면접 시뮬레이션**이다.
- 꼬리질문은 예외가 아니라 **핵심 기능**이다.
- 질문별 피드백과 총괄 피드백은 명확히 분리된 개념이다.
- AI는 정답 채점자가 아닌 **면접관 관점의 평가자 역할**을 수행해야 한다.

---

## 12. 백엔드 프로젝트 구조 요약 (AI 공유용)

### 12.1 디렉터리 개요

- `src/main/java/com/example/dapdap`
  - `auth`: 인증/인가, OAuth, JWT, 메일 인증
  - `interview`: 면접 세션 및 질문 진행 로직
  - `question`: 면접/학습 공용 질문 도메인
  - `learning`: 학습용 질문 조회 로직 (공용 질문 도메인 사용)
  - `storage`: S3 업로드/프리사인/키 생성
  - `users`: 사용자 도메인
  - `global`: 공통 응답, 예외, 베이스 엔티티
  - `ex`: 테스트용 컨트롤러/DTO

### 12.2 패키지별 주요 파일과 역할

#### auth

- `auth/controller/AuthController.java`
  - 기능: 로그인/회원가입/비밀번호 재설정/소셜 로그인 진입점
- `auth/service/AuthService.java`
  - 메소드: 로그인/회원가입/토큰 발급 흐름
- `auth/service/GoogleOauthService.java`, `auth/service/GithubOauthService.java`
  - 메소드: OAuth 코드 교환, 프로필 조회
- `auth/jwt/JwtUtil.java`, `auth/jwt/JwtFilter.java`, `auth/jwt/JwtProperties.java`
  - 기능: JWT 생성/검증, 인증 필터
- `auth/config/SecurityConfig.java`, `auth/config/MailConfig.java`
  - 기능: Spring Security, 메일 설정
- `auth/util/MailService.java`, `auth/util/EmailAuthStorage.java`
  - 기능: 인증 메일 발송, 인증 코드 저장
- `auth/repository/RefreshTokenRepository.java`
  - 기능: 리프레시 토큰 저장/조회
- `auth/entity/RefreshToken.java`
  - 기능: 리프레시 토큰 엔티티
- `auth/domain/CustomUserDetails.java`, `auth/domain/Role.java`, `auth/domain/UserStatus.java`
  - 기능: 사용자 보안 도메인 모델

#### interview

- `interview/controller/InterviewController.java`
  - API: 면접 생성, 다음 질문 요청
- `interview/service/InterviewService.java`
  - 메소드: `createInterview`, `nextQuestion`
  - 기능: 면접 생성, 랜덤 질문 선택, 턴 생성/카운트 증가, 종료 판단
- `interview/entity/Interview.java`
  - 기능: 면접 세션 상태/카운트 관리 (`startIfNeeded`, `increaseAskedCount`, `isFinishedByCount`, `finish`)
- `interview/entity/InterviewTurn.java`
  - 기능: 질문/답변/피드백/미디어 키 저장
- `interview/repository/InterviewRepository.java`
  - 기능: 면접 조회
- `interview/repository/InterviewTurnRepository.java`
  - 기능: 질문 중복 방지용 사용 질문 ID 조회
- `interview/repository/ReportRepository.java`
  - 기능: 총괄 리포트 저장/조회 (확장 예정)
- `interview/dto/request/InterviewCreateRequest.java`
  - 요청: 면접 생성 입력
- `interview/dto/response/InterviewCreateResponse.java`, `interview/dto/response/NextQuestionResponse.java`
  - 응답: 면접 생성 결과, 다음 질문 정보
- `interview/entity/*`
  - `InterviewStatus`, `InterviewType`, `RunMode`, `AnalysisStatus`

#### question (공용 질문 도메인)

- `question/entity/Question.java`
  - 기능: 질문 본문/난이도/꼬리질문(부모) 관계
- `question/entity/Category.java`
  - 기능: 질문 카테고리
- `question/repository/QuestionRepository.java`
  - 메소드: `findRandomMainByCategory`, `findRandomMainByCategoryExclude`, `findByCategory_Id`
  - 기능: 랜덤 질문 선택, 카테고리별 페이징
- `question/repository/CategoryRepository.java`
  - 기능: 카테고리 조회

#### learning (학습용 질문 조회)

- `learning/controller/LearningController.java`
  - API: 질문 목록/상세 조회
- `learning/service/LearningService.java`
  - 메소드: `getQuestionByCategory`, `getQuestionDetail`
  - 기능: 공용 질문 도메인 기반 페이지 조회/상세 조회
- `learning/dto/PageResponse.java`
  - 기능: 페이지 결과 래퍼
- `learning/dto/QuestionListItemResponse.java`
  - 기능: 목록용 DTO
- `learning/dto/QuestionDetailResponse.java`
  - 기능: 상세용 DTO
- `learning/entity/QuestionKeyword.java`
  - 기능: 질문 키워드/가중치 (공용 Question 참조)

#### storage

- `storage/controller/StorageUploadTestController.java`
  - API: 테스트 업로드
- `storage/controller/StoragePresignController.java`
  - API: 업로드/다운로드 프리사인 발급
- `storage/service/S3UploadService.java`
  - 기능: S3 업로드
- `storage/service/PresignService.java`
  - 기능: 프리사인 URL 생성
- `storage/service/S3KeyFactory.java`
  - 기능: S3 키 규칙 생성
- `storage/config/S3Config.java`
  - 기능: S3 클라이언트 설정
- `storage/dto/*`
  - 기능: 프리사인 요청/응답 DTO

#### users

- `users/entity/User.java`
  - 기능: 사용자 엔티티
- `users/repository/UserRepository.java`
  - 기능: 사용자 조회
- `users/service/UserService.java`
  - 기능: 사용자 서비스 로직

#### global

- `global/response/GlobalApiResponse.java`
  - 기능: 공통 API 응답 포맷
- `global/exception/*`
  - 기능: 예외/에러코드/핸들러
- `global/entity/BaseTimeEntity.java`
  - 기능: 생성/수정 시간 공통 필드

#### ex

- `ex/TestController.java`, `ex/TestCreateUserRequest.java`
  - 기능: 테스트용 엔드포인트/요청 DTO
