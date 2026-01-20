import React from 'react';
// Main 페이지 전용 섹션들: 정리된 디렉토리 경로 반영
import Starter from '../components/Main/Starter';
import FrostedCard from '../components/Main/FrostedCard';
import Studylog from '../components/Main/Studylog';

const Main: React.FC = () => {
  return (
    // MainLayout의 Outlet 위치에 렌더링되므로 fixed 요소 없이 본문 구조만 유지
    <div className="h-full w-full bg-black">
      
      {/* 메인 콘텐츠 스냅 스크롤 컨테이너 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        
        {/* 섹션 1: Starter (히어로 섹션) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center relative">
          <Starter />
        </section>

        {/* 섹션 2: FrostedCard (서비스 소개) */}
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <FrostedCard />
        </section>

        {/* 섹션 3: Studylog (학습 로그) */}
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