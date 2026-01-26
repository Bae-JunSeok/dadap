import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Header/Logo';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="w-full bg-black border-t border-white/5 py-8 px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        
        {/* 1. Left: Brand & Social */}
        <div className="flex items-center gap-8">
          <Logo className="text-2xl text-white" />
          <div className="hidden md:block w-px h-5 bg-white/10" />
          <p className="hidden md:block text-zinc-500 text-xs font-bold uppercase tracking-widest">
            AI-Powered Solution
          </p>
          <div className="flex gap-3">
            <SocialIcon label="GH" />
            <SocialIcon label="LN" />
          </div>
        </div>

        {/* 2. Center: Links (Horizontal) */}
        <div className="flex items-center gap-8 overflow-x-auto scrollbar-hide">
          <button onClick={() => navigate('/about')} className="text-zinc-500 hover:text-white text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors">About</button>
          <button onClick={() => navigate('/interview')} className="text-zinc-500 hover:text-white text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors">Interview</button>
          <button onClick={() => navigate('/study')} className="text-zinc-500 hover:text-white text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors">Archive</button>
          <button onClick={() => navigate('/support/contact')} className="text-zinc-500 hover:text-white text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors">Contact</button>
        </div>

        {/* 3. Right: Copyright */}
        <p className="text-xs text-zinc-600 font-mono font-medium">
          © 2026 DADAP.
        </p>
      </div>
    </footer>
  );
};

const SocialIcon = ({ label }: { label: string }) => (
  <button className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-zinc-400 hover:text-white hover:border-white/30 hover:bg-white/10 transition-all">
    {label}
  </button>
);

export default Footer;