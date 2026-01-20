import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// ★ [중요] 파일 트리에 맞춘 정확한 경로 임포트
import Main from './pages/Main';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import MyPage from './pages/MyPage';

// Interview 폴더는 pages 안에 있습니다.
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import RealMode from './pages/Interview/RealMode';
import PracticeMode from './pages/Interview/PracticeMode';
import InterviewReport from './pages/Interview/InterviewReport'; // ★ 이 파일이 있어야 함

import ChatBot from './components/ChatBot';

const App: React.FC = () => {
  return (
    <Router>
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        <div className="h-full w-full">
          <Routes>
            <Route path="/" element={<Main />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* 면접 관련 라우트 */}
            <Route path="/interview/check" element={<EnvironmentCheck />} />
            <Route path="/interview/real" element={<RealMode />} />
            <Route path="/interview/practice" element={<PracticeMode />} />
            
            {/* ★ [핵심] 결과 리포트 라우트 등록 */}
            <Route path="/interview/report" element={<InterviewReport />} />
          </Routes>
        </div>
        <ChatBot />
        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
          body { background-color: black; margin: 0; padding: 0; color: white; }
        `}</style>
      </div>
    </Router>
  );
}

export default App;