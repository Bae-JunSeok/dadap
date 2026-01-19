import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, User, LogOut } from 'lucide-react';

interface Props {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const MainSlider: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const handleNav = (path: string) => {
    navigate(path);
    setIsOpen(false); // 이동 시 사이드바 닫기
  };

  const MENU = [
    { index: '/01', title: 'HOME', path: '/', items: ['Dashboard'] },
    { index: '/02', title: '학습페이지', path: '/', items: ['OS (운영체제)', 'DS (자료구조)', 'DB (데이터베이스)', 'NW (네트워크)'] },
    { index: '/03', title: '면접학습', path: '/', items: ['서류 기반 AI 면접', 'CS 기술 면접'] },
  ];

  return (
    <>
      {/* 1. 배경 오버레이 (Z-index 110으로 상향) */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] transition-opacity duration-500 
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* 2. 우측 사이드바 (Z-index 120으로 상향) */}
      <aside 
        className={`fixed top-0 right-0 h-full w-[300px] bg-[#0A0A0A] border-l border-white/10 z-[120] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`} // 우측 슬라이드 방향 수정
      >
        <div className="flex flex-col h-full py-16 px-10">
          
          {/* 헤더: 로고 및 닫기 버튼 */}
          <div className="flex items-center justify-between mb-20">
            <h2 
              className="text-xl font-black italic tracking-tighter text-white cursor-pointer"
              onClick={() => handleNav('/')}
            >
              HARD_CS
            </h2>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-white/20 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* 메인 메뉴 영역 */}
          <nav className="flex-1 space-y-12 overflow-y-auto scrollbar-hide">
            {MENU.map((group) => (
              <div key={group.index} className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-indigo-500">{group.index}</span>
                  <span className="text-[10px] font-black text-white/40 tracking-widest uppercase">{group.title}</span>
                </div>
                <ul className="space-y-3 pl-4">
                  {group.items.map((item, i) => (
                    <li 
                      key={i} 
                      onClick={() => handleNav(group.path)}
                      className="text-sm font-bold text-white/60 hover:text-indigo-400 cursor-pointer transition-colors flex items-center gap-2 group/item"
                    >
                      <div className="w-1 h-1 rounded-full bg-white/10 group-hover/item:bg-indigo-500 transition-colors" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* 하단 푸터 영역: 유저 정보 및 로그아웃 */}
          <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => handleNav('/mypage')}
            >
              <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center text-white/40 group-hover:bg-white/10 group-hover:text-white transition-all">
                <User size={14} />
              </div>
              <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">재각님</span>
            </div>
            
            <button 
              onClick={() => handleNav('/login')}
              aria-label="Logout"
              className="text-white/20 hover:text-rose-500 transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default MainSlider;