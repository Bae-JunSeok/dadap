import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MyPortfolio: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative flex flex-col w-full min-h-screen bg-black text-white font-sans overflow-x-hidden pt-32 pb-20">
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative z-10 w-full max-w-5xl mx-auto px-6"
      >
        <motion.button 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => navigate('/mypage')}
            className="flex items-center gap-3 text-zinc-400 hover:text-white transition-all w-fit group px-4 py-2 rounded-full border border-white/10 bg-white/[0.03] hover:bg-white/5 backdrop-blur-sm mb-8"
        >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-xs font-bold tracking-widest uppercase">My Page</span>
        </motion.button>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-5xl md:text-6xl font-black text-white tracking-tighter uppercase mb-12"
        >
          My Portfolio
        </motion.h1>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="p-12 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl text-center"
        >
          <p className="text-zinc-400">포트폴리오 관리 기능은 현재 준비 중입니다.</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default MyPortfolio;
