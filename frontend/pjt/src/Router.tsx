import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// 페이지 컴포넌트 임포트
import Main from './pages/Main';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import MyPage from './pages/MyPage';
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import PracticeMode from './pages/Interview/PracticeMode';
import RealMode from './pages/Interview/RealMode';
import InterviewReport from './pages/Interview/InterviewReport';

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {/* 1. 메인 서비스 영역 */}
      <Route path="/" element={<Main />} />
      
      {/* 2. 인증 및 계정 */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/mypage" element={<MyPage />} />
      
      {/* 3. 인터뷰 관련 경로 (계층적 구조) */}
      <Route path="/interview">
        <Route index element={<Navigate to="/interview/check" replace />} />
        <Route path="check" element={<EnvironmentCheck />} />
        <Route path="practice" element={<PracticeMode />} />
        <Route path="real" element={<RealMode />} />
        <Route path="report" element={<InterviewReport />} />
      </Route>

      {/* 잘못된 경로 접근 시 메인으로 리다이렉트 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;