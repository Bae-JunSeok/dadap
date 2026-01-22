import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from './Logo';
import SideNavigation from './SideNavigation';

interface HeaderProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  isChatVisible: boolean; 
  setIsChatVisible: (val: boolean) => void; 
  isInterviewPage: boolean; // New prop for conditional styling
}

const Header: React.FC<HeaderProps> = ({ isOpen, setIsOpen, isInterviewPage }) => {
  const navigate = useNavigate();

  // If it's an interview page, hide the header completely
  if (isInterviewPage) {
    return null;
  }

  const headerClasses = `fixed top-0 left-0 w-full px-12 py-6 flex justify-between items-center z-[200] bg-transparent`;
  const isLoggedIn = true; // Mock Auth State: Show buttons

  return (
    <header className={headerClasses}>
      {/* Left: Sidebar Trigger & Logo */}
      <div className="flex items-center gap-6 pointer-events-auto">
        {/* Header에서 햄버거 버튼 직접 렌더링 및 SideNavigation 제어 */}
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-white/5 border border-white/10 hover:bg-white/10 transition-all rounded-lg group pointer-events-auto backdrop-blur-md"
        >
          <div className="space-y-1.5">
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors rounded-full" />
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors rounded-full" />
            <div className="w-4 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors ml-auto rounded-full" />
          </div>
        </button>
        <SideNavigation isOpen={isOpen} setIsOpen={setIsOpen} />
        <Logo className="text-white text-3xl" />
      </div>

      {/* Center: About Link */}
      <button 
        onClick={() => navigate('/about')}
        className="absolute left-1/2 -translate-x-1/2 pointer-events-auto text-sm font-black italic uppercase tracking-widest text-white/70 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] transition-all group"
      >
        <span className="group-hover:text-indigo-400 transition-colors">What is</span> DADAP?
      </button>

      {/* Right: Auth Navigation */}
      <div className="flex items-center gap-6 pointer-events-auto">
        {isLoggedIn ? (
          <button 
            onClick={() => navigate('/mypage')}
            className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 overflow-hidden hover:border-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all group"
          >
            <img 
              src="/images/cat_mascot.png" 
              alt="Profile" 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform" 
            />
          </button>
        ) : (
          <nav className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/login')} 
              className="h-10 px-8 py-2.5 bg-white text-black text-[10px] font-black rounded-full hover:bg-zinc-200 transition-all uppercase tracking-[0.15em] shadow-lg active:scale-95 flex items-center justify-center"
            >
              Login
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;