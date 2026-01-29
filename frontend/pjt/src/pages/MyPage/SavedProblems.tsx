import React from 'react';
import { motion } from 'framer-motion';
import MyPageHeader from '../../components/MyPage/MyPageHeader';

const SavedProblems: React.FC = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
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
        showDot={false}
      />
          
      <motion.div 
        variants={{
          hidden: { opacity: 0, y: 20 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
        }}
        className="p-12 rounded-3xl border border-white/10 bg-white/[0.02] backdrop-blur-2xl text-center"
      >
        <p className="text-zinc-400">저장된 문제 목록 기능은 현재 준비 중입니다.</p>
      </motion.div>
    </motion.div>
  );
};

export default SavedProblems;