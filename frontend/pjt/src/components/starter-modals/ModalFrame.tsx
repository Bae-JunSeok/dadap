import React from 'react';
import { X } from 'lucide-react';

interface ModalFrameProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalFrame: React.FC<ModalFrameProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[50] flex items-center justify-center p-6 md:p-8">
      {/* Backdrop: 배경을 어둡게 하고 강력한 블러 효과 제공 */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      
      {/* Content Box: 가로폭을 xl로 확장하여 수직 높이 부담을 줄임. 둥근 테두리 유지 */}
      <div className="relative z-[51] w-full max-w-xl max-h-[calc(100vh-4rem)] flex flex-col bg-[#121212]/98 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] shadow-[0_0_60px_-15px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in duration-300 overflow-hidden">
        
        {/* 우측 상단 X 닫기 버튼: 크기 및 위치 최적화 */}
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-5 right-6 text-gray-500 hover:text-white transition-colors z-[70] p-2 hover:bg-white/5 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 컨텐츠 영역: 자연스러운 높이를 가지되, 정말 필요한 경우에만 스크롤 */}
        <div className="flex-1 overflow-y-auto custom-scrollbar overflow-x-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModalFrame;