import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Header/Logo';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  return (
    // ★ 수정됨: py-8 -> py-4 (상하 높이 축소)
    <footer className="w-full bg-black border-t border-white/5 py-4 px-8 relative overflow-hidden flex-shrink-0 z-50">
      
      {/* ★ 수정됨: gap-6 -> gap-4 (요소 간 간격 축소) */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        
        {/* 1. Left: Brand & Social */}
        <div className="flex items-center gap-6 scale-90 md:scale-100 origin-left">
          <Logo className="text-xl text-white" />
          <div className="hidden md:block w-px h-4 bg-white/10" />
          <p className="hidden md:block text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
            AI-Powered Solution
          </p>
        </div>

        {/* 2. Center: Links (Horizontal) */}
        <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide py-1">
          <FooterLink onClick={() => navigate('/about')} label="About" />
          <FooterLink onClick={() => navigate('/interview')} label="Interview" />
          <FooterLink onClick={() => navigate('/study')} label="Archive" />
          <FooterLink onClick={() => navigate('/support/contact')} label="Contact" />
        </div>

        {/* 3. Right: Copyright */}
        <p className="text-[10px] text-zinc-600 font-mono font-medium">
          © 2026 DADAP.
        </p>
      </div>
    </footer>
  );
};

// 작은 컴포넌트들 분리
const FooterLink = ({ onClick, label }: { onClick: () => void, label: string }) => (
  <button 
    onClick={onClick} 
    className="text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors"
  >
    {label}
  </button>
);

export default Footer;