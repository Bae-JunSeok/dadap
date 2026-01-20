import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

// ▼ [경로 수정] components/starter-modals 폴더 내부의 컴포넌트들
import Starter from './components/Starter';
import MainSlider from './components/MainSlider'; 
import Slider from './components/Slider';
import Studylog from './components/Studylog';
import ChatBot from './components/ChatBot'; 

// ▼ [인터뷰 관련 컴포넌트]
import EnvironmentCheck from './components/Interview/EnvironmentCheck'; 
import PracticeMode from './components/Interview/PracticeMode'; 
import RealMode from './components/Interview/RealMode'; // [추가됨] 실전 모드

// ▼ [페이지]
import Login from './pages/Login'; 
import MyPage from './pages/MyPage'; 

// 인터뷰 리포트 컴포넌트 추가
import InterviewReport from './components/Interview/InterviewReport';

/**
 * Global Navigation: 로고(좌측)와 햄버거 버튼(우측)
 */
const GlobalNavigation: React.FC<{ isOpen: boolean; setIsOpen: (open: boolean) => void }> = ({ isOpen, setIsOpen }) => {
  return (
    <nav className="fixed top-0 left-0 w-full z-[100] flex flex-row items-center justify-between p-8 pointer-events-none">
      
      {/* 로고: 좌측 상단 */}
      <Link 
        to="/" 
        className="text-3xl font-black tracking-tighter italic hover:text-zinc-400 transition-all pointer-events-auto"
      >
        LOGO
      </Link>

      {/* 햄버거 메뉴 버튼: 우측 상단 */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          aria-label="Open Menu"
          className="p-2 bg-black/40 border border-white/10 hover:bg-white/10 transition-all rounded-md group pointer-events-auto"
        >
          <div className="space-y-1.5">
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors" />
            <div className="w-6 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors" />
            <div className="w-4 h-0.5 bg-white group-hover:bg-indigo-400 transition-colors ml-auto" />
          </div>
        </button>
      )}
    </nav>
  );
};

const Home: React.FC = () => (
  <main className="h-full w-full overflow-y-auto snap-y snap-mandatory scrollbar-hide flex flex-col">
    <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center"><Starter /></section>
    <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center"><Slider /></section>
    <section className="h-full w-full flex-shrink-0 snap-start flex items-center justify-center"><Studylog /></section>
  </main>
);

const App: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white">
        
        {/* 사이드바 */}
        <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* 전역 내비게이션 */}
        <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* 라우팅 영역 */}
        <div className="h-full w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* [면접 관련 경로] */}
            {/* 1. 환경 체크 페이지 */}
            <Route path="/interview/check" element={<EnvironmentCheck />} />
<<<<<<< HEAD
            
            {/* 2. 연습 모드 */}
            <Route path="/interview/practice" element={<PracticeMode />} />
            
            {/* 3. [추가됨] 실전 모드 */}
            <Route path="/interview/real" element={<RealMode />} />
=======

            {/* 인터뷰 리포트 페이지 경로 등록 */}
            <Route path="/interview/report" element={<InterviewReport />} />
>>>>>>> interview-report
          </Routes>
        </div>

        {/* 챗봇 기능 */}
        <ChatBot />

        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
      </div>
    </Router>
  );
}

export default App;