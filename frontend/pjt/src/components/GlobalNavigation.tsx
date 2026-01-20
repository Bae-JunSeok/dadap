import React from 'react';

interface GlobalNavigationProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const GlobalNavigation: React.FC<GlobalNavigationProps> = ({ isOpen, setIsOpen }) => {
  return (
    /* [수정] fixed, top-0, left-0, w-full, p-8을 모두 제거했습니다. */
    <nav className="z-[100] flex items-center justify-end pointer-events-none">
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