import React, { useState } from 'react';
import Starter from './components/Starter';
import MainSlider from './components/MainSlider';
import Slider from './components/Slider';
import Studylog from './components/Studylog';

function App() {
  // 사이드바 열림/닫힘 상태 관리
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex bg-black min-h-screen overflow-hidden">
      
      {/* 1. 좌측 사이드바: 상태(isOpen)를 전달하여 내부에서 제어 */}
      <MainSlider isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* 2. 우측 콘텐츠 영역 */}
      <main 
        className={`flex-1 h-screen overflow-y-auto snap-y snap-mandatory transition-all duration-500 
          ${isSidebarOpen ? 'pl-0 lg:pl-[300px]' : 'pl-0'}`}
      >
        <section className="h-screen w-full flex-shrink-0 snap-start flex items-center justify-center px-6">
          <Starter />
        </section>

        <section className="h-screen w-full flex-shrink-0 snap-start flex items-center justify-center px-6">
          <Slider />
        </section>

        <section className="h-screen w-full flex-shrink-0 snap-start flex items-center justify-center px-6">
          <Studylog />
        </section>
      </main>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        main { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}

export default App;