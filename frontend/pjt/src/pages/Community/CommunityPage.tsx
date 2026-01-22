import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MessageCircle, Heart, Bookmark, ArrowLeft, ChevronLeft, ChevronRight,
  Code, Database, Server, Wind, Layers, Cpu, Globe, FileText 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// ==========================================
// 1. 공통 타입 및 데이터 정의
// ==========================================

export interface CommunityPost {
  id: number;
  title: string;
  author: string;
  date: string;
  category: string;
  likes: number;
  comments: number;
  isBookmarked: boolean;
  content: string;
  icon: string;
}

// 아이콘 매핑 (FileText 추가)
const ICONS: { [key: string]: React.ElementType } = {
  Code, Database, Server, Wind, Layers, Cpu, Globe, FileText
};

// 더미 데이터 (서류기반 데이터 추가됨)
const ALL_POSTS: CommunityPost[] = [
  // --- [CS] 데이터 ---
  { 
    id: 1, title: 'HTML의 구조와 핵심 원칙', author: 'DADAP Team', date: '2026.01.15', 
    comments: 12, likes: 45, category: 'FE', isBookmarked: false, icon: 'Code',
    content: `### 1. HTML이란?\n\n웹 페이지의 구조를 정의하는 표준 마크업 언어입니다.\n\n\`\`\`html\n<!DOCTYPE html>\n<html>...</html>\n\`\`\`` 
  },
  { 
    id: 2, title: 'CSS 핵심 원리: 박스 모델', author: 'DADAP Team', date: '2026.01.14', 
    comments: 18, likes: 52, category: 'FE', isBookmarked: true, icon: 'Layers',
    content: `### 박스 모델\n\n모든 요소는 사각형 박스로 구성됩니다. Margin, Border, Padding, Content로 나뉩니다.` 
  },
  { 
    id: 3, title: 'JS 비동기 처리와 이벤트 루프', author: 'DADAP Team', date: '2026.01.13', 
    comments: 25, likes: 78, category: 'FE', isBookmarked: false, icon: 'Code',
    content: `### 이벤트 루프\n\n자바스크립트의 동시성을 지원하는 핵심 메커니즘입니다.` 
  },
  
  // --- [서류기반] 데이터 (추가됨) ---
  { 
    id: 101, title: '합격하는 개발자 이력서 작성법', author: 'HR Team', date: '2026.01.20', 
    comments: 56, likes: 120, category: '서류기반', isBookmarked: true, icon: 'FileText',
    content: `### 이력서 작성 핵심 포인트\n\n1. **성과 중심으로 작성하라**: 단순히 무엇을 했는지가 아니라, 어떤 문제를 해결했고 어떤 성과를 냈는지 수치로 표현하세요.\n2. **기술 스택 구체화**: 사용 가능한 기술을 '상, 중, 하'가 아닌 구체적인 경험(프로젝트)과 연결지어 설명하세요.\n\n\`\`\`markdown\n- 잘못된 예: Java 사용 가능\n- 좋은 예: Java Spring Boot를 활용하여 트래픽 1만 건을 처리하는 API 서버 구축 경험\n\`\`\`` 
  },
  { 
    id: 102, title: '포트폴리오, 프로젝트 경험 녹여내기', author: 'Mentoring', date: '2026.01.19', 
    comments: 34, likes: 89, category: '서류기반', isBookmarked: false, icon: 'FileText',
    content: `### 프로젝트 경험 기술하기\n\n프로젝트의 **기획 의도, 맡은 역할, 겪었던 어려움과 해결 과정**이 드러나야 합니다. 단순히 기능을 나열하는 것은 매력이 없습니다.` 
  },
  { 
    id: 103, title: '면접관이 좋아하는 자소서 지원동기', author: 'Recruiter', date: '2026.01.18', 
    comments: 12, likes: 45, category: '서류기반', isBookmarked: false, icon: 'FileText',
    content: `### 지원동기 작성 팁\n\n회사의 비전과 본인의 커리어 목표가 일치하는 지점을 찾으세요.` 
  },

  // --- [기타 CS] ---
  { 
    id: 4, title: 'SQL JOIN의 종류와 활용', author: 'DADAP Team', date: '2026.01.12', 
    comments: 22, likes: 61, category: 'DB', isBookmarked: false, icon: 'Database',
    content: `### JOIN 종류\n\n* Inner Join\n* Left Join\n* Right Join` 
  },
  { 
    id: 5, title: '프로세스와 스레드의 차이', author: 'DADAP Team', date: '2026.01.11', 
    comments: 31, likes: 85, category: 'OS', isBookmarked: false, icon: 'Cpu',
    content: `### 프로세스 vs 스레드\n\n프로세스는 실행 중인 프로그램, 스레드는 실행 흐름의 단위입니다.` 
  },
];

// ==========================================
// 2. 내부 컴포넌트
// ==========================================

const CategoryBar: React.FC<{ activeCategory: string; onSelect: (cat: string) => void }> = ({ activeCategory, onSelect }) => {
  const categories = ['ALL', '서류기반', 'CS'];
  return (
    <div className="flex justify-center flex-wrap gap-3 mb-12">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all border backdrop-blur-md
            ${activeCategory === cat 
              ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
              : 'bg-white/[0.02] border-white/10 text-zinc-500 hover:bg-white/[0.05] hover:border-white/20 hover:text-white'
            }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
};

const CommunityItem: React.FC<{ post: CommunityPost }> = ({ post }) => {
  const navigate = useNavigate();
  return (
    <div 
      onClick={() => navigate(`/community/${post.id}`)}
      className="group relative block bg-transparent border-b border-zinc-800/50 p-6 transition-all duration-300 hover:bg-white/[0.02] cursor-pointer"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
             <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-wider
                ${post.category === '서류기반' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'}`
             }>
               {post.category}
             </span>
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors mb-2">
            {post.title}
          </h3>
        </div>
        <div className="flex items-center gap-6 text-zinc-500 text-xs font-medium mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
                <img src="/images/cat_logo.png" alt="user" className="w-full h-full object-cover" />
            </div>
            <span className="text-zinc-400">{post.author}</span>
          </div>
          <span className="hidden sm:block text-zinc-600">|</span>
          <span>{post.date}</span>
          <div className="flex items-center gap-4 ml-4">
            <div className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors">
                <MessageCircle size={14} /> <span>{post.comments}</span>
            </div>
            <div className="flex items-center gap-1.5 hover:text-rose-400 transition-colors">
                <Heart size={14} /> <span>{post.likes}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. 메인 페이지 컴포넌트
// ==========================================

export const CommunityList: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('ALL');

  // 카테고리 필터링 로직 수정 (CS는 서류기반이 아닌 것들을 모두 포함)
  const filteredPosts = activeCategory === 'ALL'
    ? ALL_POSTS
    : ALL_POSTS.filter(post => {
        if (activeCategory === '서류기반') return post.category === '서류기반';
        if (activeCategory === 'CS') return post.category !== '서류기반'; // 서류기반 외에는 다 CS로 침
        return post.category === activeCategory;
    });

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
      </div>

      {/* 🔴 수정: 상단 여백(pt-32 -> pt-48) 늘림 */}
      <div className="relative z-10 max-w-5xl mx-auto pt-48 px-6">
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            {activeCategory === 'ALL' ? 'COMMUNITY' : activeCategory}
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Developers Knowledge Archive
          </p>
        </div>

        <CategoryBar activeCategory={activeCategory} onSelect={setActiveCategory} />

        <main className="border-t border-zinc-800/50">
          {filteredPosts.length > 0 ? (
            filteredPosts.map(post => <CommunityItem key={post.id} post={post} />)
          ) : (
            <div className="text-center py-20 border-b border-zinc-800/50">
              <p className="text-zinc-500">해당 카테고리에 게시물이 없습니다.</p>
            </div>
          )}
        </main>

        <footer className="flex justify-center items-center gap-3 mt-16 pb-16">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronLeft size={18} /></button>
          {[1].map(num => (
            <button key={num} className={`w-10 h-10 rounded-lg font-bold text-sm transition-colors ${num === 1 ? 'bg-indigo-600 text-white border border-indigo-500' : 'bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white'}`}>{num}</button>
          ))}
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronRight size={18} /></button>
        </footer>
      </div>
    </div>
  );
};

export const CommunityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const post = ALL_POSTS.find(p => p.id === Number(id));

  if (!post) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#0A0A0A] text-white">
        <p className="text-xl text-zinc-400 mb-4">게시물을 찾을 수 없습니다.</p>
        <button onClick={() => navigate(-1)} className="text-indigo-400 hover:underline">돌아가기</button>
      </div>
    );
  }

  const IconComponent = ICONS[post.icon] || Code;

  return (
    <div className="min-h-screen w-full bg-[#0A0A0A] font-sans text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
      </div>

      {/* 🔴 수정: 상단 여백(py-20 -> pt-48 pb-20) 늘림 */}
      <div className="relative z-10 max-w-4xl mx-auto pt-48 pb-20 px-4">
        <header className="mb-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group text-sm font-semibold">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            목록으로 돌아가기
          </button>
          <div className="flex items-center gap-3 mb-4">
            <span className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-wider
                ${post.category === '서류기반' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'}`
             }>
              <IconComponent size={12} className="inline mr-1.5" /> {post.category}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tighter leading-tight mb-5">{post.title}</h1>
          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
                <img src="/images/cat_logo.png" alt="Author" className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-semibold text-zinc-300">{post.author}</span>
            <span className="text-sm">{post.date}</span>
          </div>
        </header>

        <main className="bg-transparent min-h-[300px]">
            <ReactMarkdown components={{
              h3: ({...props}: any) => <h3 className="text-2xl font-bold text-white mt-12 mb-4 border-b border-zinc-800 pb-3" {...props} />,
              p: ({...props}: any) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
              ul: ({...props}: any) => <ul className="list-disc list-inside my-6 pl-4 space-y-3" {...props} />,
              code({node, inline, className, children, ...props}: any) {
                const match = /language-(\w+)/.exec(className || '')
                return !inline && match ? (
                  <div className="my-8 rounded-lg overflow-hidden bg-[#0d1117] border border-zinc-800">
                    <div className="px-4 py-2 bg-zinc-800 text-xs text-zinc-400 font-mono flex justify-between items-center">
                      <span>{match[1]}</span>
                      <button onClick={() => navigator.clipboard.writeText(String(children))} className="text-xs font-semibold hover:text-white transition-colors">Copy</button>
                    </div>
                    <SyntaxHighlighter style={atomDark} language={match[1]} PreTag="div" customStyle={{ margin: 0, padding: '1.5rem', backgroundColor: 'transparent' }} showLineNumbers={true}>
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <code className="text-amber-400 bg-zinc-800/80 rounded px-1.5 py-1 text-sm font-mono" {...props}>{children}</code>
                )
              }
            } as any}>
              {post.content}
            </ReactMarkdown>
        </main>

        <footer className="mt-12 pt-8 border-t border-zinc-800 flex justify-end items-center gap-4">
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <MessageCircle size={16} className="group-hover:text-blue-400 transition-colors" /><span className="font-semibold text-sm">{post.comments}</span>
            </button>
            <button className="flex items-center gap-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 px-4 py-2 rounded-lg transition-colors group">
              <Heart size={16} className="group-hover:text-rose-400 transition-colors" /><span className="font-semibold text-sm">{post.likes}</span>
            </button>
            <button className="p-2 text-zinc-400 hover:text-white bg-zinc-900/50 border border-zinc-800 rounded-lg transition-colors group"><Bookmark size={16} className="group-hover:text-indigo-400 transition-colors" /></button>
        </footer>
      </div>
    </div>
  );
};