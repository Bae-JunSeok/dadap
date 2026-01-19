import React from 'react';
import { X, User, LogOut } from 'lucide-react';

interface Props {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const MainSlider: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const MENU = [
    { index: '/01', title: 'HOME', items: ['Dashboard'] },
    { index: '/02', title: '학습페이지', items: ['OS (운영체제)', 'DS (자료구조)', 'DB (데이터베이스)', 'NW (네트워크)'] },
    { index: '/03', title: '면접학습', items: ['서류 기반 AI 면접', 'CS 기술 면접'] },
  ];

  return (
    <>
      {/* 1. 배경 어두운 막 (Backdrop) */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[80] transition-opacity duration-500 
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* 2. 슬라이딩 사이드바 */}
      <aside 
        className={`fixed top-0 left-0 h-full w-[300px] bg-[#0A0A0A] border-r border-white/10 z-[90] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex flex-col h-full py-16 px-10">
          <div className="flex items-center justify-between mb-20">
            <h2 className="text-xl font-black italic tracking-tighter text-white">HARD_CS</h2>
            <button onClick={() => setIsOpen(false)} className="text-white/20 hover:text-white"><X size={20} /></button>
          </div>

          <nav className="flex-1 space-y-12 overflow-y-auto">
            {MENU.map((group) => (
              <div key={group.index} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-indigo-500">{group.index}</span>
                  <span className="text-[10px] font-black text-white/40 tracking-widest uppercase">{group.title}</span>
                </div>
                <ul className="space-y-3 pl-4">
                  {group.items.map((item, i) => (
                    <li key={i} className="text-sm font-bold text-white/60 hover:text-indigo-400 cursor-pointer transition-colors flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-white/10" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-white/40"><User size={14} /></div>
              <span className="text-xs font-bold text-white">재각님</span>
            </div>
            <LogOut size={16} className="text-white/20 hover:text-rose-500 cursor-pointer" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default MainSlider;