// ★ createSelector를 추가로 임포트합니다.
import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit';

// 게시글 타입 정의
export interface StudyPost {
  id: number;
  title: string;
  category: string;
  author: string;
  date: string;
  views: number;
  likes: number; // 추가
  isLiked?: boolean; // 추가
  comments: number;
  content: string; 
}

// 스터디 상태 정의
interface StudyState {
  currentCategory: string;
  posts: StudyPost[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

// 더미 데이터
const initialPosts: StudyPost[] = [
  {
    id: 1,
    category: 'FE',
    title: 'HTML의 구조와 핵심 원칙',
    author: 'DADAP Tech Team',
    date: '2026.01.15',
    views: 45,
    likes: 12,
    comments: 12,
    content: `### 1. HTML (HyperText Markup Language) 이란?\n\nHTML은 웹 페이지의 구조를 정의하는 표준 마크업 언어입니다. 'HyperText'는 다른 텍스트로 이동할 수 있는 링크를 의미하며, 'Markup Language'는 태그 등을 이용하여 문서의 구조를 명시하는 언어임을 의미합니다. HTML은 웹 브라우저가 콘텐츠를 어떻게 표시해야 하는지 알려주는 역할을 합니다.\n\n### 2. 기본 구조 (Boilerplate)\n\n모든 HTML 문서는 기본적인 상용구 구조를 따릅니다.\n\nheader, nav, main, article, footer 등의 태그를 사용하면 코드의 가독성이 향상되고, 검색 엔진 최적화(SEO) 및 웹 접근성에 유리합니다.`,
  },
  {
    id: 2,
    category: 'FE',
    title: 'CSS 핵심 원리: 선택자, 계단식, 박스 모델',
    author: 'DADAP Tech Team',
    date: '2026.01.14',
    views: 52,
    likes: 8,
    comments: 18,
    content: `### 1. 선택자 (Selectors)\n\n선택자는 스타일을 적용할 HTML 요소를 지정하는 패턴입니다. ID, 클래스, 속성, 유형 선택자 등 다양하며, 이를 조합하여 정밀하게 요소를 선택할 수 있습니다.\n\n### 2. 계단식 상속 (Cascading)\n\nCSS는 'Cascading Style Sheets'의 약자로, 스타일 규칙이 계단식으로 적용됩니다. 우선순위는 다음과 같습니다: **중요도(\`!important\`) > 인라인 스타일 > ID > 클래스 > 태그**. 동일한 우선순위에서는 나중에 선언된 스타일이 적용됩니다.\n\n### 3. 박스 모델 (Box Model)\n\n모든 HTML 요소는 사각형 박스로 표현됩니다. 박스 모델은 콘텐츠(Content), 안쪽 여백(Padding), 테두리(Border), 바깥 여백(Margin)으로 구성되며, 요소의 크기와 다른 요소와의 간격을 결정하는 핵심 개념입니다.`,
  },
  {
    id: 3,
    category: 'FE',
    title: 'JavaScript의 비동기 처리와 이벤트 루프',
    author: 'DADAP Tech Team',
    date: '2026.01.13',
    views: 78,
    likes: 24,
    comments: 25,
    content: `### 1. 비동기 처리 (Asynchronous Processing)\n\nJavaScript는 싱글 스레드 기반 언어이지만, 비동기 처리를 통해 오래 걸리는 작업(예: API 요청)을 기다리지 않고 다음 코드를 실행할 수 있습니다. 이는 콜백 함수, Promise, async/await 문법을 통해 구현됩니다.\n\n### 2. 이벤트 루프 (Event Loop)\n\n이벤트 루프는 JavaScript의 동시성을 지원하는 핵심 메커니즘입니다. Call Stack, Web API, Callback Queue, Event Loop로 구성되며, Call Stack이 비었을 때 Callback Queue에 있는 작업을 Call Stack으로 옮겨 실행하는 역할을 합니다.\n\n\`\`\`javascript\nconsole.log('Start');\nsetTimeout(() => { console.log('Timeout!'); }, 0);\nPromise.resolve().then(() => { console.log('Promise!'); });\nconsole.log('End');\n// 출력 순서: Start -> End -> Promise! -> Timeout!\n\`\`\``,
  },
  {
    id: 4,
    category: 'DB',
    title: 'SQL JOIN의 종류와 활용법',
    author: 'DADAP Tech Team',
    date: '2026.01.12',
    views: 61,
    likes: 15,
    comments: 22,
    content: `### 1. JOIN 이란?\n\nJOIN은 관계형 데이터베이스에서 두 개 이상의 테이블을 공통된 키(Key)를 기준으로 연결하여 하나의 결과 집합으로 만드는 연산입니다.\n\n### 2. 주요 JOIN 종류\n\n* **INNER JOIN:** 두 테이블에 공통으로 존재하는 데이터만 결합합니다.\n* **LEFT (OUTER) JOIN:** 왼쪽 테이블의 모든 데이터를 포함하고, 오른쪽 테이블은 일치하는 데이터만 결합합니다. 일치하지 않으면 NULL로 표시됩니다.\n* **RIGHT (OUTER) JOIN:** 오른쪽 테이블의 모든 데이터를 포함하고, 왼쪽 테이블은 일치하는 데이터만 결합합니다.\n* **FULL (OUTER) JOIN:** 양쪽 테이블의 모든 데이터를 포함하며, 일치하지 않는 부분은 NULL로 표시됩니다.`,
  },
  {
    id: 5,
    category: 'CS',
    title: '프로세스와 스레드의 개념 및 차이점',
    author: 'DADAP Tech Team',
    date: '2026.01.11',
    views: 85,
    likes: 31,
    comments: 31,
    content: `### 1. 프로세스 (Process)\n\n프로세스는 운영체제에서 실행 중인 프로그램의 인스턴스입니다. 각 프로세스는 독립적인 메모리 공간(코드, 데이터, 힙, 스택)을 할당받습니다. 프로세스 간에는 기본적으로 자원을 공유하지 않으며, 통신하려면 IPC(Inter-Process Communication)를 사용해야 합니다.\n\n### 2. 스레드 (Thread)\n\n스레드는 프로세스 내에서 실행되는 흐름의 단위입니다. 한 프로세스는 여러 개의 스레드를 가질 수 있으며, 이 스레드들은 프로세스의 자원(코드, 데이터, 힙)을 공유합니다. 스택 영역만 각 스레드마다 독립적으로 할당됩니다.\n\n### 3. 핵심 차이점\n\n* **자원 공유:** 프로세스는 독립적, 스레드는 프로세스 자원 공유.\n* **메모리:** 프로세스는 독립적인 메모리, 스레드는 스택을 제외한 메모리 공유.\n* **안정성:** 한 스레드의 오류는 전체 프로세스에 영향을 주지만, 프로세스는 독립적이므로 다른 프로세스에 영향을 주지 않습니다.`,
  },
  {
    id: 6,
    category: 'NETWORK',
    title: 'TCP/IP 4계층 모델 심층 분석',
    author: 'DADAP Tech Team',
    date: '2026.01.10',
    views: 72,
    likes: 19,
    comments: 28,
    content: `### TCP/IP 4계층 모델\n\nTCP/IP 모델은 현재 인터넷에서 컴퓨터들이 서로 정보를 주고받는 데 사용되는 프로토콜의 집합을 계층적으로 설명하는 모델입니다.\n\n1.  **4계층 - 애플리케이션 계층 (Application Layer):** 사용자와 가장 가까운 계층으로, 데이터 교환을 위한 프로토콜을 정의합니다. (HTTP, FTP, SMTP 등)\n2.  **3계층 - 전송 계층 (Transport Layer):** 종단 간(end-to-end) 신뢰성 있는 데이터 전송을 담당합니다. (TCP, UDP)\n3.  **2계층 - 인터넷 계층 (Internet Layer):** 데이터 패킷의 경로를 설정(라우팅)하고 목적지까지 전달합니다. (IP)\n4.  **1계층 - 네트워크 인터페이스 계층 (Network Interface Layer):** 물리적인 네트워크(이더넷 등)를 통해 데이터를 전송하는 역할을 합니다.`,
  },
  {
    id: 7,
    category: 'BE',
    title: 'Node.js와 Express.js를 이용한 라우팅',
    author: 'DADAP Tech Team',
    date: '2026.01.09',
    views: 91,
    likes: 42,
    comments: 35,
    content: `### 1. Express.js란?\n\nExpress.js는 Node.js를 위한 경량 웹 애플리케이션 프레임워크로, 서버 개발을 위한 다양한 기능과 미들웨어를 제공하여 개발을 용이하게 합니다.\n\n### 2. 라우팅 (Routing)\n\n라우팅은 클라이언트의 요청 URL에 따라 어떤 로직을 실행할지 결정하는 프로세스입니다.\n\n\`\`\`javascript\nconst express = require('express');\nconst app = express();\n\n// GET 요청 처리\napp.get('/users/:id', (req, res) => {\n  const userId = req.params.id;\n  res.send(\`User ID: \${userId}\`);\n});\n\napp.listen(3000, () => {\n  console.log('Server is running on port 3000');\n});\n\`\`\`\n\n위 예제에서 app.get()과 app.post()는 각각 HTTP GET과 POST 요청을 처리하는 라우팅 메소드입니다.`,
  },
];

const initialState: StudyState = {
  currentCategory: 'ALL',
  posts: initialPosts, 
  status: 'idle',
};

const studySlice = createSlice({
  name: 'study',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<string>) => {
      state.currentCategory = action.payload;
    },
    setPosts: (state, action: PayloadAction<StudyPost[]>) => {
      state.posts = action.payload;
    },
    toggleLike: (state, action: PayloadAction<number>) => {
      const post = state.posts.find(p => p.id === action.payload);
      if (post) {
        if (post.isLiked) {
          post.likes -= 1;
          post.isLiked = false;
        } else {
          post.likes += 1;
          post.isLiked = true;
        }
      }
    },
  },
});

export const { setCategory, setPosts, toggleLike } = studySlice.actions;

// 기본 Selectors
export const selectCurrentCategory = (state: any) => state.study.currentCategory;
export const selectAllPosts = (state: any) => state.study.posts;

// ★ [핵심 수정] Memoized Selector (createSelector 사용)
// 입력(category, posts)이 바뀌지 않으면 필터링을 다시 수행하지 않고 이전 결과를 반환합니다.
export const selectFilteredPosts = createSelector(
  [selectCurrentCategory, selectAllPosts],
  (category, posts) => {
    if (category === 'ALL') return posts;
    return posts.filter((post: StudyPost) => post.category === category);
  }
);

export default studySlice.reducer;