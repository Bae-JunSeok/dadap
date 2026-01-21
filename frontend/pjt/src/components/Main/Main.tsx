import React from 'react';
// Main 페이지 전용 섹션들: 정리된 디렉토리 경로 반영
import Starter from '../components/Main/Starter';
import FrostedCard from '../components/Main/FrostedCard';
import Studylog from '../components/Main/Studylog';
import ServiceIntro from '../components/Main/ServiceIntro';

const Main: React.FC = () => {
  return (
    // MainLayout의 Outlet 위치에 렌더링되므로 fixed 요소 없이 본문 구조만 유지
    <div className="w-full bg-black flex flex-col snap-y snap-mandatory min-h-screen overflow-y-auto">
      
      {/* 섹션 1: Starter & Studylog (히어로 섹션) */}
      <section className="min-h-screen w-full flex-shrink-0 snap-start flex flex-row items-center justify-center relative p-4 gap-4">
        <div className="w-1/2 flex items-center justify-center">
          <Starter />
        </div>
        <div className="w-1/2 flex items-center justify-center">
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