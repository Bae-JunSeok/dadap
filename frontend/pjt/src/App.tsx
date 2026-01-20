import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 전역 유틸리티
import ChatBot from './components/ChatBot'; 

// 페이지 컴포넌트 (서버 업데이트 반영: Main 페이지가 Home을 대체함)
import Main from './pages/Main'; 
import Login from './pages/Login'; 
import MyPage from './pages/MyPage'; 

// 인터뷰 관련 컴포넌트 (내 작업 내용 유지)
import EnvironmentCheck from './pages/Interview/EnvironmentCheck'; 
import PracticeMode from './pages/Interview/PracticeMode'; 
import RealMode from './pages/Interview/RealMode'; 
import InterviewReport from './pages/Interview/InterviewReport';

const App: React.FC = () => {
  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        <div className="h-full w-full">
          <Routes>
            {/* 메인 페이지: 서버의 변경 사항 반영 (기존 Home 대체) */}
            <Route path="/" element={<Main />} />
            <Route path="/login" element={<Login />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* 면접 관련 경로: 내 작업 내용 병합 */}
            <Route path="/interview/check" element={<EnvironmentCheck />} />
            <Route path="/interview/practice" element={<PracticeMode />} />
            <Route path="/interview/real" element={<RealMode />} />
            <Route path="/interview/report" element={<InterviewReport />} />
          </Routes>
        </div>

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