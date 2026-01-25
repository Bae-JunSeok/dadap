import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen } from 'lucide-react'; // Import icons
import Starter from './Starter';
import Studylog from './Studylog';

const tabs = [
  { id: 'starter', label: 'AI 면접 시작하기' },
  { id: 'studylog', label: '나의 학습 기록' },
];

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const [direction, setDirection] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);

  const handleTabClick = (tabId: string) => {
    const currentIndex = tabs.findIndex(tab => tab.id === activeTab);
    const nextIndex = tabs.findIndex(tab => tab.id === tabId);
    setDirection(nextIndex > currentIndex ? 1 : -1);
    setActiveTab(tabId);
  };

  useEffect(() => {
    const navNode = navRef.current;
    if (navNode) {
      const activeElement = navNode.querySelector(`[data-active="true"]`) as HTMLElement;
      if (activeElement) {
        const navRect = navNode.getBoundingClientRect();
        const activeRect = activeElement.getBoundingClientRect();
        const scrollOffset = activeRect.left - navRect.left - (navRect.width / 2) + (activeRect.width / 2);
        
        navNode.scrollTo({
          left: navNode.scrollLeft + scrollOffset,
          behavior: 'smooth',
        });
      }
    }
  }, [activeTab]);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
    }),
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* 1. Simple Tab Header */}
      <nav className="relative flex items-center justify-start mb-6">
        <div className="flex gap-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`
                relative px-5 py-3 text-sm font-bold rounded-xl transition-all duration-200 flex items-center gap-2
                ${activeTab === tab.id ? 'text-white bg-white/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}
              `}
            >
              {tab.id === 'starter' && <Sparkles size={16} strokeWidth={2.5} />}
              {tab.id === 'studylog' && <BookOpen size={16} strokeWidth={2.5} />}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 2. View Area - 3D Glassmorphism Panel */}
      <div className="flex-1 relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/[0.03] shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_20px_40px_-20px_rgba(0,0,0,0.5)]">
        {/* Top Highlight for 3D effect */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50" />
        
        {/* Removed 'overflow-y-auto' and 'p-8' from here. 
            Let children (Starter, Studylog) handle their own layout/scroll. */}
        <div className="absolute inset-0">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={activeTab}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="w-full h-full"
            >
              {activeTab === 'starter' && (
                <div className="w-full h-full overflow-y-auto p-8 custom-scrollbar">
                  <Starter />
                </div>
              )}
              {activeTab === 'studylog' && (
                <div className="w-full h-full overflow-hidden">
                  <Studylog />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #000; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
      `}</style>
    </div>
  );
};

export default Dashboard;