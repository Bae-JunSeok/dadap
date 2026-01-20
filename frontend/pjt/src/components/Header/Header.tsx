import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Logo';
import GlobalNavigation from '../GlobalNavigation';

interface HeaderProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 w-full z-[150] px-12 py-10 flex justify-between items-start pointer-events-none">
      {/* 좌측 상단: 로고 */}
      <div className="pointer-events-auto">
        <Logo className="text-white text-4xl" />
      </div>

      {/* 우측 상단 수직 그룹 */}
      <div className="flex flex-col items-end gap-6 pointer-events-auto">
        {/* 1계층: 햄버거 버튼 */}
        <div className="flex justify-end">
          <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />
        </div>

        {/* 2계층: 인증 버튼 그룹 */}
        <nav className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/login')}
            className="text-xs font-black text-zinc-500 hover:text-white transition-all uppercase tracking-[0.2em]"
          >
            Login
          </button>
          <button 
            onClick={() => navigate('/signup')}
            className="px-8 py-2.5 bg-white text-black text-xs font-black rounded-full hover:bg-zinc-200 transition-all uppercase tracking-[0.15em] shadow-lg"
          >
            Sign Up
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;