import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Bookmark, Tag, ArrowRight, 
  Trash2, Filter, Code, Database, Layers 
} from 'lucide-react';

// 문제 타입 정의
interface Problem {
  id: number;
  category: string;
  subCategory: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  savedDate: string;
  tags: string[];
}

// 더미 데이터: 다양한 카테고리의 문제들
const MOCK_SAVED_PROBLEMS: Problem[] = [
  {
    id: 1,
    category: 'CS',
    subCategory: 'Operating System',
    title: '프로세스와 스레드의 차이점에 대해 설명하시오.',
    difficulty: 'Medium',
    savedDate: '2024.01.22',
    tags: ['OS', 'Interview', 'Basic']
  },
  {
    id: 2,
    category: 'Frontend',
    subCategory: 'React',
    title: 'React의 Virtual DOM 작동 원리와 장점',
    difficulty: 'Hard',
    savedDate: '2024.01.20',
    tags: ['React', 'Rendering', 'Optimization']
  },
  {
    id: 3,
    category: 'Backend',
    subCategory: 'Database',
    title: 'RDBMS와 NoSQL의 차이 및 각각의 사용 사례',
    difficulty: 'Easy',
    savedDate: '2024.01.15',
    tags: ['DB', 'Architecture']
  },
  {
    id: 4,
    category: 'CS',
    subCategory: 'Network',
    title: 'TCP 3-way Handshake 과정을 도식화하시오.',
    difficulty: 'Medium',
    savedDate: '2024.01.10',
    tags: ['Network', 'TCP/IP']
  },
  {
    id: 5,
    category: 'Frontend',
    subCategory: 'JavaScript',
    title: 'Closure(클로저)의 개념과 실제 사용 예시',
    difficulty: 'Medium',
    savedDate: '2024.01.05',
    tags: ['JS', 'Concept']
  }
];

// 카테고리 필터 탭
const CATEGORIES = ["All", "CS", "Frontend", "Backend"];

const SavedProblems: React.FC = () => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("All");

  // 필터링 로직
  const filteredProblems = activeFilter === "All" 
    ? MOCK_SAVED_PROBLEMS 
    : MOCK_SAVED_PROBLEMS.filter(p => p.category === activeFilter);

  // 난이도별 색상 맵핑
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'Medium': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'Hard': return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
      default: return 'text-zinc-400 border-zinc-500/30 bg-zinc-500/10';
    }
  };

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden pt-24 pb-12">
      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      <div className="relative z-10 w-full max-w-5xl mx-auto px-6">
        
        {/* Header Section */}
        <div className="flex flex-col gap-6 mb-10">
          <button 
            onClick={() => navigate('/mypage')}
            className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors w-fit group"
          >
            <div className="p-2 rounded-full border border-white/5 bg-white/[0.02] group-hover:border-indigo-500/50 transition-colors">
               <ChevronLeft size={16} />
            </div>
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Back to Dashboard</span>
          </button>

          <div className="flex flex-col md:flex-row justify-between items-end gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-black italic text-white tracking-tighter uppercase mb-2">
                Saved Problems
              </h1>
              <p className="text-zinc-400 font-medium">
                복습을 위해 북마크해둔 문제 리스트입니다.
              </p>
            </div>
            
            {/* 문제 개수 표시 */}
            <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 text-sm font-bold uppercase tracking-wider">
              <Bookmark size={14} className="fill-current" />
              {MOCK_SAVED_PROBLEMS.length} Problems Saved
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border ${
                activeFilter === cat 
                  ? 'bg-white text-black border-white' 
                  : 'bg-white/[0.03] text-zinc-500 border-white/5 hover:text-zinc-300 hover:bg-white/[0.05]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Problem List */}
        <div className="grid grid-cols-1 gap-4">
          {filteredProblems.map((problem) => (
            <div 
              key={problem.id}
              className="group relative p-6 border border-white/10 rounded-2xl bg-white/[0.02] backdrop-blur-md hover:bg-white/[0.04] hover:border-indigo-500/30 transition-all overflow-hidden"
            >
              {/* Hover Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 opacity-0 group-hover:opacity-5 group-hover:via-indigo-500/10 transition-opacity duration-500 pointer-events-none" />

              <div className="relative z-10 flex flex-col md:flex-row gap-6 justify-between">
                
                {/* Content Left */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    {/* Category Icon & Name */}
                    <div className="flex items-center gap-2 text-[10px] font-bold tracking-wider uppercase text-zinc-500">
                      {problem.category === 'CS' && <Database size={12} />}
                      {problem.category === 'Frontend' && <Code size={12} />}
                      {problem.category === 'Backend' && <Layers size={12} />}
                      {problem.category}
                      <span className="w-1 h-1 rounded-full bg-zinc-700" />
                      {problem.subCategory}
                    </div>
                    
                    {/* Difficulty Badge */}
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${getDifficultyColor(problem.difficulty)}`}>
                      {problem.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg md:text-xl font-bold text-zinc-100 group-hover:text-white transition-colors mb-4 line-clamp-2">
                    {problem.title}
                  </h3>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-2">
                    {problem.tags.map(tag => (
                      <span key={tag} className="flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 text-[10px] text-zinc-400 font-medium uppercase tracking-wide">
                        <Tag size={10} /> {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions Right */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-4 min-w-[120px] md:border-l border-white/5 md:pl-6 pt-4 md:pt-0 border-t md:border-t-0 mt-4 md:mt-0">
                  <span className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
                    Saved {problem.savedDate}
                  </span>
                  
                  <div className="flex gap-2">
                    {/* Delete Button */}
                    <button className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 bg-white/5 text-zinc-500 hover:text-rose-500 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all">
                      <Trash2 size={16} />
                    </button>
                    
                    {/* Solve Button */}
                    <button 
                      onClick={() => navigate(`/study/post/${problem.id}`)} // 학습 페이지로 이동
                      className="h-10 px-4 rounded-full flex items-center gap-2 border border-indigo-500/30 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-500 hover:text-white hover:border-indigo-500 transition-all text-xs font-bold uppercase tracking-wider group/btn"
                    >
                      Solve Now
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

        {/* Empty State (데이터 없을 때) */}
        {filteredProblems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-2xl bg-white/[0.01]">
             <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-700 mb-4">
               <Bookmark size={24} />
             </div>
             <p className="text-zinc-500 font-medium">저장된 문제가 없습니다.</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default SavedProblems;