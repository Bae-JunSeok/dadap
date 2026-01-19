import React from 'react';

interface ModalFrameProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalFrame: React.FC<ModalFrameProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop: 배경을 어둡게 하고 강력한 블러 효과 제공 */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      
      {/* Content Box: 깃허브 스타일의 반투명 유리 질감 박스 */}
      <div className="relative z-[110] w-full max-w-lg bg-[#121212]/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        {children}
      </div>
    </div>
  );
};

export default ModalFrame;