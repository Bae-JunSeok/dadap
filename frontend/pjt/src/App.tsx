import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setLoginSuccess } from './redux/slices/authSlice';
import { setUserInfo } from './redux/slices/userSlice';
import ScrollToTop from './components/Common/ScrollToTop';
import Loading from './components/Common/Loading'; // Loading 컴포넌트 임포트

// 레이아웃 및 페이지 임포트
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/Common/ProtectedRoute';
// ... (rest of the page imports are the same)
import Main from './pages/Main';
import Login from './pages/Login';
import EmailLogin from './pages/EmailLogin';
import SignUp from './pages/SignUp';
import EmailSignUp from './pages/EmailSignUp';
import SocialLoginCallback from './pages/Auth/SocialLoginCallback';
import MyPage from './pages/MyPage'; // MyPage 메인
import AiInterviewLog from './pages/MyPage/AiInterviewLog'; // AI 면접 로그
import CsInterviewLog from './pages/MyPage/CsInterviewLog'; // CS 면접 로그
import SavedProblems from './pages/MyPage/SavedProblems'; // 저장된 문제
import AccountSettings from './pages/MyPage/AccountSettings'; // 계정 설정
import AboutPage from './pages/About/AboutPage';

// 학습 커뮤니티 페이지 임포트
import StudyList from './pages/Study/StudyList';
import StudyDetail from './pages/Study/StudyDetail';

// 커뮤니티 페이지 임포트
import { CommunityList, CommunityDetail } from './pages/Community/CommunityPage';

// 면접 도메인 페이지 임포트
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import RealMode from './pages/Interview/RealMode';
import PracticeMode from './pages/Interview/PracticeMode';
import InterviewReport from './pages/Interview/InterviewReport';

// ✅ [추가됨] 고객지원(Support) 페이지 임포트
import GuideFAQ from './pages/Support/GuideFAQ';
import ContactUs from './pages/Support/ContactUs';
import PrivacyPolicy from './pages/Support/PrivacyPolicy';

import MyPortfolio from './pages/MyPage/MyPortfolio';
import LikedPosts from './pages/MyPage/LikedPosts';
import MyStories from './pages/MyPage/MyStories';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    // 로컬 스토리지에서 인증 정보 복구
    const accessToken = localStorage.getItem('accessToken');
    const userInfoString = localStorage.getItem('userInfo');

    if (accessToken && userInfoString) {
      try {
        const userInfo = JSON.parse(userInfoString);
        dispatch(setLoginSuccess({
          accessToken,
          refreshToken: '', 
          userId: userInfo.userId.toString()
        }));
        dispatch(setUserInfo({
          userId: userInfo.userId.toString(),
          nickname: userInfo.nickname,
          email: userInfo.email,
          profileImage: userInfo.profileImageUrl
        }));
      } catch (e) {
        console.error('Failed to parse userInfo from localStorage', e);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userInfo');
      }
    }

    // 앱 로딩을 시뮬레이션하기 위한 타이머
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // 2초 후 로딩 상태 해제

    return () => clearTimeout(timer); // 컴포넌트 언마운트 시 타이머 정리
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* 모든 서비스 페이지의 공통 레이아웃 적용 */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Main />} />
          <Route path="/about" element={<AboutPage />} />

          {/* 커뮤니티 라우트 */}
          <Route path="/community">
            <Route index element={<CommunityList />} />
            <Route path=":id" element={<CommunityDetail />} />
          </Route>

          {/* 로그인 도메인 */}
          <Route path="/login">
            <Route index element={<Login />} />
            <Route path="email" element={<EmailLogin />} />
            <Route path="oauth2/code/:provider" element={<SocialLoginCallback />} />
          </Route>

          {/* 회원가입 도메인 */}
          <Route path="/signup">
            <Route index element={<SignUp />} />
            <Route path="email" element={<EmailSignUp />} />
          </Route>

          {/* 보호된 라우트 */}
          <Route element={<ProtectedRoute />}>
            {/* 마이페이지 라우트 그룹 */}
            <Route path="/mypage">
              <Route index element={<MyPage />} />
              <Route path="ai-log" element={<AiInterviewLog />} />
              <Route path="cs-log" element={<CsInterviewLog />} />
              <Route path="saved" element={<SavedProblems />} />
              <Route path="settings" element={<AccountSettings />} />
              <Route path="portfolio" element={<MyPortfolio />} />
              <Route path="likes" element={<LikedPosts />} />
              <Route path="stories" element={<MyStories />} />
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

          {/* 학습 커뮤니티 도메인 */}
          <Route path="/study">
            <Route index element={<Navigate to="/study/category/all" replace />} />
            <Route path="category/:category" element={<StudyList />} />
            <Route path="post/:id" element={<StudyDetail />} />
          </Route>          

          {/* ✅ [추가됨] 고객지원(Support) 도메인 */}
          <Route path="/support">
            <Route path="guide" element={<GuideFAQ />} />
            <Route path="contact" element={<ContactUs />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
          </Route>

        </Route>
        
        {/* 없는 페이지는 메인으로 리다이렉트 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  );
}

export default App;