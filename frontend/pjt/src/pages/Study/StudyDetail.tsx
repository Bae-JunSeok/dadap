import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, Bookmark, ArrowLeft, Code, Database, Server, Wind } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const icons: { [key: string]: React.ElementType } = {
  Code,
  Database,
  Server,
  Wind,
};

const studyData: { [key: string]: any } = {
  html: {
    title: 'HTML의 구조와 핵심 원칙', author: 'DADAP Tech Team', date: '2026.01.15', comments: 12, likes: 45, category: 'FE', icon: 'Code',
    content: `### 1. HTML (HyperText Markup Language) 이란?\n\nHTML은 웹 페이지의 구조를 정의하는 표준 마크업 언어입니다. 'HyperText'는 다른 텍스트로 이동할 수 있는 링크를 의미하며, 'Markup Language'는 태그 등을 이용하여 문서의 구조를 명시하는 언어임을 의미합니다. HTML은 웹 브라우저가 콘텐츠를 어떻게 표시해야 하는지 알려주는 역할을 합니다.\n\n### 2. 기본 구조 (Boilerplate)\n\n모든 HTML 문서는 기본적인 상용구 구조를 따릅니다.\n\n\
<0xC2><0xA0>header<0xC2><0xA0>,
<0xC2><0xA0>nav<0xC2><0xA0>,
<0xC2><0xA0>main<0xC2><0xA0>,
<0xC2><0xA0>article<0xC2><0xA0>,
<0xC2><0xA0>footer<0xC2><0xA0> 등의 태그를 사용하면 코드의 가독성이 향상되고, 검색 엔진 최적화(SEO) 및 웹 접근성에 유리합니다.`,
  },
  css: {
    title: 'CSS 핵심 원리: 선택자, 계단식, 박스 모델', author: 'DADAP Tech Team', date: '2026.01.14', comments: 18, likes: 52, category: 'FE', icon: 'Code',
    content: `### 1. 선택자 (Selectors)\n\n선택자는 스타일을 적용할 HTML 요소를 지정하는 패턴입니다. ID, 클래스, 속성, 유형 선택자 등 다양하며, 이를 조합하여 정밀하게 요소를 선택할 수 있습니다.\n\n### 2. 계단식 상속 (Cascading)\n\nCSS는 'Cascading Style Sheets'의 약자로, 스타일 규칙이 계단식으로 적용됩니다. 우선순위는 다음과 같습니다: **중요도(\`!important\`) > 인라인 스타일 > ID > 클래스 > 태그**. 동일한 우선순위에서는 나중에 선언된 스타일이 적용됩니다.\n\n### 3. 박스 모델 (Box Model)\n\n모든 HTML 요소는 사각형 박스로 표현됩니다. 박스 모델은 콘텐츠(Content), 안쪽 여백(Padding), 테두리(Border), 바깥 여백(Margin)으로 구성되며, 요소의 크기와 다른 요소와의 간격을 결정하는 핵심 개념입니다.`,
  },
  javascript: {
    title: 'JavaScript의 비동기 처리와 이벤트 루프', author: 'DADAP Tech Team', date: '2026.01.13', comments: 25, likes: 78, category: 'FE', icon: 'Code',
    content: `### 1. 비동기 처리 (Asynchronous Processing)\n\nJavaScript는 싱글 스레드 기반 언어이지만, 비동기 처리를 통해 오래 걸리는 작업(예: API 요청)을 기다리지 않고 다음 코드를 실행할 수 있습니다. 이는 콜백 함수, Promise, async/await 문법을 통해 구현됩니다.\n\n### 2. 이벤트 루프 (Event Loop)\n\n이벤트 루프는 JavaScript의 동시성을 지원하는 핵심 메커니즘입니다. Call Stack, Web API, Callback Queue, Event Loop로 구성되며, Call Stack이 비었을 때 Callback Queue에 있는 작업을 Call Stack으로 옮겨 실행하는 역할을 합니다. 이를 통해 비동기 작업이 논블로킹(non-blocking) 방식으로 처리될 수 있습니다.\n\n\
console.log('Start');
setTimeout(() => { console.log('Timeout!'); }, 0);
Promise.resolve().then(() => { console.log('Promise!'); });
console.log('End');

// 출력 순서: Start -> End -> Promise! -> Timeout!
\
\n\n`,
  },
  'sql-joins': {
    title: 'SQL JOIN의 종류와 활용법', author: 'DADAP Tech Team', date: '2026.01.12', comments: 22, likes: 61, category: 'DB', icon: 'Database',
    content: `### 1. JOIN 이란?\n\nJOIN은 관계형 데이터베이스에서 두 개 이상의 테이블을 공통된 키(Key)를 기준으로 연결하여 하나의 결과 집합으로 만드는 연산입니다.\n\n### 2. 주요 JOIN 종류\n\n*   **INNER JOIN:** 두 테이블에 공통으로 존재하는 데이터만 결합합니다.\n*   **LEFT (OUTER) JOIN:** 왼쪽 테이블의 모든 데이터를 포함하고, 오른쪽 테이블은 일치하는 데이터만 결합합니다. 일치하지 않으면 NULL로 표시됩니다.\n*   **RIGHT (OUTER) JOIN:** 오른쪽 테이블의 모든 데이터를 포함하고, 왼쪽 테이블은 일치하는 데이터만 결합합니다.\n*   **FULL (OUTER) JOIN:** 양쪽 테이블의 모든 데이터를 포함하며, 일치하지 않는 부분은 NULL로 표시됩니다.`,
  },
  'processes-threads': {
    title: '프로세스와 스레드의 개념 및 차이점', author: 'DADAP Tech Team', date: '2026.01.11', comments: 31, likes: 85, category: 'OS', icon: 'Server',
    content: `### 1. 프로세스 (Process)\n\n프로세스는 운영체제에서 실행 중인 프로그램의 인스턴스입니다. 각 프로세스는 독립적인 메모리 공간(코드, 데이터, 힙, 스택)을 할당받습니다. 프로세스 간에는 기본적으로 자원을 공유하지 않으며, 통신하려면 IPC(Inter-Process Communication)를 사용해야 합니다.\n\n### 2. 스레드 (Thread)\n\n스레드는 프로세스 내에서 실행되는 흐름의 단위입니다. 한 프로세스는 여러 개의 스레드를 가질 수 있으며, 이 스레드들은 프로세스의 자원(코드, 데이터, 힙)을 공유합니다. 스택 영역만 각 스레드마다 독립적으로 할당됩니다.\n\n### 3. 핵심 차이점\n\n*   **자원 공유:** 프로세스는 독립적, 스레드는 프로세스 자원 공유.\n*   **메모리:** 프로세스는 독립적인 메모리, 스레드는 스택을 제외한 메모리 공유.\n*   **안정성:** 한 스레드의 오류는 전체 프로세스에 영향을 주지만, 프로세스는 독립적이므로 다른 프로세스에 영향을 주지 않습니다.`,
  },
  'tcp-ip': {
    title: 'TCP/IP 4계층 모델 심층 분석', author: 'DADAP Tech Team', date: '2026.01.10', comments: 28, likes: 72, category: 'NW', icon: 'Wind',
    content: `### TCP/IP 4계층 모델\n\nTCP/IP 모델은 현재 인터넷에서 컴퓨터들이 서로 정보를 주고받는 데 사용되는 프로토콜의 집합을 계층적으로 설명하는 모델입니다.\n\n1.  **4계층 - 애플리케이션 계층 (Application Layer):** 사용자와 가장 가까운 계층으로, 데이터 교환을 위한 프로토콜을 정의합니다. (HTTP, FTP, SMTP 등)\n2.  **3계층 - 전송 계층 (Transport Layer):** 종단 간(end-to-end) 신뢰성 있는 데이터 전송을 담당합니다. (TCP, UDP)\n3.  **2계층 - 인터넷 계층 (Internet Layer):** 데이터 패킷의 경로를 설정(라우팅)하고 목적지까지 전달합니다. (IP)\n4.  **1계층 - 네트워크 인터페이스 계층 (Network Interface Layer):** 물리적인 네트워크(이더넷 등)를 통해 데이터를 전송하는 역할을 합니다.`,
  },
  'express-js': {
    title: 'Node.js와 Express.js를 이용한 라우팅', author: 'DADAP Tech Team', date: '2026.01.09', comments: 35, likes: 91, category: 'BE', icon: 'Server',
    content: `### 1. Express.js란?\n\nExpress.js는 Node.js를 위한 경량 웹 애플리케이션 프레임워크로, 서버 개발을 위한 다양한 기능과 미들웨어를 제공하여 개발을 용이하게 합니다.\n\n### 2. 라우팅 (Routing)\n\n라우팅은 클라이언트의 요청 URL에 따라 어떤 로직을 실행할지 결정하는 프로세스입니다.\n\n\
// 기본 라우팅 구조\nconst express = require('express');\nconst app = express();\n\n// GET 요청 처리\napp.get('/users/:id', (req, res) => {\n  const userId = req.params.id;\n  res.send(\`User ID: \
"]);\n});\n\n// POST 요청 처리\napp.post('/users', (req, res) => {\n  res.send('New user created!');\n});\n\napp.listen(3000, () => {\n  console.log('Server is running on port 3000');\n});\n\
\n\n위 예제에서 <0xC2><0xA0>app.get()<0xC2><0xA0>과 <0xC2><0xA0>app.post()<0xC2><0xA0>는 각각 HTTP GET과 POST 요청을 처리하는 라우팅 메소드입니다. <0xC2><0xA0>:id<0xC2><0xA0>와 같은 라우트 파라미터를 사용하여 동적인 URL을 처리할 수 있습니다.`,
  },
};

const StudyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const post = id ? studyData[id] : null;

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <p className="text-xl text-zinc-400">게시물을 찾을 수 없습니다.</p>
      </div>
    );
  }

  const IconComponent = icons[post.icon];

  const MarkdownComponents = {
    h3: ({...props}) => <h3 className="text-2xl font-bold text-white mt-12 mb-4 border-b border-zinc-800 pb-3" {...props} />,
    p: ({...props}) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
    ul: ({...props}) => <ul className="list-disc list-inside my-6 pl-4 space-y-3" {...props} />,
    ol: ({...props}) => <ol className="list-decimal list-inside my-6 pl-4 space-y-3" {...props} />,
    li: ({...props}) => <li className="text-lg text-zinc-300 leading-relaxed" {...props} />,
    blockquote: ({...props}) => <blockquote className="border-l-4 border-indigo-500 bg-zinc-800/50 p-4 my-8 text-lg text-zinc-400 italic" {...props} />,
    code({node, inline, className, children, ...props}: any) {
      const match = /language-(\w+)/.exec(className || '')
      return !inline && match ? (
        <div className="my-8 rounded-lg overflow-hidden bg-[#0d1117] border border-zinc-800">
           <div className="px-4 py-2 bg-zinc-800 text-xs text-zinc-400 font-mono flex justify-between items-center">
             <span>{match[1]}</span>
             <button onClick={() => navigator.clipboard.writeText(String(children))} className="text-xs font-semibold hover:text-white transition-colors">Copy</button>
            </div>
          <SyntaxHighlighter
            style={atomDark}
            language={match[1]}
            PreTag="div"
            customStyle={{ margin: 0, padding: '1.5rem', backgroundColor: 'transparent' }}
            showLineNumbers={true}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      ) : (
        <code className="text-amber-400 bg-zinc-800/80 rounded px-1.5 py-1 text-sm font-mono" {...props}>
          {children}
        </code>
      )
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] font-sans text-white">
      <div className="relative z-10 max-w-4xl mx-auto pt-40 pb-20 px-4">
        <header className="mb-10">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group text-sm font-semibold"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            목록으로 돌아가기
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-300 text-xs font-bold rounded-full border border-indigo-500/30 uppercase tracking-wider">
              <IconComponent size={12} className="inline mr-1.5" />
              {post.category}
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter leading-tight mb-5">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            <img src="/images/cat_logo.png" alt="Author" className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700" />
            <span className="text-sm font-semibold text-zinc-300">{post.author}</span>
            <span className="text-sm">{post.date}</span>
          </div>
        </header>

        <main className="bg-transparent">
            <ReactMarkdown components={MarkdownComponents}>
              {post.content}
            </ReactMarkdown>
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <MessageCircle size={16} className="group-hover:text-blue-400 transition-colors" />
              <span className="font-semibold text-sm">{post.comments}</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <Heart size={16} className="group-hover:text-rose-400 transition-colors" />
              <span className="font-semibold text-sm">{post.likes}</span>
            </button>
            <button className="p-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 rounded-lg transition-colors group">
              <Bookmark size={16} className="group-hover:text-indigo-400 transition-colors" />
            </button>
        </footer>
      </div>
    </div>
  );
};

export default StudyDetail;