import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 컴포넌트 임포트
import Logo from '../components/Logo';
import MainSlider from '../components/MainSlider';
import GlobalNavigation from '../components/GlobalNavigation';
import Starter from '../components/Starter';
import FrostedCard from '../components/FrostedCard'; // Slider에서 명칭 변경
import Studylog from '../components/Studylog';

const Main: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  return (
    <div className="relative h-full w-full bg-black overflow-hidden flex flex-col">
      
      {/* 1. 최상위 레이어드 헤더: pointer-events-none으로 배경 스크롤 방해 금지 */}
      <header className="fixed top-0 left-0 w-full z-[150] px-12 py-10 flex justify-between items-start pointer-events-none">
        
        {/* [좌측 끝] 로고 영역 */}
        <div className="pointer-events-auto">
          <Logo className="text-white text-4xl" />
        </div>

        {/* [우측 끝 그룹] 햄버거 버튼과 그 아래 인증 버튼 수직 정렬 */}
        <div className="flex flex-col items-end gap-6 pointer-events-auto">
          
          {/* (1층) 최상단 우측 끝: GlobalNavigation (햄버거 버튼) */}
          <div className="flex justify-end">
            <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />
          </div>

          {/* (2층) 햄버거 버튼 바로 하단: 로그인 / 회원가입 */}
          <nav className="flex items-center gap-8 mr-2">
            <button 
              onClick={() => navigate('/login')}
              className="text-xs font-black text-zinc-500 hover:text-white transition-all uppercase tracking-[0.2em]"
            >
              Login
            </button>
            <button 
              onClick={() => navigate('/signup')}
              className="px-8 py-3 bg-white text-black text-xs font-black rounded-full hover:bg-zinc-200 transition-all uppercase tracking-[0.15em] shadow-[0_10px_40px_rgba(255,255,255,0.1)]"
            >
              Sign Up
            </button>
          </nav>
        </div>
      </header>

      {/* 2. 사이드바 인터페이스 (오른쪽에서 나타남) */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 3. 메인 콘텐츠 (스냅 스크롤 섹션) */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        
        {/* 섹션 1: 시작 화면 */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Starter />
        </section>

        {/* 섹션 2: 서비스 소개 (FrostedCard 명칭 적용) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <FrostedCard />
        </section>

        {/* 섹션 3: 학습 로그 */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Studylog />
        </section>

      </main>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Main;