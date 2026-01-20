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

const Header: React.FC<HeaderProps> = ({ isOpen, setIsOpen, isChatVisible, setIsChatVisible, isInterviewPage }) => {
  const navigate = useNavigate();

  // If it's an interview page, hide the header completely
  if (isInterviewPage) {
    return null;
  }

  const headerClasses = `absolute top-0 left-0 w-full px-12 py-10 flex justify-between items-start pointer-events-none z-[200]`;

  return (
    <header className={headerClasses}>
      <div className="pointer-events-auto">
        <Logo className="text-white text-3xl" />
      </div>

      <div className="flex flex-col items-end gap-6 pointer-events-auto">
        <SideNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

        <nav className="flex items-center gap-8 mt-1">
          <button 
            onClick={() => setIsChatVisible(!isChatVisible)}
            className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all px-5 py-2.5 rounded-full border ${
              isChatVisible 
                ? 'text-zinc-500 border-white/10 hover:text-white hover:border-white/30' 
                : 'text-white border-indigo-500 bg-indigo-600 shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:bg-indigo-500 animate-pulse'
            }`}
          >
            {isChatVisible ? 'Hide AI Assistant' : 'Show AI Assistant'}
          </button>

          <button 
            onClick={() => navigate('/login')} 
            className="text-[10px] font-black text-zinc-500 hover:text-white transition-all uppercase tracking-[0.2em]"
          >
            Login
          </button>
          
          <button 
            onClick={() => navigate('/signup')} 
            className="px-8 py-2.5 bg-white text-black text-[10px] font-black rounded-full hover:bg-zinc-200 transition-all uppercase tracking-[0.15em] shadow-lg active:scale-95"
          >
            Sign Up
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;