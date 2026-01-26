import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { X, User, LogOut, Home, BookOpen, Mic, Info } from 'lucide-react'; // 아이콘 추가
import Logo from './Logo';
import type { RootState } from '../../redux/store';
import { setLogout } from '../../redux/slices/authSlice';

interface Props {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const SideNavigation: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // 통합된 auth 슬라이스에서 정보를 가져옴
  const { isLoggedIn, nickname, profileImage } = useSelector((state: RootState) => state.auth);

  const handleNav = (path: string, category?: string) => {
    const fullPath = category ? `${path}/${category.toLowerCase()}` : path;
    navigate(fullPath);
    setIsOpen(false);
  };

  const handleLogout = () => {
    dispatch(setLogout());
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userInfo');
    setIsOpen(false);
    navigate('/');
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
      {/* 1. 트리거: 햄버거 버튼 (Header에 노출됨) - 이 부분은 Header.tsx에서 관리해야 함. SideNavigation에서는 제거 */}

      {/* 2. 배경 오버레이 (Z-index Header보다 높게) */}
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-[205] transition-opacity duration-500 pointer-events-auto
          ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* 3. 좌측 사이드바 본체 (Z-index Header보다 높게) */}
      <aside 
        className={`fixed top-0 left-0 h-full w-[360px] bg-[#0A0A0A] backdrop-blur-3xl border-r border-white/20 z-[210] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] pointer-events-auto shadow-[20px_0_50px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(255,255,255,0.05)] flex flex-col
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* 사이드바 헤더 */}
        <div className="flex items-center justify-between py-6 px-10 border-b border-white/5 bg-white/[0.01]">
          <Logo />
          <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"><X size={20} /></button>
        </div>

        {/* 메뉴 리스트 */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide py-6 px-8 space-y-8 bg-transparent">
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
        <div className="py-6 px-8 border-t border-white/5 bg-white/[0.01]">
          {isLoggedIn ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 cursor-pointer group" onClick={() => handleNav('/mypage')}>
                <div className="w-12 h-12 rounded-full bg-zinc-800/50 border border-white/10 flex items-center justify-center overflow-hidden group-hover:border-indigo-500 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all backdrop-blur-sm">
                  <img 
                    src={profileImage || "/images/cat_mascot.png"} 
                    alt="User" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/images/cat_mascot.png";
                    }}
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                    {nickname || 'User'}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-medium tracking-wider uppercase">
                    MEMBER
                  </p>
                </div>
              </div>
              <button onClick={handleLogout} className="text-zinc-600 hover:text-rose-500 transition-colors p-2 hover:bg-white/5 rounded-lg backdrop-blur-sm" title="Logout">
                  <LogOut size={20} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => handleNav('/login')}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black tracking-widest uppercase text-xs transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-[0.98]"
            >
              Sign In
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default SideNavigation;