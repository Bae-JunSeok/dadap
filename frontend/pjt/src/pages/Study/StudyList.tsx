import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, Bookmark, ChevronLeft, ChevronRight } from 'lucide-react';

const StudyList: React.FC = () => {
  const { category } = useParams<{ category: string }>();
  const navigate = useNavigate();
  
  const categories = ['ALL', 'DB', 'OS', 'DSA', 'FE', 'BE', 'NW'];
  const posts = [1, 2, 3, 4, 5];

  return (
    <div className="relative min-h-screen w-full bg-[#050505] pb-20 font-sans text-white overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className="relative z-10 max-w-5xl mx-auto pt-32 px-6">
        {/* 1. Hero Header */}
        <div className="text-center mb-16">
          <h1 className="text-7xl md:text-8xl font-black text-white tracking-tighter italic uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] mb-4">
            {category ? category : 'CS STUDY'}
          </h1>
          <p className="text-zinc-400 font-bold tracking-[0.2em] uppercase text-sm">
            Knowledge Archive & Community
          </p>
        </div>

        {/* 2. Category Tabs */}
        <div className="flex justify-center flex-wrap gap-3 mb-16">
          {categories.map((cat) => {
            const isSelected = (category?.toUpperCase() === cat) || (!category && cat === 'ALL');
            return (
              <button
                key={cat}
                onClick={() => navigate(cat === 'ALL' ? '/study' : `/study/${cat.toLowerCase()}`)}
                className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-[0.15em] transition-all border backdrop-blur-md
                  ${isSelected 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.4)]' 
                    : 'bg-white/[0.02] border-white/10 text-zinc-500 hover:bg-white/[0.05] hover:border-white/20 hover:text-white'
                  }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3. Post List (Glass Cards) */}
        <div className="space-y-4">
          {posts.map((post) => (
            <div key={post} className="group relative p-8 bg-white/[0.02] border border-white/5 rounded-3xl backdrop-blur-sm transition-all duration-300 hover:bg-white/[0.04] hover:border-white/10 hover:shadow-2xl cursor-pointer">
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 opacity-0 group-hover:opacity-5 group-hover:via-indigo-500/10 transition-opacity rounded-3xl pointer-events-none" />
              
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-6">
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-xl text-zinc-500 shadow-inner">
                    👤
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                        {category || 'CS'}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">2026.01.20</span>
                    </div>
                    <h3 className="text-2xl font-bold text-zinc-200 group-hover:text-white transition-colors leading-tight">
                      학습의 핵심 개념 정리 및 면접 대비 가이드
                    </h3>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-6 text-zinc-600">
                  <div className="flex items-center gap-2 group-hover:text-zinc-400 transition-colors">
                    <MessageCircle size={18} />
                    <span className="text-xs font-bold font-sans">5</span>
                  </div>
                  <div className="flex items-center gap-2 group-hover:text-rose-500 transition-colors">
                    <Heart size={18} />
                    <span className="text-xs font-bold font-sans">12</span>
                  </div>
                  <Bookmark size={18} className="group-hover:text-indigo-400 transition-colors" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. Pagination */}
        <div className="flex justify-center items-center gap-2 mt-20">
          <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all">
            <ChevronLeft size={18} />
          </button>
          {[1, 2, 3].map(num => (
            <button key={num} className={`w-10 h-10 rounded-xl font-black text-xs transition-all border ${num === 1 ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]' : 'bg-transparent border-transparent text-zinc-600 hover:text-white'}`}>
              {num}
            </button>
          ))}
          <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/10 text-zinc-600 hover:text-white hover:border-white/30 transition-all">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyList;