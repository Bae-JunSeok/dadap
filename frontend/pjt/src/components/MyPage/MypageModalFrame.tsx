import React from 'react';
import MypageIcon from './MypageIcon';

interface MypageModalFrameProps {
  open: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  buttonText?: string;
}

const typeColors = {
  success: 'border-green-500/40',
  error: 'border-red-500/40',
  info: 'border-blue-500/40',
};

const MypageModalFrame: React.FC<MypageModalFrameProps> = ({
  open, onClose, type, title, message, buttonText = '확인'
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 animate-in fade-in duration-200">
      <div className={`w-[370px] bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-lg relative`}> 
        {/* 닫기 버튼 */}
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white/80 transition-colors">
          <span className="text-2xl font-bold">×</span>
        </button>
        <div className="flex flex-col items-center text-center mt-2">
          <MypageIcon type={type} />
          <h3 className="text-lg font-bold text-white mb-2 tracking-tight">{title}</h3>
          <p className="text-zinc-400 text-[15px] leading-relaxed mb-8 break-keep whitespace-pre-line px-2">{message}</p>
          <button 
            onClick={onClose}
            className="w-full py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-zinc-800 text-white hover:bg-zinc-700"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MypageModalFrame;
