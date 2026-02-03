import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/Common/ScrollToTop';
import ScrollToTopButton from './components/Common/ScrollToTopButton';

// 레이아웃 및 페이지 임포트
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/Common/ProtectedRoute';
// ... (rest of the page imports are the same)
import Main from './pages/Main';
import { AuthPage } from './pages/Auth/AuthPage'; // 통합 인증 페이지
import SocialLoginCallback from './pages/Auth/SocialLoginCallback';
import Chatbot from './components/Common/Chatbot';
import MyPage from './pages/MyPage/MyPage'; // MyPage 메인
import AiInterviewLog from './pages/MyPage/AiInterviewLog'; // AI 면접 로그
import CsInterviewLog from './pages/MyPage/CsInterviewLog'; // CS 면접 로그
import SavedProblems from './pages/MyPage/SavedProblems/SavedProblems'; // 저장된 문제
import AccountSettings from './pages/MyPage/AccountSettings'; // 계정 설정
import AboutPage from './pages/About/AboutPage';

// 학습 커뮤니티 페이지 임포트
import StudyList from './pages/Study/StudyList';
import StudyDetail from './pages/Study/StudyDetail/StudyDetail';

// 커뮤니티 페이지 임포트
import { CommunityList, CommunityDetail } from './pages/Community/CommunityPage';
import CreatePostPage from './pages/Community/CreatePostPage';
import EditPostPage from './pages/Community/EditPostPage';

// 면접 도메인 페이지 임포트
import EnvironmentCheck from './pages/Interview/EnvironmentCheck';
import RealMode from './pages/Interview/RealMode';
import PracticeMode from './pages/Interview/PracticeMode';
import InterviewReport from './pages/Interview/InterviewReport';
import CategorySelectionPage from './pages/Interview/CategorySelectionPage';
import DocumentSelectionPage from './pages/Interview/DocumentSelectionPage';

// ✅ [추가됨] 고객지원(Support) 페이지 임포트
import GuideFAQ from './pages/Support/GuideFAQ';
import ContactUs from './pages/Support/ContactUs';
import PrivacyPolicy from './pages/Support/PrivacyPolicy';

// P2P demo
import PeerDemo from './p2p/PeerDemo';

import MyPortfolio from './pages/MyPage/MyPortfolio/MyPortfolio';
import LikedPosts from './pages/MyPage/LikedPosts/LikedPosts';
import MyStories from './pages/MyPage/MyStories/MyStories';
import MyPageLayout from './components/Layout/MyPageLayout';

const App: React.FC = () => {

  return (
    <>
      <ScrollToTop />
      <ScrollToTopButton />
      <Routes>
        {/* 모든 서비스 페이지의 공통 레이아웃 적용 */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Main />} />
          <Route path="/about" element={<AboutPage />} />

          {/* 커뮤니티 라우트 */}
          <Route path="/community">
            <Route index element={<CommunityList />} />
            <Route path="create" element={<CreatePostPage />} />
            <Route path="edit/:id" element={<EditPostPage />} />
            <Route path=":id" element={<CommunityDetail />} />
          </Route>

          {/* 통합 인증 라우트 */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route path="/password-reset" element={<AuthPage />} />
          <Route path="/oauth/:provider/redirect" element={<SocialLoginCallback />} />
		  
		            {/* 보호된 라우트 */}
          <Route element={<ProtectedRoute />}>
            {/* 마이페이지 라우트 그룹 */}
            <Route path="/mypage" element={<MyPageLayout />}>
              <Route index element={<MyPage />} />
              <Route path="ai-log" element={<AiInterviewLog />} />
              <Route path="cs-log" element={<CsInterviewLog />} />
              <Route path="saved" element={<SavedProblems />} />
              <Route path="settings" element={<AccountSettings />} />
              <Route path="docs" element={<MyPortfolio />} />
              <Route path="likes" element={<LikedPosts />} />
              <Route path="stories" element={<MyStories />} />
            </Route>
          
            {/* 면접 시스템 도메인 */}
            <Route path="/interview">
              <Route index element={<Navigate to="/interview/check" replace />} />
              <Route path="check" element={<EnvironmentCheck />} />
              <Route path="select-category" element={<CategorySelectionPage />} />
              <Route path="select-document" element={<DocumentSelectionPage />} />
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

          {/* P2P demo page (local testing) */}
          <Route path="/p2p" element={<PeerDemo />} />

        </Route>
        
        {/* 없는 페이지는 메인으로 리다이렉트 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

      <Chatbot isVisible={true} setIsVisible={() => {}} />
    </>
  );
};

export default App;