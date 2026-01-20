import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 전역 유틸리티
import ChatBot from './components/ChatBot'; 

// 페이지 컴포넌트
import Main from './pages/Main'; 
import Login from './pages/Login'; 
import MyPage from './pages/MyPage'; 

// 인터뷰 관련 컴포넌트
import EnvironmentCheck from './components/Interview/EnvironmentCheck'; 
import PracticeMode from './components/Interview/PracticeMode'; 
import RealMode from './components/Interview/RealMode'; 
import InterviewReport from './components/Interview/InterviewReport';

/**
 * App 컴포넌트: 전역 라우팅 스키마 및 공통 레이아웃 설정
 */
const App: React.FC = () => {
  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        {/* 라우팅 영역: 각 페이지는 내부에서 Navigation과 Sidebar를 개별 호출함 */}
        <div className="h-full w-full">
          <Routes>
            {/* 메인 및 기본 페이지 */}
            <Route path="/" element={<Main />} />
            <Route path="/login" element={<Login />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* 면접 프로세스 상세 경로 */}
            <Route path="/interview/check" element={<EnvironmentCheck />} />
            <Route path="/interview/practice" element={<PracticeMode />} />
            <Route path="/interview/real" element={<RealMode />} />
            <Route path="/interview/report" element={<InterviewReport />} />
          </Routes>
        </div>

        {/* 전역 유틸리티 컴포넌트 */}
        <ChatBot />

        {/* 전역 CSS 주입: 스냅 스크롤 및 스크롤바 제어 */}
        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
      </div>
    </Router>
  );
}

export default App;