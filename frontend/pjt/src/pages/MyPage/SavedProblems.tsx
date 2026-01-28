import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bookmark 
} from 'lucide-react';
import SavedProblemItem, { type SavedProblem } from '../../components/MyPage/SavedProblemItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

// 요청하신 순서대로 카테고리 배치 (ALL -> 서류기반 -> CS -> 나머지...)
const CATEGORIES = ["ALL", "서류기반", "CS", "NETWORK", "DATA STR", "DB", "FE", "BE"];

const SavedProblems: React.FC = () => {
  const navigate = useNavigate();
  // 기본값을 대문자 "ALL"로 변경
  const [activeFilter, setActiveFilter] = useState("ALL");
  
  // 데이터 초기화 (빈 배열)
  const [problems, setProblems] = useState<SavedProblem[]>([]);

  // 필터링 로직 (데이터의 카테고리명과 탭의 이름이 다를 경우 매핑 필요)
  const filteredProblems = activeFilter === "ALL" 
    ? problems 
    : problems.filter(p => p.category === activeFilter);

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말 이 문제를 저장 목록에서 삭제하시겠습니까?")) {
      setProblems(prev => prev.filter(p => p.id !== id));
      // TODO: 실제 서버 삭제 API 요청 로직
    }
  };

  const handleSolve = (id: number) => {
    navigate(`/study/post/${id}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full"
    >
      <MyPageHeader
        title="Saved Problems"
        description="복습을 위해 북마크해둔 문제 리스트입니다."
        backLabel="Dashboard"
      >
        <div className="flex items-center gap-3 px-6 py-3 rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-300 shadow-xl shadow-indigo-500/5">
          <Bookmark size={16} className="fill-current" />
          <span className="text-sm font-black uppercase tracking-widest">{problems.length} Saved</span>
        </div>
      </MyPageHeader>

      {/* Filter Tabs - 디자인 변경 영역 */}
      <motion.div variants={itemVariants} className="flex items-center gap-3 mb-10 overflow-x-auto pb-4 scrollbar-hide px-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`
              px-8 py-3 rounded-full text-sm font-bold tracking-wide transition-all duration-300 shadow-md
              ${activeFilter === cat 
                // Active State: 보라색 배경 + 글로우 효과 + 흰색 텍스트
                ? 'bg-[#5850EC] text-white shadow-[0_0_20px_rgba(88,80,236,0.5)] scale-105' 
                // Inactive State: 흰색 배경 + 회색 텍스트
                : 'bg-white text-slate-400 hover:bg-gray-50 hover:text-slate-600 hover:shadow-lg'
              }
            `}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Problem List */}
      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredProblems.map((problem) => (
            <SavedProblemItem 
              key={problem.id} 
              problem={problem} 
              onSolve={handleSolve}
              onDelete={handleDelete}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredProblems.length === 0 && (
        <motion.div 
          variants={itemVariants}
          className="flex flex-col items-center justify-center py-20 border border-white/5 rounded-3xl bg-white/[0.01] backdrop-blur-md"
        >
           <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-700 mb-6 shadow-inner">
             <Bookmark size={32} />
           </div>
           <p className="text-zinc-500 font-medium tracking-wide">저장된 문제가 없습니다.</p>
        </motion.div>
      )}

    </motion.div>
  );
};

export default SavedProblems;