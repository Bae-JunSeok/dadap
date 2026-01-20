import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 전역 유틸리티 컴포넌트 (src/components/...)
import ChatBot from './components/ChatBot';

// 기본 페이지 컴포넌트 (src/pages/...)
import Main from './pages/Main';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import MyPage from './pages/MyPage';

// 인터뷰 프로세스 컴포넌트 (src/pages/Interview/...)
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import PracticeMode from './pages/Interview/PracticeMode';
import RealMode from './pages/Interview/RealMode';
import InterviewReport from './pages/Interview/InterviewReport';

const App: React.FC = () => {
  return (
    <Router>
      {/* 전체 앱 컨테이너:
        - 100dvh: 모바일 브라우저 툴바를 제외한 실제 뷰포트 높이 대응
        - overflow-hidden: 페이지별 개별 스크롤 제어를 위해 최상위는 고정
      */}
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        {/* 실제 콘텐츠 렌더링 영역 */}
        <div className="h-full w-full">
          <Routes>
            {/* 1. 메인 홈 */}
            <Route path="/" element={<Main />} />
            
            {/* 2. 인증 및 계정 */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/mypage" element={<MyPage />} />
            
            {/* 3. 인터뷰 관련 경로 (계층적 구조) */}
            <Route path="/interview">
              {/* /interview 접속 시 환경 체크로 자동 리다이렉트 */}
              <Route index element={<Navigate to="/interview/check" replace />} />
              <Route path="check" element={<EnvironmentCheck />} />
              <Route path="practice" element={<PracticeMode />} />
              <Route path="real" element={<RealMode />} />
              <Route path="report" element={<InterviewReport />} />
            </Route>

            {/* 잘못된 경로 접근 시 메인으로 리다이렉트 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        {/* 4. 전역 플로팅 컴포넌트: 모든 페이지에서 공통 노출 */}
        <ChatBot />

        {/* 전역 스타일 주입 */}
        <style>{`
          .scrollbar-hide::-webkit-scrollbar { display: none; }
          .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
          
          body { 
            background-color: black; 
            margin: 0; 
            padding: 0; 
            color: white;
          }
        `}</style>
      </div>
    </Router>
  );
}

export default App;