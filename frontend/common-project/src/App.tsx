// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// 파일 위치가 바뀌었으므로 경로를 수정합니다.
import LoginPage from './pages/LoginPage';
import MainPage from './pages/MainPage';
import GithubRedirect from './pages/GithubRedirect';
import GoogleRedirect from './pages/GoogleRedirect';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 기본 경로 접속 시 로그인 페이지로 */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* 페이지 라우팅 설정 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/oauth/github/redirect" element={<GithubRedirect />} />
        <Route path="/oauth/google/redirect" element={<GoogleRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;