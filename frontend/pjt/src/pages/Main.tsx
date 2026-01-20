import React, { useState } from 'react';
// 컴포넌트 경로 확인: pages 폴더 기준 상위 디렉토리 참조
import MainSlider from '../components/MainSlider';
import GlobalNavigation from '../components/GlobalNavigation';
import Starter from '../components/Starter';
import Slider from '../components/FrostedCard';
import Studylog from '../components/Studylog';

/**
 * Main 페이지 컴포넌트
 */
const Main: React.FC = () => {
  // 사이드바 개폐 상태 관리 (페이지 로컬 상태)
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="relative h-full w-full bg-black overflow-hidden">
      
      {/* 1. 내비게이션 레이어: 최상위 Z-index 유지 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />
      <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 2. 메인 콘텐츠: 스냅 스크롤 적용 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        
        {/* 섹션 1: 시작 화면 (Starter) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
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