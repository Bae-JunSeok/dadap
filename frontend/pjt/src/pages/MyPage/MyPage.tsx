import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Award, BarChart3, Bookmark, Activity
} from 'lucide-react'; 
import StatCard from '../../components/MyPage/StatCard';
import ContentCard from '../../components/MyPage/ContentCard';
import MypageModal from '../../components/MyPage/MypageModal';

const CONTENT_SECTIONS = [
  { 
    id: 'ai', 
    title: "AI Interview Log", 
    description: "Deep-learning based behavioral analysis data.", 
    path: "/mypage/ai-log"
  },
  { 
    id: 'cs', 
    title: "CS Knowledge Log", 
    description: "Hierarchical retrieval performance records.",
    path: "/mypage/cs-log"
  },
  { 
    id: 'saved', 
    title: "Saved Problems", 
    description: "Curated list for intensive review.",
    path: "/mypage/saved"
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
         <StatCard icon={<BarChart3 size={16}/>} label="Recent Score" value="92%" color="text-accent-secondary" />
         <StatCard icon={<Activity size={16}/>} label="Interview Count" value="24" color="text-accent-primary" />
         <StatCard icon={<Award size={16}/>} label="Streak" value="12" color="text-accent-secondary" />
         <StatCard icon={<Bookmark size={16}/>} label="Saved" value="156" color="text-accent-primary" />
      </motion.div>

      {/* Activity Sections */}
      <section className="flex-1 flex flex-col min-h-0">
        <div className="flex items-end justify-between px-2 mb-6 shrink-0">
           <h3 className="italic uppercase text-accent-primary leading-none">Archives</h3>
           <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Updated: 2026.01.25</span>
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