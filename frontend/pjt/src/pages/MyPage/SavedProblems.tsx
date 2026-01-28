import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bookmark 
} from 'lucide-react';
import SavedProblemItem, { type SavedProblem } from '../../components/MyPage/SavedProblemItem';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

// 더미 데이터: 다양한 카테고리의 문제들
const INITIAL_SAVED_PROBLEMS: SavedProblem[] = [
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
  const [problems, setProblems] = useState<SavedProblem[]>(INITIAL_SAVED_PROBLEMS);

  // 필터링 로직
  const filteredProblems = activeFilter === "All" 
    ? problems 
    : problems.filter(p => p.category === activeFilter);

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말 이 문제를 저장 목록에서 삭제하시겠습니까?")) {
      setProblems(prev => prev.filter(p => p.id !== id));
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

      {/* Filter Tabs */}
      <motion.div variants={itemVariants} className="flex items-center gap-3 mb-10 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all border ${
              activeFilter === cat 
                ? 'bg-white text-black border-white shadow-xl shadow-white/10 scale-105' 
                : 'bg-white/[0.03] text-zinc-500 border-white/5 hover:text-zinc-300 hover:bg-white/[0.05]'
            }`}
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