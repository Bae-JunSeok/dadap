import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Award, BarChart3, Bookmark, Activity
} from 'lucide-react'; 
import StatCard from '../components/MyPage/StatCard';
import { getSavedProblems, getLikedPosts } from '../utils/myPageStore';
import ContentCard from '../components/MyPage/ContentCard';
import MypageModal from '../components/MyPage/MypageModal';

const CONTENT_SECTIONS = [
  { 
    id: 'ai', 
    title: "AI Interview Log", 
    description: "Deep-learning based behavioral analysis data.", 
    path: "/mypage/ai-log",
    color: "border-l-indigo-500",
    accent: "text-indigo-400"
  },
  { 
    id: 'cs', 
    title: "CS Knowledge Log", 
    description: "Hierarchical retrieval performance records.",
    path: "/mypage/cs-log",
    color: "border-l-cyan-500",
    accent: "text-cyan-400"
  },
  { 
    id: 'saved', 
    title: "Saved Problems", 
    description: "Curated list for intensive review.",
    path: "/mypage/saved",
    color: "border-l-sky-500",
    accent: "text-sky-400"
  },
];

const MyPage: React.FC = () => {
  const navigate = useNavigate();
  
  // 마이페이지용 모달 상태 (type, title 등 확장)
  const [modal, setModal] = useState<{
    open: boolean;
    message: string;
    type?: 'success' | 'error' | 'info';
    title?: string;
    buttonText?: string;
  }>({ open: false, message: '', type: 'success' });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1] as any 
      } 
    }
  };

  const [savedCount, setSavedCount] = useState(() => {
    try {
      const saved = getSavedProblems().length;
      const boards = getLikedPosts().filter(p => p.type === 'board').length;
      return saved + boards;
    } catch (e) {
      return 0;
    }
  });

  React.useEffect(() => {
    const handler = () => {
      try {
        const saved = getSavedProblems().length;
        const boards = getLikedPosts().filter(p => p.type === 'board').length;
        setSavedCount(saved + boards);
      } catch (e) {
        setSavedCount(0);
      }
    };
    window.addEventListener('myPage:savedUpdated', handler as EventListener);
    window.addEventListener('myPage:likedUpdated', handler as EventListener);
    return () => {
      window.removeEventListener('myPage:savedUpdated', handler as EventListener);
      window.removeEventListener('myPage:likedUpdated', handler as EventListener);
    };
  }, []);

  return (
    <>
      {/* 마이페이지용 모달 예시 */}
      <MypageModal
        open={modal.open}
        message={modal.message}
        onClose={() => setModal({ ...modal, open: false })}
        type={modal.type}
        title={modal.title}
        buttonText={modal.buttonText}
      />

      {/* Stats Bar */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
        <StatCard icon={<BarChart3 size={16}/>} label="Success Rate" value="87%" color="text-indigo-400" />
        <StatCard icon={<Activity size={16}/>} label="Mock Count" value="36" color="text-cyan-400" />
        <StatCard icon={<Award size={16}/>} label="Streak" value="5" color="text-sky-400" />
        <StatCard icon={<Bookmark size={16}/>} label="Saved" value={String(savedCount)} color="text-indigo-400" />
      </motion.div>

      {/* Activity Sections */}
      <section className="flex-1 flex flex-col min-h-0">
        <div className="flex items-end justify-between px-2 mb-6 shrink-0">
           <h3 className="text-4xl font-black italic tracking-tighter uppercase text-white leading-none">Performance <br/> <span className="text-cyan-500">Archives</span></h3>
           <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Updated: 2026.01.25</span>
        </div>
        
        <div className="grid gap-4 flex-1">
          {CONTENT_SECTIONS.map((section) => (
            <motion.div key={section.id} variants={itemVariants} className="h-full">
              <ContentCard 
                {...section} 
                onClick={() => navigate(section.path)} 
              />
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
};

export default MyPage;