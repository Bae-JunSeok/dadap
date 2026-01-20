import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';

const StudyList: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  
  // [이미지 3 기준] 사이드바와 정확히 일치하는 카테고리 구성
  const categories = ['ALL', 'DB', 'OS', 'DSA', 'FE', 'BE', 'NW'];
  
  // 임시 데이터 (실제 데이터 연동 전 레이아웃 확인용)
  const posts = [1, 2, 3, 4, 5];

  return (
    <div className="min-h-full w-full bg-[#F8F9FA] pb-20 font-sans">
      {/* 1. 헤더 영역: 현재 카테고리 표시 */}
      <div className="bg-white border-b border-zinc-100 pt-32 pb-16 px-10 text-center">
        <h1 className="text-5xl font-black text-black tracking-tighter mb-4 uppercase">
          {category ? category : 'CS STUDY'}
        </h1>
        <p className="text-zinc-400 font-medium tracking-tight">
          탄탄한 기본기를 위한 지식 공유 커뮤니티
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* 2. 카테고리 탭: 사이드바 메뉴와 동일한 순서 */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto scrollbar-hide pb-2">
          {categories.map((cat) => {
            // URL 파라미터와 카테고리 명칭 비교 (대소문자 무시)
            const isSelected = (category?.toUpperCase() === cat) || (!category && cat === 'ALL');
            
            return (
              <button
                key={cat}
                onClick={() => navigate(cat === 'ALL' ? '/study' : `/study/${cat.toLowerCase()}`)}
                className={`px-6 py-2 rounded-full text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap border
                  ${isSelected 
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
                    : 'bg-white text-zinc-400 border-zinc-100 hover:border-indigo-200 hover:text-indigo-400'
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3. 게시글 리스트 영역 (이미지 4 디자인 고도화) */}
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-zinc-100 overflow-hidden divide-y divide-zinc-50">
          {posts.map((post) => (
            <div key={post} className="p-8 hover:bg-zinc-50/50 transition-colors cursor-pointer group">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-6">
                  {/* 프로필 이미지(아바타) */}
                  <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center text-lg border border-zinc-200 text-zinc-400">
                    👤
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors mb-1">
                      {category?.toUpperCase() || 'CS'} 학습의 핵심 개념 정리
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-zinc-700 font-sans">나무물통</span>
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">2026.01.20</span>
                    </div>
                  </div>
                </div>
                
                {/* 액션 아이콘들 (메시지, 하트, 북마크) */}
                <div className="flex items-center gap-6 text-zinc-300">
                  <div className="flex items-center gap-1.5 hover:text-indigo-500 transition-colors">
                    <MessageCircle size={18} />
                    <span className="text-xs font-bold font-sans">5</span>
                  </div>
                  <div className="flex items-center gap-1.5 hover:text-rose-500 transition-colors">
                    <Heart size={18} />
                    <span className="text-xs font-bold font-sans">12</span>
                  </div>
                  <Bookmark size={18} className="hover:text-amber-500 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. 페이지네이션 (이미지 4 하단 부분) */}
        <div className="flex justify-center items-center gap-3 mt-16">
          <button className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:border-indigo-500 hover:text-indigo-500 transition-all">
            <ChevronLeft size={20} />
          </button>
          {[1, 2, 3, 4, 5].map(num => (
            <button key={num} className={`w-10 h-10 rounded-xl font-bold transition-all text-xs ${num === 1 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}>
              {num}
            </button>
          ))}
          <button className="p-2 rounded-xl bg-white border border-zinc-200 text-zinc-400 hover:border-indigo-500 hover:text-indigo-500 transition-all">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* 헤더 글자색 문제를 해결하기 위한 인라인 스타일 (임시) */}
      <style>{`
        header { color: black !important; }
        header .text-white { color: black !important; }
        header button { border-color: rgba(0,0,0,0.1) !important; }
      `}</style>
    </div>
  );
};

export default StudyList;