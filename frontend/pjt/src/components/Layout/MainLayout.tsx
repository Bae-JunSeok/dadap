import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../Header/Header';
import ChatBot from '../Common/ChatBot';

const MainLayout: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false); // 사이드바 상태
  const [isChatVisible, setIsChatVisible] = useState<boolean>(true); // 챗봇(동그라미) 표시 상태

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black text-white flex flex-col font-sans">
      
      {/* Layer 1: Header - 모든 요소 제어 인터페이스 */}
      <div className="relative z-[100]">
        <Header 
          isOpen={isOpen} 
          setIsOpen={setIsOpen} 
          isChatVisible={isChatVisible} 
          setIsChatVisible={setIsChatVisible} 
        />
      </div>

      {/* Layer 2: ChatBot - 가시성 상태에 따라 동그라미 버튼 포함 전체 렌더링 결정 */}
      <div className="relative z-[150]">
        <ChatBot isVisible={isChatVisible} setIsVisible={setIsChatVisible} />
      </div>

      {/* Layer 3: Main Content */}
      <main className="relative z-0 flex-1 w-full h-full overflow-y-auto overflow-hidden">
        <Outlet context={{ isOpen, setIsOpen, isChatVisible, setIsChatVisible }} />
      </main>

    </div>
  );
};

export default MainLayout;