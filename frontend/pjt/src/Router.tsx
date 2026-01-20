import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// 레이아웃 및 페이지 임포트
import MainLayout from './components/Layout/MainLayout';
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
      {/* 1. MainLayout을 부모로 설정하여 하위 모든 페이지에 공통 UI(Header, Sidebar 등) 일괄 적용 */}
      <Route element={<MainLayout />}>
        
        {/* 서비스 메인 영역 */}
        <Route path="/" element={<Main />} />
        
        {/* 인증 및 사용자 계정 영역 */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/mypage" element={<MyPage />} />
        
        {/* 인터뷰 도메인 (계층 구조) */}
        <Route path="/interview">
          <Route index element={<Navigate to="/interview/check" replace />} />
          <Route path="check" element={<EnvironmentCheck />} />
          <Route path="practice" element={<PracticeMode />} />
          <Route path="real" element={<RealMode />} />
          <Route path="report" element={<InterviewReport />} />
        </Route>
      </Route>

      {/* 2. 예외 처리: 정의되지 않은 잘못된 경로 접근 시 메인으로 리다이렉트 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRouter;