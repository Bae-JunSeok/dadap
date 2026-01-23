import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
    <div className="w-full h-full flex flex-col bg-black rounded-2xl overflow-hidden border border-gray-800">
      {/* 1. Index Navigation */}
      <nav className="relative border-b border-gray-800">
        <div ref={navRef} className="flex overflow-x-auto scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              data-active={activeTab === tab.id}
              className="relative shrink-0 px-6 py-4 text-sm font-bold transition-colors text-gray-400 hover:text-white"
            >
              {activeTab === tab.id && <motion.div layoutId="underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-white" />}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 2. View Area */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={activeTab}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'tween', duration: 0.3, ease: 'easeInOut' }}
            className="absolute top-0 left-0 w-full h-full"
          >
            {activeTab === 'starter' && <Starter />}
            {activeTab === 'studylog' && <Studylog />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;
