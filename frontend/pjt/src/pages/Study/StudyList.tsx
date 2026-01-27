import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PostItem from './PostItem';
import CategoryBar from './CategoryBar'; 

import { useSelector } from 'react-redux';
import { 
  selectFilteredPosts, 
  selectCurrentCategory, 
  type StudyPost 
} from '../../redux/slices/studySlice';

const StudyList: React.FC = () => {
  const filteredPosts = useSelector(selectFilteredPosts);
  const currentCategory = useSelector(selectCurrentCategory);

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[#050505] bg-[radial-gradient(#1E1E1E_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]"></div>
        </div>

      <div className="relative z-10 max-w-5xl mx-auto pt-32 px-6">
        {/* 헤더: 카테고리 선택에 따라 제목 변경 */}
        <div className="text-center mb-16">
          <h1 className="text-7xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            {currentCategory === 'ALL' ? 'CS STUDY' : currentCategory}
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Knowledge Archive & Community
          </p>
        </div>

        {/* 카테고리 버튼들 */}
        <div className="mb-12">
            <CategoryBar />
        </div>

        {/* 게시글 목록 */}
        <main className="border-t border-zinc-800/50">
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post: StudyPost) => (
              <PostItem
                key={post.id}
                id={post.id}
                title={post.title}
                author={post.author}
                date={post.date}
                category={post.category}
                comments={post.comments}
                views={post.views}
                likes={post.likes}
                isLiked={post.isLiked}
              />
            ))
          ) : (
            <div className="text-center py-20">
              <p className="text-zinc-500">해당 카테고리에 게시물이 없습니다.</p>
            </div>
          )}
        </main>

        {/* 페이지네이션 UI */}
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