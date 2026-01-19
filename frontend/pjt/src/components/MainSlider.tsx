import React from 'react';
import { Menu, X, Cpu, Database, Globe, Hash, Terminal, User, LogOut } from 'lucide-react';

interface Props {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const MainSlider: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const MENU_DATA = [
    { index: '/01', title: 'HOME', items: [{ label: 'Dashboard' }] },
    { index: '/02', title: '학습페이지', items: [
      { label: 'OS (운영체제)' }, { label: 'DS (자료구조)' }, { label: 'DB (데이터베이스)' }, { label: 'NW (네트워크)' }
    ]},
    { index: '/03', title: '면접학습', items: [
      { label: '서류 기반 면접' }, { label: 'CS 기술 면접' }
    ]},
  ];

  return (
    <>
      {/* 햄버거 버튼: 사이드바가 닫혔을 때만 표시 */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed top-6 left-6 z-[100] p-3 bg-white/10 border border-white/20 text-white rounded-md"
        >
          <Menu size={20} />
        </button>
      )}

      {/* 사이드바 본체 */}
      <aside 
        className={`fixed top-0 left-0 h-full bg-[#080808] border-r border-white/10 z-[90] transition-all duration-500
          ${isOpen ? 'w-[300px] translate-x-0' : 'w-0 -translate-x-full'}`}
      >
        <div className="flex flex-col h-full py-12 px-10 overflow-hidden whitespace-nowrap">
          {/* 로고 영역 */}
          <div className="flex items-center justify-between mb-16">
            <h2 className="text-xl font-black italic tracking-tighter text-white">HARD_CS</h2>
            <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* 내비게이션: 가독성을 위해 텍스트 색상 강화 */}
          <nav className="flex-1 space-y-10">
            {MENU_DATA.map((group) => (
              <div key={group.index} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-indigo-500">{group.index}</span>
                  <span className="text-[10px] font-black text-white/40 tracking-widest uppercase">{group.title}</span>
                </div>
                <ul className="space-y-3 pl-4">
                  {group.items.map((item, i) => (
                    <li key={i} className="text-sm font-medium text-white/60 hover:text-white cursor-pointer transition-colors flex items-center gap-2 group">
                      <div className="w-1 h-1 rounded-full bg-indigo-500/0 group-hover:bg-indigo-500 transition-all" />
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* 하단 사용자 정보 */}
          <div className="mt-auto pt-8 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3 text-white">
              <User size={16} className="text-white/40" />
              <span className="text-xs font-bold">재각님</span>
            </div>
            <LogOut size={16} className="text-white/20 cursor-pointer hover:text-rose-500" />
          </div>
        </div>
      </aside>
    </>
  );
};

export default MainSlider;