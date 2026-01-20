import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import AppRouter from './Router'; // 분리한 라우터 컴포넌트
import ChatBot from './components/ChatBot';

const App: React.FC = () => {
  return (
    <Router>
      {/* 전체 앱 컨테이너 레이아웃 유지 */}
      <div className="h-[100dvh] w-full overflow-hidden bg-black relative m-0 p-0 text-white font-sans">
        
        {/* 라우팅 로직 실행 영역 */}
        <div className="h-full w-full">
          <AppRouter />
        </div>

        {/* 전역 공통 요소 */}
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