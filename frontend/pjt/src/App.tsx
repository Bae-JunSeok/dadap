import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// 전역 유틸리티
import ChatBot from './components/ChatBot'; 

// 페이지 컴포넌트
import Main from './pages/Main'; 
import Login from './pages/Login'; 
import MyPage from './pages/MyPage'; 
import InterviewReport from './pages/InterviewReport'; 

// 인터뷰 관련 컴포넌트
import EnvironmentCheck from './components/Interview/EnvironmentCheck'; 
import PracticeMode from './components/Interview/PracticeMode'; 
import RealMode from './components/Interview/RealMode'; 

const App: React.FC = () => {
  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        <div className="h-full w-full">
          <Routes>
            <Route path="/" element={<Main />} />
            <Route path="/login" element={<Login />} />
            <Route path="/mypage" element={<MyPage />} />
            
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