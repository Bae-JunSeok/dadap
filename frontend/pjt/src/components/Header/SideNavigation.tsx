import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, User, LogOut, Home, BookOpen, Mic, Info } from 'lucide-react'; // 아이콘 추가

interface Props {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const SideNavigation: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();

  const handleNav = (path: string, category?: string) => {
    const fullPath = category ? `${path}/${category.toLowerCase()}` : path;
    navigate(fullPath);
    setIsOpen(false);
  };

  const MENU = [
    { index: '01', title: 'HOME', path: '/', icon: <Home size={18} />, items: ['Dashboard'] },
    { index: '02', title: 'ABOUT', path: '/about', icon: <Info size={18} />, items: ['Service Intro'] },
    { index: '03', title: 'STUDY', path: '/study', icon: <BookOpen size={18} />, items: ['DB', 'OS', 'DSA', 'FE', 'BE', 'NW'] },
    { index: '04', title: 'INTERVIEW', path: '/interview', icon: <Mic size={18} />, items: ['AI Mock Interview', 'CS Technical Interview'] },
    { index: '05', title: 'MY PAGE', path: '/mypage', icon: <User size={18} />, items: ['Portfolio', 'History'] },
  ];

  return (
    <>
      {/* 1. 트리거: 햄버거 버튼 (Header에 노출됨) */}
      {!isOpen && (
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
      )}

      {/* 2. 배경 오버레이 (Z-index 60) */}
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] transition-opacity duration-500 pointer-events-auto
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* 3. 좌측 사이드바 본체 (Z-index 70) */}
      <aside 
        className={`fixed top-0 left-0 h-full w-[360px] bg-[#0A0A0A]/60 backdrop-blur-3xl border-r border-white/20 z-[70] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] pointer-events-auto shadow-[20px_0_50px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(255,255,255,0.05)] flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* 사이드바 헤더 */}
        <div className="flex items-center justify-between p-10 border-b border-white/5 bg-white/[0.01]">
          <h2 onClick={() => handleNav('/')} className="text-3xl font-black italic text-white cursor-pointer uppercase tracking-tighter hover:text-indigo-400 transition-colors drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">DADAP</h2>
          <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"><X size={20} /></button>
        </div>

        {/* 메뉴 리스트 */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide py-10 px-8 space-y-12 bg-transparent">
          {MENU.map((group) => (
            <div key={group.index} className="space-y-6">
              <div className="flex items-center gap-4 text-white/50 group-hover:text-white transition-colors">
                <span className="text-xs font-black text-indigo-500 tracking-widest drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">{group.index}</span>
                <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
                <div 
                  className="flex items-center gap-2 text-white/80 cursor-pointer"
                  onClick={() => {
                    if (group.title === 'STUDY') {
                      handleNav('/study/category', 'all');
                    } else {
                      handleNav(group.path);
                    }
                  }}
                >
                    {group.icon}
                    <span className="text-sm font-black tracking-widest uppercase text-shadow-sm">{group.title}</span>
                </div>
              </div>
              <ul className="space-y-2 pl-12 border-l border-white/5 ml-3">
                {group.items.map((item, i) => (
                  <li
                    key={i}
                    onClick={() => {
                      if (group.title === 'STUDY') {
                        // STUDY의 서브메뉴일 경우 카테고리 경로로 이동
                        handleNav('/study/category', item);
                      } else {
                        // 다른 메뉴는 기존 경로로 이동
                        handleNav(group.path);
                      }
                    }}
                    className="text-base font-medium text-zinc-400 hover:text-white cursor-pointer transition-all flex items-center gap-3 group/item py-1 hover:translate-x-1 hover:bg-white/[0.02] rounded-r-lg pl-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 group-hover/item:bg-indigo-500 group-hover/item:shadow-[0_0_8px_rgba(99,102,241,0.8)] transition-all" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* 하단 프로필 영역 */}
        <div className="p-8 border-t border-white/5 bg-white/[0.01]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 cursor-pointer group" onClick={() => handleNav('/mypage')}>
              <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-white/10 flex items-center justify-center overflow-hidden group-hover:border-indigo-500 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all backdrop-blur-sm">
                 <img src="/images/cat_mascot.png" alt="User" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
              </div>
              <div>
                <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">Choi Jae Gak</p>
                <p className="text-[10px] text-zinc-500 font-medium tracking-wider uppercase">Senior Developer</p>
              </div>
            </div>
            <button onClick={() => handleNav('/login')} className="text-zinc-600 hover:text-rose-500 transition-colors p-2 hover:bg-white/5 rounded-lg backdrop-blur-sm" title="Logout">
                <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideNavigation;