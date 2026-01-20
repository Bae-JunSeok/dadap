// src/pages/MainPage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const MainPage: React.FC = () => {
  const navigate = useNavigate();
  const nickname = localStorage.getItem("nickname");
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1>{nickname ? `${nickname}님 반갑습니다` : "반갑습니다"}</h1>
      <h1 className="text-4xl font-bold mb-4 text-gray-800">🎉 로그인 성공!</h1>
      <p className="text-xl text-gray-600 mb-8">메인 페이지에 오신 것을 환영합니다.</p>
      
      <button 
        onClick={() => navigate('/login')}
        className="px-6 py-2 bg-black text-white rounded-full hover:bg-gray-800 transition-colors"
      >
        로그아웃
      </button>
    </div>
  );
};

export default MainPage;