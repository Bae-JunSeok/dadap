# 날짜: 2026-01-29

### 1. 카테고리/정렬/매핑/백엔드 동기화 개선
- **대상 파일**: `src/pages/Study/StudyList.tsx`, `src/components/Content/FrostedCard.tsx`, `src/pages/Study/CategoryBar.tsx`, `src/pages/Study/StudyDetail.tsx`
- **변경 사항**:
    - **카테고리 매핑 및 정렬**: 백엔드에서 내려주는 categoryId와 카테고리명이 완전히 일치하도록 매핑 로직을 전면 수정함. (OS-1, NETWORK-2, DSA-3, DB-4, FE-5, BE-6)
    - **API 요청 및 카드 매핑**: FrostedCard, StudyList 등에서 API 요청 시 categoryId를 위 순서에 맞게 요청하고, 받아온 데이터도 해당 순서대로 정렬 및 매핑되도록 개선.
    - **카테고리별 데이터 일치**: questionId, categoryId, 카테고리명이 모두 정확히 매칭되어, 리스트/카드/상세 등 모든 뷰에서 일관성 있게 출력됨.
    - **ALL 탭/추론**: ALL 탭에서 categoryId가 없는 경우에만 inferCategory로 추론, 그 외에는 반드시 categoryIdToName을 사용해 카테고리명을 지정.
    - **정렬 우선순위**: StudyList 등에서 카테고리 우선순위(OS→NETWORK→DSA→DB→FE→BE)로 정렬, 같은 카테고리 내에서는 questionId 오름차순 정렬.
    - **상세/카드/리스트 동기화**: StudyDetail, FrostedCard 등 모든 컴포넌트에서 카테고리 표기, 아이콘, URL 이동 등도 백엔드 기준에 맞춰 동기화.
    - **테스트/버그 수정**: 카테고리 꼬임, 잘못된 매핑, 순서 오류 등 기존 문제점 전부 해결.

---
# CHJG 개발 로그

## 날짜: 2026-01-28

### 1. 학습 페이지 페이지네이션 개선
- **대상 파일**: `src/pages/Study/StudyList.tsx`
- **변경 사항**:
    - 페이지 번호가 고정된 1-10 범위가 아닌 동적으로 표시되도록 슬라이딩 윈도우 페이지네이션 로직을 구현했습니다 (예: 11-20).
    - `ChevronsLeft`, `ChevronsRight` 아이콘을 사용하여 **맨 처음으로**(`<<`) 및 **맨 끝으로**(`>>`) 이동 버튼을 추가했습니다.
    - 이전/다음 버튼의 비활성화 로직을 개선했습니다.

### 2. 카테고리 네비게이션 리팩토링 (URL 동기화)
- **대상 파일**: `src/pages/Study/CategoryBar.tsx`, `src/pages/Study/StudyList.tsx`
- **변경 사항**:
    - 카테고리 선택 방식을 단순 Redux 상태 관리에서 **URL 경로 파라미터**(`/study/category/:category`) 방식으로 변경했습니다.
    - 이제 사용자가 특정 카테고리 페이지를 북마크하거나 새로고침해도 상태가 유지됩니다.
    - URL의 카테고리 약어 처리 로직을 구현했습니다 (예: `dsa` -> `DATA STR`, `nw` -> `NETWORK`).
    - `/study`로 진입 시 `/study/category/all`로 리다이렉트되도록 설정하여 전체 목록이 기본으로 표시되게 했습니다.

### 3. 'ALL' 탭 카테고리 표시 (백엔드 제약 사항 우회)
- **대상 파일**: `src/pages/Study/StudyList.tsx`
- **문제점**: 백엔드 API(`getQuestions`)가 `categoryId`나 카테고리 이름을 반환하지 않아, 'ALL' 탭의 모든 항목이 기본값인 'CS'로 표시되는 문제가 있었습니다.
- **해결 방안**:
    - 프론트엔드 내부에 `inferCategory` 함수를 구현했습니다.
    - 이 함수는 질문 제목의 키워드('SQL', 'TCP', 'OS' 등)를 분석하여 리스트 뷰에서 올바른 카테고리 라벨(DB, NETWORK, CS 등)을 추론해 표시합니다.

### 4. 학습 상세 페이지 기능 강화
- **대상 파일**: `src/pages/Study/StudyDetail.tsx`
- **변경 사항**:
    - **스마트 뒤로 가기**: "목록으로 돌아가기" 버튼이 이제 사용자가 이전에 보고 있던 카테고리 컨텍스트를 유지합니다 (무조건 'ALL'로 가지 않고 `/study/category/db` 등으로 복귀).
    - **모범 답안 표시**: 데이터가 존재할 경우 하단에 `modelAnswer`를 렌더링하는 섹션(마크다운 지원)을 추가했습니다.
    - **카테고리 유지**: 새로고침 후에도 올바른 카테고리와 아이콘이 표시되도록 로직을 수정했습니다.
    - **UI 정리**: 푸터와 헤더 메타데이터에서 "댓글"(MessageCircle) 아이콘 및 카운트를 제거했습니다.

### 5. 일반 UI/UX 수정
- **대상 파일**: `src/pages/Study/PostItem.tsx`, `src/pages/Study/studyMock.ts`
- **변경 사항**:
    - **작성자 이름**: 목(Mock) 데이터 및 리스트/상세 뷰 전체에서 작성자 이름을 **'DADAP_Archive'**로 통일했습니다.
    - **댓글 제거**: 게시글 목록 아이템에서 댓글 카운트 표시를 제거했습니다.

### 6. 프론트엔드 조회수 시뮬레이션
- **대상 파일**: `src/pages/Study/viewUtils.ts` (신규), `src/pages/Study/StudyList.tsx`, `src/pages/Study/StudyDetail.tsx`
- **기능**:
    - 백엔드 지원 없이 조회수 증가를 구현하기 위해 로컬 스토리지(LocalStorage) 기반 시스템을 구현했습니다.
    - `viewUtils.ts`: 게시글 ID를 기반으로 결정적인(Deterministic) 랜덤 초기 조회수를 생성하고 증가 로직을 처리합니다.
    - 상세 페이지 진입 시 실시간으로 조회수를 업데이트하고, 이를 리스트 뷰에도 반영합니다.
