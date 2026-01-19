import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Starter from './components/Starter';
import MainSlider from './components/MainSlider'; // 사이드바 컴포넌트
import Slider from './components/Slider';
import Studylog from './components/Studylog';
import Login from './pages/Login'; // 실제 파일명인 Login.tsx에 맞춤

/**
 * 메인 페이지 컴포넌트: 기존의 스냅 스크롤 섹션들을 포함합니다.
 */
const Home: React.FC = () => {
  return (
    <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
      {/* 1번 섹션 */}
      <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
        <Starter />
      </section>

      {/* 2번 섹션 */}
      <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
        <Slider />
      </section>

      {/* 3번 섹션 */}
      <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center">
        <Studylog />
      </section>
    </main>
  );
};

function App() {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <Router>
      {/* 최상위 컨테이너 */}
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0">
        
        {/* 사이드바: 모든 페이지에서 공통으로 사용될 경우 Routes 외부에 배치 */}
        <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* 햄버거 메뉴 버튼: 사이드바가 닫혀 있을 때만 노출 */}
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

        {/* 경로에 따른 화면 전환 영역 */}
        <Routes>
          {/* 메인 경로 (스냅 스크롤 홈) */}
          <Route path="/" element={<Home />} />
          
          {/* 로그인 경로 */}
          <Route path="/login" element={<Login />} />
        </Routes>

        {/* 전역 스타일: 스크롤바 제거 */}
        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
      </div>
    </Router>
  );
}

export default App;