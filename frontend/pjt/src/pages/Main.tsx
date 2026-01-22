import React from 'react';
// Main 페이지 전용 섹션들: 정리된 디렉토리 경로 반영
import Starter from '../components/Main/Starter';
import FrostedCard from '../components/Main/FrostedCard';
import Studylog from '../components/Main/Studylog';

const Main: React.FC = () => {
  return (
    // MainLayout의 Outlet 위치에 렌더링되므로 fixed 요소 없이 본문 구조만 유지
    <div className="w-full bg-[#050505] flex flex-col">
      
      {/* 섹션 1: Starter & Studylog (히어로 섹션) */}
      <section className="h-[100dvh] w-full flex-shrink-0 snap-start flex flex-col md:flex-row items-stretch justify-center relative pt-32 p-4 gap-4">
        <div className="w-full md:w-[45%] flex justify-center">
          <Starter />
        </div>
        <div className="w-full md:w-[55%] flex justify-center">
          <Studylog />
        </div>
      </section>

      {/* 섹션 2: FrostedCard (3D 아카이브) */}
      <section className="h-[100dvh] w-full flex-shrink-0 snap-start flex items-center justify-center">
        <FrostedCard />
      </section>

    </div>
  );
};

export default Main;