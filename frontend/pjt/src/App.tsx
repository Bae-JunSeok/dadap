import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 전역 유틸리티
import ChatBot from './components/ChatBot'; 

// 페이지 컴포넌트
import Main from './pages/Main'; // Home 역할을 하는 Main 페이지
import Login from './pages/Login'; 
import MyPage from './pages/MyPage'; 

// 인터뷰 관련 컴포넌트
import EnvironmentCheck from './components/Interview/EnvironmentCheck'; 
import PracticeMode from './components/Interview/PracticeMode'; 
import RealMode from './components/Interview/RealMode'; 

const App: React.FC = () => {
  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        {/* 라우팅 영역 */}
        <div className="h-full w-full">
          <Routes>
            {/* 메인 페이지 */}
            <Route path="/" element={<Main />} />
            
            {/* 기본 페이지 */}
            <Route path="/login" element={<Login />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* 면접 프로세스 */}
            <Route path="/interview/check" element={<EnvironmentCheck />} />
            <Route path="/interview/practice" element={<PracticeMode />} />
            <Route path="/interview/real" element={<RealMode />} />
          </Routes>
        </div>

        {/* 전역 상주 컴포넌트 */}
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