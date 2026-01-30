import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  FolderOpen, Heart, MessageSquare, Settings, LogOut 
} from 'lucide-react'; 
import type { RootState } from '../../redux/store';
import { setLogout } from '../../redux/slices/authSlice';

const MENU_ITEMS = [
  { id: 'docs', icon: <FolderOpen size={18} />, label: "Docs", path: "/mypage/docs" },
  { id: 'likes', icon: <Heart size={18} />, label: "Liked Posts", path: "/mypage/likes", color: "group-hover:text-cyan-400" },
  { id: 'posts', icon: <MessageSquare size={18} />, label: "My Stories", path: "/mypage/stories" },
];

const MyPageSidebar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { nickname, profileImage, email } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(setLogout());
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userInfo');
    navigate('/');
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
    <aside className="w-full lg:w-80 shrink-0 flex">
      <motion.div 
        variants={itemVariants} 
        initial="hidden"
        animate="visible"
        className="w-full p-8 rounded-[2.5rem] border border-white/10 bg-white/[0.03] backdrop-blur-3xl shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.1)] flex flex-col h-full"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-28 h-28 rounded-full p-1 border border-white/10 mb-6 relative group cursor-pointer overflow-hidden shadow-inner">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 via-emerald-600 to-cyan-400 opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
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
  );
};

export default MyPageSidebar;
