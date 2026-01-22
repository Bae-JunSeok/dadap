import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  MessageCircle, Heart, Bookmark, ArrowLeft, ChevronLeft, ChevronRight,
  Code, Database, Server, Wind, Layers, Cpu, Globe 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// 타입 정의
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

const ICONS: { [key: string]: React.ElementType } = {
  Code, Database, Server, Wind, Layers, Cpu, Globe
};

// 더미 데이터
const ALL_POSTS: CommunityPost[] = [
  { id: 1, title: 'HTML의 구조와 핵심 원칙', author: 'DADAP Team', date: '2026.01.15', comments: 12, likes: 45, category: 'FE', isBookmarked: false, icon: 'Code', content: `### HTML이란?\n\n웹 페이지의 구조를 정의하는 표준 마크업 언어입니다.` },
  { id: 2, title: 'CSS 핵심 원리: 박스 모델', author: 'DADAP Team', date: '2026.01.14', comments: 18, likes: 52, category: 'FE', isBookmarked: true, icon: 'Layers', content: `### 박스 모델\n\n모든 요소는 사각형 박스로 구성됩니다.` },
  { id: 3, title: 'JS 비동기 처리와 이벤트 루프', author: 'DADAP Team', date: '2026.01.13', comments: 25, likes: 78, category: 'FE', isBookmarked: false, icon: 'Code', content: `### 이벤트 루프\n\n자바스크립트의 동시성을 지원하는 핵심 메커니즘입니다.` },
  { id: 4, title: 'SQL JOIN의 종류와 활용', author: 'DADAP Team', date: '2026.01.12', comments: 22, likes: 61, category: 'DB', isBookmarked: false, icon: 'Database', content: `### JOIN 종류\n\n* Inner Join\n* Left Join` },
  { id: 5, title: '프로세스와 스레드의 차이', author: 'DADAP Team', date: '2026.01.11', comments: 31, likes: 85, category: 'OS', isBookmarked: false, icon: 'Cpu', content: `### 프로세스 vs 스레드\n\n프로세스는 실행 중인 프로그램입니다.` },
  { id: 6, title: 'TCP/IP 4계층 모델', author: 'DADAP Team', date: '2026.01.10', comments: 28, likes: 72, category: 'NW', isBookmarked: true, icon: 'Wind', content: `### 4계층 모델\n\nApplication, Transport, Internet, Network Interface` },
  { id: 7, title: 'Express.js 라우팅', author: 'DADAP Team', date: '2026.01.09', comments: 35, likes: 91, category: 'BE', isBookmarked: false, icon: 'Server', content: `### Routing\n\n라우팅은 URL에 따라 로직을 분기합니다.` },
];

// 카테고리 바 컴포넌트
const CategoryBar: React.FC<{ activeCategory: string; onSelect: (cat: string) => void }> = ({ activeCategory, onSelect }) => {
  const categories = ['ALL', '서류기반', 'CS'];
  return (
    <div className="flex justify-center flex-wrap gap-3 mb-12">
      {categories.map((cat) => (
        <button key={cat} onClick={() => onSelect(cat)} className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all border backdrop-blur-md ${activeCategory === cat ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]' : 'bg-white/[0.02] border-white/10 text-zinc-500 hover:bg-white/[0.05] hover:border-white/20 hover:text-white'}`}>{cat}</button>
      ))}
    </div>
  );
};

// 게시글 아이템 컴포넌트
const CommunityItem: React.FC<{ post: CommunityPost }> = ({ post }) => {
  const navigate = useNavigate();
  return (
    <div onClick={() => navigate(`/community/${post.id}`)} className="group relative block bg-transparent border-b border-zinc-800/50 p-6 transition-all duration-300 hover:bg-white/[0.02] cursor-pointer">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
             <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-full border border-indigo-500/20 uppercase tracking-wider">{post.category}</span>
          </div>
          <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors mb-2">{post.title}</h3>
        </div>
        <div className="flex items-center gap-6 text-zinc-500 text-xs font-medium mt-2 sm:mt-0 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden"><img src="/images/cat_logo.png" alt="user" className="w-full h-full object-cover" /></div>
            <span className="text-zinc-400">{post.author}</span>
          </div>
          <span className="hidden sm:block text-zinc-600">|</span>
          <span>{post.date}</span>
          <div className="flex items-center gap-4 ml-4">
            <div className="flex items-center gap-1.5 hover:text-indigo-400 transition-colors"><MessageCircle size={14} /> <span>{post.comments}</span></div>
            <div className="flex items-center gap-1.5 hover:text-rose-400 transition-colors"><Heart size={14} /> <span>{post.likes}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 리스트 페이지
export const CommunityList: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const filteredPosts = activeCategory === 'ALL' ? ALL_POSTS : ALL_POSTS.filter(post => activeCategory === 'CS' ? post.category !== '서류기반' : post.category === activeCategory);

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
      </div>
      <div className="relative z-10 max-w-5xl mx-auto pt-32 px-6">
        <div className="text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">{activeCategory === 'ALL' ? 'COMMUNITY' : activeCategory}</h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">Developers Knowledge Archive</p>
        </div>
        <CategoryBar activeCategory={activeCategory} onSelect={setActiveCategory} />
        <main className="border-t border-zinc-800/50">
          {filteredPosts.map(post => <CommunityItem key={post.id} post={post} />)}
        </main>
        <footer className="flex justify-center items-center gap-3 mt-16 pb-16">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronLeft size={18} /></button>
          <button className="w-10 h-10 rounded-lg font-bold text-sm bg-indigo-600 text-white border border-indigo-500">1</button>
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white transition-all"><ChevronRight size={18} /></button>
        </footer>
      </div>
    </div>
  );
};

// 상세 페이지
export const CommunityDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const post = ALL_POSTS.find(p => p.id === Number(id));

  if (!post) return <div className="flex min-h-screen items-center justify-center bg-[#050505] text-white">게시물을 찾을 수 없습니다.</div>;

  const IconComponent = ICONS[post.icon] || Code;

  return (
    <div className="min-h-screen w-full bg-[#050505] font-sans text-white">
      <div className="relative z-10 max-w-4xl mx-auto py-20 px-4">
        <header className="mb-10">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 group text-sm font-semibold">
            <ArrowLeft size={16} /> 목록으로 돌아가기
          </button>
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-300 text-xs font-bold rounded-full border border-indigo-500/30 uppercase tracking-wider">
              <IconComponent size={12} className="inline mr-1.5" /> {post.category}
            </span>
          </div>
          <h1 className="text-4xl font-extrabold mb-5">{post.title}</h1>
          <div className="flex items-center gap-4 text-zinc-400 border-b border-zinc-800 pb-8">
            <span className="text-sm font-semibold">{post.author}</span>
            <span className="text-sm">{post.date}</span>
          </div>
        </header>
        <main className="bg-transparent min-h-[300px]">
          {/* 👇 여기가 중요: as any를 붙여서 빨간줄 제거 */}
          <ReactMarkdown components={{
            h3: ({...props}: any) => <h3 className="text-2xl font-bold mt-12 mb-4 text-white" {...props} />,
            p: ({...props}: any) => <p className="text-lg text-zinc-300 leading-relaxed my-6" {...props} />,
            code({node, inline, className, children, ...props}: any) {
              const match = /language-(\w+)/.exec(className || '')
              return !inline && match ? (
                <SyntaxHighlighter style={atomDark} language={match[1]} PreTag="div" customStyle={{ margin: '2rem 0', padding: '1.5rem', backgroundColor: '#0d1117' }}>
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className="text-amber-400 bg-zinc-800/80 rounded px-1.5 py-1" {...props}>{children}</code>
              )
            }
          } as any}>
            {post.content}
          </ReactMarkdown>
        </main>
      </div>
    </div>
  );
};