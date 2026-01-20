import React from 'react';
import Logo from './Logo';

interface GlobalNavigationProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const GlobalNavigation: React.FC<GlobalNavigationProps> = ({ isOpen, setIsOpen }) => {
  return (
    <nav className="fixed top-0 left-0 w-full z-[100] flex flex-row items-center justify-between p-8 pointer-events-none">
      
      {/* 분리된 로고 컴포넌트 사용 */}
      <Logo className="hover:text-zinc-400" />

      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-black/40 border border-white/10 hover:bg-white/10 transition-all rounded-md group pointer-events-auto"
        >
          <div className="space-y-1.5">
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors" />
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors" />
            <div className="w-4 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors ml-auto" />
          </div>
        </button>
      )}
    </nav>
  );
};

export default GlobalNavigation;