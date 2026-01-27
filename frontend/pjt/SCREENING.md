# SCREENING.md - 팀원 A 작업 로그

## 1. 개요

이 문서는 팀원 A가 수행한 작업 내용을 상세히 기록하고, 팀원 B와 C가 이어받을 작업을 명확히 안내하기 위해 작성되었습니다.

## 2. 완료된 작업 (팀원 A)

### 2.1. 라우팅 구조 리팩토링 및 보호된 경로(Protected Routes) 구현

-   **작업 내용:**
    -   `pjt/src/App.tsx` 파일에 분산되어 있던 `/mypage` 관련 라우트 정의를 하나로 통합하여 코드의 중복을 제거하고 일관성을 확보했습니다.
    -   로그인한 사용자만 접근할 수 있는 페이지(마이페이지, 인터뷰 관련 페이지 등)를 보호하기 위해 `ProtectedRoute` 컴포넌트를 생성하고 적용했습니다.
-   **변경 이유:**
    -   기존 코드에서는 동일한 `/mypage` 경로가 두 번 정의되어 있어 레이아웃 충돌 및 유지보수의 어려움이 예상되었습니다.
    -   사용자 인증 상태에 따라 페이지 접근 권한을 제어하는 로직은 서비스의 필수적인 보안 요소입니다. `ProtectedRoute`를 통해 이를 중앙에서 관리할 수 있습니다.
-   **변경된 파일:**
    -   `pjt/src/App.tsx`: 라우팅 구조 변경 및 `ProtectedRoute` 적용
    -   `pjt/src/components/Common/ProtectedRoute.tsx`: `ProtectedRoute` 컴포넌트 신규 생성

### 2.2. Redux `authSlice` 활용

-   **작업 내용:**
    -   `ProtectedRoute` 컴포넌트는 Redux 스토어의 `authSlice` 상태(`isLoggedIn`)를 구독하여 현재 사용자 로그인 상태를 확인합니다.
    -   로그인하지 않은 사용자가 보호된 경로에 접근 시, `/login` 페이지로 리디렉션됩니다.
-   **코드 상세:**
    -   `ProtectedRoute.tsx`에서는 `useSelector` 훅을 사용하여 `state.auth.isLoggedIn` 값을 가져옵니다.
    -   `react-router-dom`의 `<Outlet />`과 `<Navigate />` 컴포넌트를 사용하여 조건부 렌더링을 구현했습니다.

## 3. 다음 단계 (To-Do for Team B & C)

팀원 A는 애플리케이션의 핵심 라우팅 및 인증 기반을 마련했습니다. 이제 팀원 B와 C는 각각 담당 기능 개발에 집중할 수 있습니다.

### 👤 **팀원 B (마이페이지 담당) 에게:**

-   **작업 목표:** 마이페이지 관련 기능 전체를 완성합니다.
-   **시작 지점:**
    -   `/mypage` 경로는 이미 `ProtectedRoute`로 보호되고 있으므로, 로그인된 사용자만 접근 가능합니다.
    -   `pjt/src/pages/MyPage/` 하위의 컴포넌트들(`AiInterviewLog`, `MyPortfolio` 등)이 작업 대상입니다.
-   **수행할 작업:**
    1.  **Redux 상태 관리:**
        -   필요하다면 마이페이지 각 섹션(`AI 면접 로그`, `포트폴리오`, `좋아요한 게시글` 등)의 데이터를 관리하기 위한 새로운 Redux 슬라이스(예: `myPageSlice`)를 설계하고 `pjt/src/redux/slices/`에 추가하세요.
        -   기존 `userSlice`와 연계하여 사용자 정보를 가져오는 로직을 구현해야 할 수 있습니다.
    2.  **API 연동:**
        -   각 페이지에 필요한 데이터를 백엔드 API로부터 가져오는 비동기 로직(thunk)을 Redux 슬라이스에 구현하세요.
        -   `pjt/src/api/axiosInstance.ts`를 활용하여 API 요청을 보냅니다.
    3.  **컴포넌트 개발:**
        -   API를 통해 가져온 데이터를 각 컴포넌트에 연결하여 UI를 완성합니다.
        -   `AccountSettings` 페이지에서 사용자 정보 수정 기능을 구현하고, API 요청 및 Redux 상태 업데이트 로직을 연동하세요.

### 👤 **팀원 C (핵심 기능 - 인터뷰/스터디 담당) 에게:**

-   **작업 목표:** '인터뷰 연습'과 'CS 스터디' 핵심 기능 플로우를 완성합니다.
-   **시작 지점:**
    -   `/interview` 관련 경로는 이미 `ProtectedRoute`로 보호되고 있습니다.
    -   `pjt/src/pages/Interview/`, `pjt/src/pages/Study/`, 그리고 면접 시작 전 모달(`pjt/src/components/starter-modals/`)이 주요 작업 대상입니다.
-   **수행할 작업:**
    1.  **Redux 상태 관리 리팩토링/확장:**
        -   기존 `interviewSessionSlice`와 `interviewUISlice`의 구조를 검토하고, 실제 면접 플로우(환경 설정 → 질문/답변 → 결과 저장)에 맞게 상태 로직을 리팩토링하거나 확장하세요.
        -   CS 스터디(`StudyList`, `StudyDetail`) 기능에 필요한 상태(예: 문제 목록, 선택된 카테고리 등)를 관리할 `studySlice`를 `pjt/src/redux/slices/`에 새로 생성하는 것을 권장합니다.
    2.  **API 연동:**
        -   면접 질문을 가져오거나, 면접 결과를 서버에 저장하는 API 연동 로직을 구현하세요.
        -   스터디 문제 목록을 가져오고, 상세 내용을 조회하는 API 연동 로직을 구현하세요.
    3.  **컴포넌트 로직 완성:**
        -   `starter-modals`에서 사용자가 선택한 옵션(예: 면접 유형, 문제 카테고리)을 Redux 상태에 저장하고, 해당 상태에 따라 면접/스터디 페이지로 올바르게 라우팅되도록 로직을 완성하세요.
        -   `RealMode`/`PracticeMode`에서 면접 진행 로직(예: 타이머, 다음 질문으로 넘어가기)을 Redux와 연동하여 구현합니다.

## 4. 트러블슈팅

### 4.1. `RootState` 타입 import 에러

-   **문제 발생:**
    -   `ProtectedRoute` 컴포넌트에서 Redux 스토어의 `RootState` 타입을 import 할 때, "The requested module '/src/redux/store.ts' does not provide an export named 'RootState'"라는 에러가 발생했습니다.
-   **진행 과정:**
    1.  처음에는 `pjt/src/redux/store.ts` 파일의 `export type RootState = ...` 구문이 타입스크립트 모듈 시스템에서 제대로 인식되지 않는 문제로 추측했습니다.
    2.  `export { RootState }` 와 같이 `export` 구문을 변경해보았으나 문제가 해결되지 않았습니다.
    3.  문제의 원인이 Vite와 같은 모던 빌드 툴에서 ES 모듈의 `type-only` import/export를 처리하는 방식과 관련이 있을 수 있다고 판단했습니다.
-   **해결 방안:**
    -   타입스크립트에서 타입을 가져올 때, 값(value)이 아닌 타입(type)임을 명시적으로 알려주는 것이 가장 안전하고 권장되는 방법입니다.
    -   `pjt/src/components/Common/ProtectedRoute.tsx` 파일의 import 구문을 다음과 같이 수정하여 문제를 해결했습니다.
        ```typescript
        // 기존
        import { RootState } from '../../redux/store';
        
        // 변경 후
        import type { RootState } from '../../redux/store';
        ```
-   **결론:**
    -   이슈는 타입스크립트의 타입(type)과 값(value)이 같은 구문으로 import/export 될 때 발생할 수 있는 혼동 때문이었습니다. `import type`을 사용하여 명확하게 타입을 가져오도록 지정함으로써 이 문제를 해결했습니다.

### 4.2. 개발 편의를 위한 인증 기능 임시 비활성화

-   **문제 발생:**
    -   팀원 B가 마이페이지 기능 개발을 시작하려 했으나, 현재 백엔드 서버가 없어 로그인 기능을 사용할 수 없었습니다.
    -   이로 인해 `ProtectedRoute`에 의해 마이페이지 접근이 차단되는 문제가 발생했습니다.
-   **해결 방안:**
    -   개발 기간 동안 일시적으로 모든 사용자가 로그인된 것으로 간주하도록 `authSlice`의 초기 상태를 수정했습니다.
    -   `pjt/src/redux/slices/authSlice.ts` 파일의 `initialState` 객체에서 `isLoggedIn` 값을 `false`에서 `true`로 변경했습니다.
        ```typescript
        // 기존
        const initialState: AuthState = {
          isLoggedIn: false,
          // ...
        };

        // 변경 후
        const initialState: AuthState = {
          isLoggedIn: true, // 임시로 true로 설정
          // ...
        };
        ```
-   **주의사항:**
    -   **이것은 개발을 위한 임시 조치입니다.** 백엔드 연동 및 실제 로그인 기능 구현이 완료되면, 반드시 이 값을 다시 `false`로 되돌려야 합니다. 이 작업은 팀원 A 또는 최종 통합 단계에서 진행할 예정입니다.

## 5. 협업 가이드

-   작업 시작 전, `main` 브랜치에서 최신 변경사항을 pull 받아주세요.
-   각자 `feature/mypage` (팀원 B), `feature/interview-study` (팀원 C) 와 같은 브랜치를 생성하여 작업해주세요.
-   공통으로 사용되는 컴포넌트나 Redux 상태에 변경이 필요할 경우, 서로 논의하여 충돌을 최소화해주세요.
-   작업 완료 후 Pull Request(PR)를 생성하고, 다른 팀원의 코드 리뷰를 거친 후 `main` 브랜치에 머지합니다.
