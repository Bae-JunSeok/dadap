import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../redux/store';
import { setLogout } from '../redux/slices/authSlice';
import { 
  FolderOpen, Heart, MessageSquare, ChevronRight, 
  Settings, LogOut, Award, BarChart3, Bookmark, Activity
} from 'lucide-react'; 

const MENU_ITEMS = [
  { id: 'portfolio', icon: <FolderOpen size={18} />, label: "My Portfolio", path: "/mypage/portfolio" },
  { id: 'likes', icon: <Heart size={18} />, label: "Liked Posts", path: "/mypage/likes", color: "group-hover:text-cyan-400" },
  { id: 'posts', icon: <MessageSquare size={18} />, label: "My Stories", path: "/mypage/stories" },
];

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
  const dispatch = useDispatch();
  
  // 통합된 auth 슬라이스에서 정보를 가져옴
  const { nickname, profileImage, email } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(setLogout());
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userInfo');
    navigate('/');
  };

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
        
        {/* Sidebar */}
        <aside className="w-full lg:w-80 shrink-0 flex">
          <motion.div variants={itemVariants} className="w-full p-8 rounded-[2.5rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.1)] flex flex-col h-full">
            <div className="flex flex-col items-center mb-10">
              <div className="w-28 h-28 rounded-full p-1 border border-white/10 mb-6 relative group cursor-pointer overflow-hidden shadow-inner">
                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-cyan-500 to-sky-500 opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
                <img 
                  src={profileImage || "/images/cat_mascot.png"} 
                  alt="Profile" 
                  className="w-full h-full object-cover rounded-full bg-zinc-900 relative z-10" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/cat_mascot.png";
                  }}
                />
              </div>
              <div className="text-center">
                <h2 className="text-3xl font-black italic tracking-tighter uppercase text-white mb-1">{nickname || 'User'}</h2>
                <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-widest text-cyan-400 uppercase shadow-lg">
                  {email || 'MEMBER'}
                </span>
              </div>
            </div>

            <nav className="space-y-1 mb-10">
              {MENU_ITEMS.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className="flex items-center gap-4 w-full p-4 rounded-2xl transition-all group hover:bg-white/5 border border-transparent hover:border-white/5"
                >
                  <span className={`text-zinc-500 transition-colors ${item.color || 'group-hover:text-white'}`}>{item.icon}</span>
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 group-hover:text-white transition-colors">
                    {item.label}
                  </span>
                </button>
              ))}
            </nav>

            <div className="mt-auto pt-6 border-t border-white/5 space-y-2">
              <button 
                onClick={() => navigate('/mypage/settings')}
                className="flex items-center gap-3 w-full p-4 rounded-2xl text-zinc-400 hover:text-white hover:bg-white/5 transition-all text-sm font-bold tracking-tight group"
              >
                <Settings size={18} className="group-hover:rotate-45 transition-transform" />
                Account Settings
              </button>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full p-4 rounded-2xl text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all text-sm font-bold tracking-tight"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </motion.div>
        </aside>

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

/* --- SUB COMPONENTS --- */

const StatCard = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: string }) => (
  <div className="p-6 rounded-[2rem] border border-white/5 bg-white/[0.02] backdrop-blur-md">
    <div className={`mb-3 ${color}`}>{icon}</div>
    <div className="text-2xl font-black italic tracking-tighter text-white uppercase">{value}</div>
    <div className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">{label}</div>
  </div>
);

const ContentCard = ({ title, description, onClick, color, accent }: any) => (
  <button 
    onClick={onClick}
    className={`group relative w-full text-left p-10 rounded-[2.5rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl hover:bg-white/[0.06] transition-all overflow-hidden ${color} border-l-0 hover:border-l-[6px] shadow-[0_10px_30px_-15px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.05)]`}
  >
    <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] to-transparent pointer-events-none" />
    <div className="relative z-10 flex justify-between items-center">
      <div>
        <h4 className={`text-3xl font-black italic tracking-tighter uppercase mb-3 transition-colors ${accent} group-hover:text-white`}>
          {title}
        </h4>
        <p className="text-base text-zinc-500 font-medium group-hover:text-zinc-300 transition-colors max-w-lg leading-relaxed">
          {description}
        </p>
      </div>
      <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-black/40 group-hover:bg-white group-hover:text-black transition-all shadow-xl group-hover:scale-110">
        <ChevronRight size={24} />
      </div>
    </div>
  </button>
);

export default MyPage;