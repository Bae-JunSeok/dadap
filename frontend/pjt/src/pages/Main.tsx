import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom'; // Header 컴포넌트 내부로 이동했을 것이므로 제거
import Header from '../components/Header/Header'; // 분리된 헤더 컴포넌트 사용
import MainSlider from '../components/MainSlider';
import Starter from '../components/Starter';
import FrostedCard from '../components/FrostedCard';
import Studylog from '../components/Studylog';

const Main: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="relative h-full w-full bg-black overflow-hidden flex flex-col">
      
      {/* 1. 최상위 레이어드 헤더 (컴포넌트로 교체됨) */}
      <Header isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 2. 사이드바 인터페이스 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 3. 메인 콘텐츠 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        {/* 섹션 1: Starter */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Starter />
        </section>

        {/* 섹션 2: 서비스 소개 (FrostedCard) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <FrostedCard />
        </section>

        {/* 섹션 3: 학습 로그 (Studylog) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Studylog />
        </section>
      </main>
    </div>
  );
};

export default Main;