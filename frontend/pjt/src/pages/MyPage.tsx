import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Award, BarChart3, Bookmark, Activity
} from 'lucide-react'; 
import MyPageSidebar from '../components/MyPage/MyPageSidebar';
import StatCard from '../components/MyPage/StatCard';
import ContentCard from '../components/MyPage/ContentCard';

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
    <div className="relative flex flex-col w-full min-h-screen bg-black text-white font-sans overflow-x-hidden pt-32 pb-20">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-rose-600/5 rounded-full blur-[100px] pointer-events-none -translate-x-1/3 translate-y-1/3" />
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex flex-col lg:flex-row w-full max-w-7xl mx-auto px-6 gap-8 items-stretch"
      >
        
        {/* Sidebar Component */}
        <MyPageSidebar />

        {/* Main Content */}
        <main className="flex-1 flex flex-col gap-8 h-auto">
          {/* Stats Bar */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
             <StatCard icon={<BarChart3 size={16}/>} label="Success Rate" value="92%" color="text-indigo-400" />
             <StatCard icon={<Activity size={16}/>} label="Mock Count" value="24" color="text-cyan-400" />
             <StatCard icon={<Award size={16}/>} label="Streak" value="12" color="text-sky-400" />
             <StatCard icon={<Bookmark size={16}/>} label="Saved" value="156" color="text-indigo-400" />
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
        </main>
      </motion.div>
    </div>
  );
};

export default MyPage;