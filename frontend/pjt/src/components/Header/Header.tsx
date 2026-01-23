import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from './Logo';
import SideNavigation from './SideNavigation';

interface HeaderProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  isChatVisible: boolean; 
  setIsChatVisible: (val: boolean) => void; 
  isInterviewPage: boolean;
}

const Header: React.FC<HeaderProps> = ({ isOpen, setIsOpen, isInterviewPage }) => {
  const navigate = useNavigate();

  // 인터뷰 페이지에서는 헤더 숨김
  if (isInterviewPage) {
    return null;
  }

  const headerClasses = `fixed top-0 left-0 w-full px-12 py-6 flex justify-between items-center z-[200] bg-black`;
  const isLoggedIn = true; // Mock Auth State

  return (
    <header className={headerClasses}>
      {/* Left: Sidebar Trigger & Logo */}
      <div className="flex items-center gap-6 pointer-events-auto">
        
        {/* [수정됨] 햄버거 버튼 */}
        <button 
          onClick={() => setIsOpen(true)}
          // 변경사항: w-14 h-14 p-3 -> w-11 h-11 p-2 (상자 크기 축소)
          className="group w-11 h-11 p-2 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-[#3b82f6]/30 transition-all duration-300 rounded-xl pointer-events-auto backdrop-blur-md flex flex-col justify-center items-center gap-[5px]"
        >
           {/* 첫 번째 줄 */}
           <span className="w-3.5 h-[2px] bg-white rounded-full group-hover:w-7 group-hover:bg-[#3b82f6] transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]"></span>
           
           {/* 두 번째 줄 */}
           <span className="w-3.5 h-[2px] bg-white rounded-full group-hover:w-7 group-hover:bg-[#3b82f6] transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] delay-75"></span>
           
           {/* 세 번째 줄 */}
           <span className="w-3.5 h-[2px] bg-white rounded-full group-hover:w-7 group-hover:bg-[#3b82f6] transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] delay-150"></span>
        </button>

        <SideNavigation isOpen={isOpen} setIsOpen={setIsOpen} />
        
        <Logo className="text-white text-3xl" />
      </div>

      {/* Center: About Link */}
      <button 
        onClick={() => navigate('/about')}
        className="absolute left-1/2 -translate-x-1/2 pointer-events-auto text-sm font-black italic uppercase tracking-widest text-white/70 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] transition-all group"
      >
        <span className="group-hover:text-[#3b82f6] transition-colors">What is</span> DADAP?
      </button>

      {/* Right: Auth Navigation */}
      <div className="flex items-center gap-6 pointer-events-auto">
        {isLoggedIn ? (
          <button 
            onClick={() => navigate('/mypage')}
            className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 overflow-hidden hover:border-[#3b82f6] hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all group"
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