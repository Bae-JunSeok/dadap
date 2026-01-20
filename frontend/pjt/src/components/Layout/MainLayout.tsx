import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../Header/Header';
import ChatBot from '../Common/ChatBot';

const MainLayout: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isChatVisible, setIsChatVisible] = useState<boolean>(true);
  const location = useLocation();
  const isMainPage = location.pathname === '/';
  const isInterviewPage = location.pathname.startsWith('/interview');

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-black font-sans text-white">
      
      {/* Layer 2: ChatBot - fixed를 사용하여 스크롤과 무관하게 화면상 특정 위치 유지 */}
      <div className="fixed bottom-6 right-6 z-[60]">
        <ChatBot isVisible={isChatVisible} setIsVisible={setIsChatVisible} />
      </div>

      {/* Layer 3: Main Content - flex-1과 overflow-y-auto로 해당 영역 내부에서만 스크롤 발생 */}
      <main className={`relative z-0 flex-1 overflow-y-auto ${isMainPage ? 'snap-y snap-mandatory scroll-smooth' : ''}`}>
        <Header 
          isOpen={isOpen} 
          setIsOpen={setIsOpen} 
          isChatVisible={isChatVisible} 
          setIsChatVisible={setIsChatVisible} 
          isInterviewPage={isInterviewPage} // Pass the new prop
        />
        <Outlet context={{ isOpen, setIsOpen, isChatVisible, setIsChatVisible }} />
      </main>

    </div>
  );
};

export default MainLayout;