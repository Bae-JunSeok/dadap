# 프로젝트 개발 로그 (API 인프라 및 인증)

**작업 일시:** 2026-01-26
**작업 내용:** API 통신 인프라 구축 및 인증 서비스 구현

---

## 1. 개요
백엔드 API 연동을 위한 기본적인 통신 구조를 설계하고, 인증(Auth) 관련 기능을 우선적으로 구현했습니다. 팀원들은 이 구조를 바탕으로 각자의 도메인 API를 연동하면 됩니다.

## 2. 주요 작업 사항

### 2.1 인프라 설정
- **Axios 설치:** 비동기 HTTP 통신을 위해 `axios` 라이브러리를 설치했습니다.
- **환경 변수:** `.env` 파일을 통해 `VITE_API_BASE_URL`을 관리합니다.
- **Axios 인스턴스 (`src/api/axiosInstance.ts`):**
  - 모든 요청에 `Authorization: Bearer <token>` 헤더를 자동 주입하는 인터셉터 설정.
  - 응답 데이터를 `response.data`까지 파싱하여 전달하도록 가공.
  - `withCredentials: true` 설정으로 쿠키 기반 세션/리프레시 토큰 대응.

### 2.2 타입 정의 (TypeScript)
- **공통 규격 (`src/types/api/common.ts`):** 백엔드 공통 응답 포맷인 `GlobalApiResponse<T>` 정의.
- **인증 타입 (`src/types/api/auth.ts`):** 로그인/회원가입에 필요한 요청 및 응답 인터페이스 정의.
- **주의사항:** TypeScript 설정에 따라 타입 임포트 시 `import type` 키워드를 반드시 사용해야 합니다.

### 2.3 서비스 레이어 (`src/api/services/authService.ts`)
- 백엔드 명세서상의 모든 인증 API를 함수화하여 구현 완료.
  - 회원가입, 로그인, 로그아웃, 토큰 재발급, 비밀번호 초기화, 소셜 로그인(Github/Google).

## 3. 폴더 구조
```text
src/
  api/
    axiosInstance.ts      # 공통 Axios 설정
    services/
      authService.ts      # 인증 관련 API 호출 함수
  types/
    api/
      common.ts           # API 공통 응답 타입
      auth.ts             # 인증 관련 데이터 타입
      interview.ts        # 인터뷰 관련 데이터 타입 (파일 생성됨)
```

## 4. 팀원 참고 사항 (Next Steps)
- **팀원 A (인증/인프라):** `authSlice.ts`에서 위 `authService`를 사용하여 비동기 액션(createAsyncThunk)을 구현하고 전역 로그인 상태를 완성해 주세요.
- **팀원 B (마이페이지):** 유저 정보가 필요할 때 `authSlice`나 `userSlice`에 담길 `LoginResponse` 규격을 참고하세요.
- **팀원 C (인터뷰/스터디):** `interviewService.ts`를 생성하여 면접 관련 API를 위와 동일한 방식으로 연동해 주세요.

---

## 5. 팀원 B 작업 현황 (MyPage 담당) - 2026-01-26

### 5.1 현황 및 진단
- **백엔드 명세 미비:** 마이페이지 관련 API 엔드포인트가 아직 명세서에 부재함.
- **전략:** 실제 API가 나올 때까지 **가상의 타입과 Mock 서비스**를 구축하여 UI 작업을 우선 진행함. API 확정 시 `mypageService.ts`만 수정하면 되도록 인터페이스를 설계함.

### 5.2 작업 내역
- [x] **가상 타입 정의:** `src/types/api/mypage.ts` (프로필, 로그, 통계 데이터 구조)
- [x] **Mock 서비스 구축:** `src/api/services/mypageService.ts` (API 호출 흉내 및 지연 응답 구현)
- [x] **전역 상태 관리:** `src/redux/slices/mypageSlice.ts` 구축 및 `store.ts` 등록
- [x] **UI 리팩토링:** `MyPage.tsx` 컴포넌트 분리 및 데이터 흐름 연결

### 5.3 향후 계획
- 백엔드 명세 확정 즉시 실제 엔드포인트로 교체 및 테스트 진행.

---
**기타 문의사항은 담당자(팀원 B)에게 전달 바랍니다.**
