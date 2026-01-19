import React, { useState } from 'react';
import Starter from './components/Starter';
import MainSlider from './components/MainSlider'; // 사이드바 컴포넌트
import Slider from './components/Slider';
import Studylog from './components/Studylog';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    /* 1. 최상위 컨테이너: h-[100dvh]와 overflow-hidden으로 외부 유격 및 빈칸 원천 봉쇄 */
    <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0">
      
      {/* 2. 사이드바: 오버레이 방식으로 본문 위에 떠 있음 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 3. 본문 영역: 사이드바와 상관없이 항상 전체 화면 유지 */}
      <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
        
        {/* 각 섹션: h-full과 flex-shrink-0을 사용하여 화면을 빈틈없이 채움 */}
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

      {/* 4. 햄버거 메뉴 버튼 (오버레이 컨트롤) */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed top-6 left-6 z-50 p-2 bg-black/40 border border-white/10 hover:bg-white/10 transition-all rounded-md"
        >
          <div className="space-y-1.5">
            <div className="w-6 h-0.5 bg-white"></div>
            <div className="w-6 h-0.5 bg-white"></div>
            <div className="w-4 h-0.5 bg-white"></div>
          </div>
        </button>
      )}

      {/* 전역 스타일: 스크롤바 제거 (컴포넌트 내 삽입) */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}

export default App;