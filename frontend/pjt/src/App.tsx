import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 레이아웃 및 페이지 임포트
import MainLayout from './components/Layout/MainLayout';
import Main from './pages/Main';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import MyPage from './pages/MyPage';
import AboutPage from './pages/About/AboutPage'; // Import AboutPage

import StudyList from './pages/Study/StudyList';
import StudyDetail from './pages/Study/StudyDetail';

// Interview 페이지 임포트
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import RealMode from './pages/Interview/RealMode';
import PracticeMode from './pages/Interview/PracticeMode';
import InterviewReport from './pages/Interview/InterviewReport';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* [핵심] MainLayout을 모든 서비스 페이지의 부모 라우트로 설정 */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Main />} />
          <Route path="/about" element={<AboutPage />} /> {/* Add About Route */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/mypage" element={<MyPage />} />
        
        {/* [수정] 학습 커뮤니티 경로 수정 */}
          <Route path="/study">
            <Route index element={<Navigate to="/study/category/all" replace />} />
            <Route path="category/:category" element={<StudyList />} />
            <Route path="post/:id" element={<StudyDetail />} />
          </Route>          

          {/* 면접 도메인 경로 그룹화 */}
          <Route path="/interview">
            <Route index element={<Navigate to="/interview/check" replace />} />
            <Route path="check" element={<EnvironmentCheck />} />
            <Route path="real" element={<RealMode />} />
            <Route path="practice" element={<PracticeMode />} />
            <Route path="report" element={<InterviewReport />} />
          </Route>
        </Route>
        
        {/* 정의되지 않은 경로 접근 시 리다이렉트 (Layout 외부) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

    </Router>
  );
}

export default App;