import React, { useState } from 'react';
import Header from '../components/Header/Header'; // 신규 헤더 임포트
import MainSlider from '../components/MainSlider';
import Starter from '../components/Starter';
import FrostedCard from '../components/FrostedCard';
import Studylog from '../components/Studylog';

const Main: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <div className="relative h-full w-full bg-black overflow-hidden flex flex-col">
      {/* 분리된 헤더 컴포넌트 호출 */}
      <Header isOpen={isOpen} setIsOpen={setIsOpen} />

      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Starter />
        </section>
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <FrostedCard />
        </section>
        <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
          <Studylog />
        </section>
      </main>
    </div>
  );
};

export default Main;