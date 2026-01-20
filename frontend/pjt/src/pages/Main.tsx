import React, { useState } from 'react';
import MainSlider from '../components/MainSlider';
import GlobalNavigation from '../components/GlobalNavigation';
import Starter from '../components/Starter';
import Slider from '../components/FrostedCard';
import Studylog from '../components/Studylog';

/**
 * Main 페이지: 메인 서비스 소개 및 스냅 스크롤 섹션 구성
 */
const Main: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="relative h-full w-full">
      {/* 1. 이 페이지에서만 사용하는 내비게이션 및 사이드바 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />
      <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 2. 스냅 스크롤 콘텐츠 영역 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Starter />
        </section>
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Slider />
        </section>
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Studylog />
        </section>
      </main>
    </div>
  );
};

export default Main;