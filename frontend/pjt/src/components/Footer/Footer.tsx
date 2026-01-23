import React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../Header/Logo';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  return (
    <footer className="w-full bg-[#050505] border-t border-white/5 py-8 px-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 relative z-10">
        
        {/* 1. Brand Section */}
        <div className="col-span-1 md:col-span-1 space-y-4">
          <Logo className="text-3xl text-white" />
          <p className="text-zinc-500 text-sm leading-relaxed font-medium">
            Empowering developers with AI-driven interview preparation and knowledge archiving.
          </p>
          <div className="flex gap-4 pt-4">
            <SocialIcon label="GH" />
            <SocialIcon label="LN" />
            <SocialIcon label="IG" />
          </div>
        </div>

        {/* 2. Links Section */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-8">
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Service</h4>
            <ul className="space-y-2">
              <FooterLink label="What is DADAP?" onClick={() => navigate('/about')} />
              <FooterLink label="Interview Practice" onClick={() => navigate('/interview')} />
              <FooterLink label="CS Study Archive" onClick={() => navigate('/study')} />
              <FooterLink label="My Portfolio" onClick={() => navigate('/mypage')} />
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-white font-bold uppercase tracking-widest text-xs">Support</h4>
            <ul className="space-y-2">
              <FooterLink label="Guide / FAQ" onClick={() => navigate('/support/guide')} />
              <FooterLink label="Contact Us" onClick={() => navigate('/support/contact')} />
              {/* ✅ 수정됨: 클릭 시 개인정보 처리방침 페이지로 이동 */}
              <FooterLink label="Privacy Policy" onClick={() => navigate('/support/privacy')} />
            </ul>
          </div>
        </div>

        {/* 3. Newsletter / Contact */}
        <div className="col-span-1 space-y-4">
          <h4 className="text-white font-bold uppercase tracking-widest text-xs">Stay Updated</h4>
          <div className="flex flex-col gap-3">
            <input 
              type="email" 
              placeholder="ENTER YOUR EMAIL" 
              className="w-full bg-white/5 border border-white/10 rounded-3xl px-4 py-3 text-xs font-bold text-white placeholder-zinc-600 focus:border-indigo-500 focus:bg-white/10 transition-all outline-none"
            />
            <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest py-3 rounded-3xl transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)]">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
        <p>© 2026 DADAP. All rights reserved.</p>
        <p>Designed by S14P11D203</p>
      </div>
    </footer>
  );
};

const FooterLink = ({ label, onClick }: { label: string; onClick?: () => void }) => (
  <li>
    <button 
      onClick={onClick}
      className="text-zinc-500 hover:text-white text-sm font-medium transition-colors text-left"
    >
      {label}
    </button>
  </li>
);

const SocialIcon = ({ label }: { label: string }) => (
  <button className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-zinc-400 hover:text-white hover:border-white/30 hover:bg-white/10 transition-all">
    {label}
  </button>
);

export default Footer;