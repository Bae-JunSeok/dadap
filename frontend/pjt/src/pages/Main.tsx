import React, { useState } from 'react';
// 컴포넌트 경로 확인
import Logo from '../components/Logo';
import MainSlider from '../components/MainSlider';
import GlobalNavigation from '../components/GlobalNavigation';
import Starter from '../components/Starter';
import Slider from '../components/FrostedCard';
import Studylog from '../components/Studylog';

/**
 * Main 페이지 컴포넌트: 전역 레이아웃 요소 통합
 */
const Main: React.FC = () => {
  // 사이드바 개폐 상태 관리
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      
      {/* 1. 최상위 레이아웃 요소 */}
      {/* 사이드바 메뉴 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />
      
      {/* 전역 내비게이션 (로고 및 햄버거 버튼 통합형) */}
      <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 별도의 로고 배치가 필요한 경우를 위한 로고 컴포넌트 (GlobalNavigation 내부에 포함되지 않은 경우 사용) */}
      {/* <div className="fixed top-8 left-8 z-[110]">
        <Logo className="text-white" />
      </div> */}

      {/* 2. 메인 콘텐츠: 스냅 스크롤 적용 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        
        {/* 섹션 1: 시작 화면 (Starter) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          {/* Starter 내부의 중복된 GlobalNavigation/MainSlider는 제거하는 것을 권장합니다 */}
          <Starter />
        </section>

        {/* 섹션 2: 서비스 소개 카드 (FrostedCard) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Slider />
        </section>

        {/* 섹션 3: 학습 로그 (Studylog) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Studylog />
        </section>

      </main>

      {/* 페이지 내부 전용 스타일: 스크롤바 숨김 */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Main;