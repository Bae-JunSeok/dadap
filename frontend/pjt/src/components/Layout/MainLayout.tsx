import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../Header/Header';
import ChatBot from '../Common/ChatBot';
import Footer from '../Footer/Footer';
import ScrollToTop from '../Common/ScrollToTop';

const MainLayout: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isChatVisible, setIsChatVisible] = useState<boolean>(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const location = useLocation();
  const isMainPage = location.pathname === '/';
  const isInterviewPage = location.pathname.startsWith('/interview');

  // Context memoization to prevent unnecessary re-renders of children when location changes
  const contextValue = React.useMemo(() => ({ 
    isOpen, 
    setIsOpen, 
    isChatVisible, 
    setIsChatVisible, 
    scrollRef 
  }), [isOpen, isChatVisible]);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-black font-sans text-white">
      
      {/* Layer 2: ChatBot - fixed position */}
      <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-4">
        <ChatBot isVisible={isChatVisible} setIsVisible={setIsChatVisible} />
      </div>

      <Header 
        isOpen={isOpen} 
        setIsOpen={setIsOpen} 
        isChatVisible={isChatVisible} 
        setIsVisible={setIsChatVisible} 
        isInterviewPage={isInterviewPage} 
      />
      <main 
        ref={scrollRef}
        className={`relative z-0 flex-1 overflow-y-auto scrollbar-hide ${isMainPage ? 'snap-y snap-mandatory' : ''}`}
      >
        <Outlet context={contextValue} />
        <Footer />
      </main>

    </div>
  );
};

export default MainLayout;