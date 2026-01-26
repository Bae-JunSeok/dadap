import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type{ RootState } from '../../redux/store';

const ProtectedRoute: React.FC = () => {
  // Redux 스토어에서 인증 상태를 가져옵니다.
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  if (!isAuthenticated) {
    // 로그인하지 않았다면 로그인 페이지로 리디렉션
    // state={{ from: location }} 옵션을 통해 로그인 후 원래 가려던 페이지로 이동시킬 수 있습니다.
    return <Navigate to="/login" replace />;
  }

  // 로그인했다면 요청된 페이지를 렌더링
  return <Outlet />;
};

export default ProtectedRoute;
