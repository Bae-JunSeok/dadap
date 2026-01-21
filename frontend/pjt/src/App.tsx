import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 레이아웃 및 페이지 임포트
import MainLayout from './components/Layout/MainLayout';
import Main from './pages/Main';
import Login from './pages/Login';
import EmailLogin from './pages/EmailLogin';
import SignUp from './pages/SignUp';
import EmailSignUp from './pages/EmailSignUp';
import MyPage from './pages/MyPage';
import AboutPage from './pages/About/AboutPage';

// 학습 커뮤니티 페이지 임포트
import StudyList from './pages/Study/StudyList';
import StudyDetail from './pages/Study/StudyDetail';

// 면접 도메인 페이지 임포트
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import RealMode from './pages/Interview/RealMode';
import PracticeMode from './pages/Interview/PracticeMode';
import InterviewReport from './pages/Interview/InterviewReport';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* 모든 서비스 페이지의 공통 레이아웃 적용 */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Main />} />
          <Route path="/about" element={<AboutPage />} />

          {/* 로그인 도메인: 소셜 및 이메일 로그인 그룹화 */}
          <Route path="/login">
            <Route index element={<Login />} />
            <Route path="email" element={<EmailLogin />} />
          </Route>

          {/* 회원가입 도메인: 소셜 및 이메일 가입 그룹화 */}
          <Route path="/signup">
            <Route index element={<SignUp />} />
            <Route path="email" element={<EmailSignUp />} />
          </Route>

          <Route path="/mypage" element={<MyPage />} />
        
          {/* 학습 커뮤니티 도메인 */}
          <Route path="/study">
            <Route index element={<Navigate to="/study/category/all" replace />} />
            <Route path="category/:category" element={<StudyList />} />
            <Route path="post/:id" element={<StudyDetail />} />
          </Route>          

          {/* 면접 시스템 도메인 */}
          <Route path="/interview">
            <Route index element={<Navigate to="/interview/check" replace />} />
            <Route path="check" element={<EnvironmentCheck />} />
            <Route path="real" element={<RealMode />} />
            <Route path="practice" element={<PracticeMode />} />
            <Route path="report" element={<InterviewReport />} />
          </Route>
        </Route>
        
        {/* 정의되지 않은 모든 경로는 메인으로 리다이렉트 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;