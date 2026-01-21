import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PostItem from './PostItem'; // PostItem 컴포넌트 임포트

const StudyList: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  
  const categories = ['ALL', 'DB', 'OS', 'DSA', 'FE', 'BE', 'NW'];
  // 각 포스트에 대한 목업 데이터 (카테고리 추가, 저자 및 제목 수정)
  const allPosts = [
    { id: 'html', title: 'HTML의 구조와 핵심 원칙', author: 'DADAP Tech Team', date: '2026.01.15', comments: 12, likes: 45, category: 'FE' },
    { id: 'css', title: 'CSS 핵심 원리: 선택자, 계단식, 박스 모델', author: 'DADAP Tech Team', date: '2026.01.14', comments: 18, likes: 52, category: 'FE' },
    { id: 'javascript', title: 'JavaScript의 비동기 처리와 이벤트 루프', author: 'DADAP Tech Team', date: '2026.01.13', comments: 25, likes: 78, category: 'FE' },
    { id: 'sql-joins', title: 'SQL JOIN의 종류와 활용법', author: 'DADAP Tech Team', date: '2026.01.12', comments: 22, likes: 61, category: 'DB' },
    { id: 'processes-threads', title: '프로세스와 스레드의 개념 및 차이점', author: 'DADAP Tech Team', date: '2026.01.11', comments: 31, likes: 85, category: 'OS' },
    { id: 'tcp-ip', title: 'TCP/IP 4계층 모델 심층 분석', author: 'DADAP Tech Team', date: '2026.01.10', comments: 28, likes: 72, category: 'NW' },
    { id: 'express-js', title: 'Node.js와 Express.js를 이용한 라우팅', author: 'DADAP Tech Team', date: '2026.01.09', comments: 35, likes: 91, category: 'BE' },
  ];

  // 카테고리에 따라 포스트 필터링
  const filteredPosts = category && category.toLowerCase() !== 'all'
    ? allPosts.filter(post => post.category.toLowerCase() === category.toLowerCase())
    : allPosts;

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
        </div>

      <div className="relative z-10 max-w-5xl mx-auto pt-32 px-6">
        {/* 1. Hero Header */}
        <div className="text-center mb-16">
          <h1 className="text-7xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            {category ? category.toUpperCase() : 'CS STUDY'}
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Knowledge Archive & Community
          </p>
        </div>

        {/* 2. Category Tabs */}
        <div className="flex justify-center flex-wrap gap-3 mb-12">
          {categories.map((cat) => {
            const currentCat = category || 'all';
            const isSelected = currentCat.toUpperCase() === cat;
            return (
              <button
                key={cat}
                onClick={() => navigate(`/study/category/${cat.toLowerCase()}`)}
                className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all border backdrop-blur-md
                  ${isSelected 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]' 
                    : 'bg-white/[0.02] border-white/10 text-zinc-500 hover:bg-white/[0.05] hover:border-white/20 hover:text-white'
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3. Post List */}
        <main className="border-t border-zinc-800/50">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (
              <PostItem
                key={post.id}
                id={post.id}
                title={post.title}
                author={post.author}
                date={post.date}
                category={post.category}
                comments={post.comments}
                likes={post.likes}
              />
            ))
          ) : (
            <div className="text-center py-20">
              <p className="text-zinc-500">해당 카테고리에 게시물이 없습니다.</p>
            </div>
          )}
        </main>

        {/* 4. Pagination */}
        <footer className="flex justify-center items-center gap-3 mt-16 pb-16">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all">
            <ChevronLeft size={18} />
          </button>
          {[1, 2, 3].map(num => (
            <button key={num} className={`w-10 h-10 rounded-lg font-bold text-sm transition-colors ${num === 1 ? 'bg-indigo-600 text-white border border-indigo-500' : 'bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white'}`}>
              {num}
            </button>
          ))}
          <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all">
            <ChevronRight size={18} />
          </button>
        </footer>
      </div>
    </div>
  );
};

export default StudyList;