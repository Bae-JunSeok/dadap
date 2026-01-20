import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // MainLayout의 main 요소가 스크롤 컨테이너입니다.
    // 하지만 이 컴포넌트는 MainLayout 내부의 main 안에 위치하거나,
    // 전역 이벤트 리스너를 사용해야 합니다.
    // 여기서는 window 스크롤이 아닌, 상위 main 요소의 스크롤을 감지해야 하므로
    // 부모 요소를 찾아서 이벤트를 등록하는 방식을 사용하거나,
    // MainLayout에서 스크롤 핸들러를 전달받아야 합니다.
    // 간편한 구현을 위해, DOM 트리 탐색을 통해 main 요소를 찾습니다.
    
    const mainElement = document.querySelector('main');
    
    const toggleVisibility = () => {
      if (mainElement) {
        if (mainElement.scrollTop > 300) {
          setIsVisible(true);
        } else {
          setIsVisible(false);
        }
      }
    };

    if (mainElement) {
      mainElement.addEventListener('scroll', toggleVisibility);
    }

    return () => {
      if (mainElement) {
        mainElement.removeEventListener('scroll', toggleVisibility);
      }
    };
  }, []);

  const scrollToTop = () => {
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  return (
    <button
      onClick={scrollToTop}
      className={`p-4 rounded-full bg-white/5 border border-white/10 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)] backdrop-blur-md transition-all duration-500 hover:bg-indigo-600 hover:border-indigo-500 hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] group ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
      }`}
      aria-label="Scroll to top"
    >
      <ArrowUp size={24} className="group-hover:-translate-y-1 transition-transform duration-300" />
    </button>
  );
};

export default ScrollToTop;