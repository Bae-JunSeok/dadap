import React from 'react';
import MypageIcon from './MypageIcon';

interface MypageModalFrameProps {
  open: boolean;
  onClose: () => void;
  type: 'success' | 'error' | 'info' | 'confirm';
  title: string;
  message: string;
  buttonText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmType?: 'success' | 'error' | 'info'; // 확인/취소 모드의 경고 스타일 지정
}

const typeColors = {
  success: 'border-green-500/40',
  error: 'border-red-500/40',
  info: 'border-blue-500/40',
  confirm: 'border-blue-500/40',
};

const MypageModalFrame: React.FC<MypageModalFrameProps> = ({
  open, onClose, type, title, message, buttonText = '확인', onConfirm, onCancel, confirmText = '확인', cancelText = '취소', confirmType = 'success'
}) => {
  if (!open) return null;
  // 경고 스타일: error일 때 빨간색 강조
  const confirmBtnClass = confirmType === 'error'
    ? 'flex-1 py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-transparent text-red-700 hover:bg-red-700 hover:text-white border-2 border-red-700/60 hover:border-red-700'
    : 'flex-1 py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-transparent text-white hover:bg-zinc-700 border-2 border-green-900/60';
  const cancelBtnClass = confirmType === 'error'
    ? 'flex-1 py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-transparent text-white border-2 border-white hover:bg-white hover:text-green-900 hover:border-white'
    : 'flex-1 py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-transparent text-white border-2 border-white hover:bg-white hover:text-green-900 hover:border-white';
  const iconType = type === 'confirm' ? (confirmType || 'info') : type;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 animate-in fade-in duration-200">
      <div className={`w-[370px] bg-zinc-950 border border-zinc-800 rounded-xl p-8 shadow-lg relative`}>
        {/* 닫기 버튼 */}
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-500 hover:text-white/80 transition-colors">
          <span className="text-2xl font-bold">×</span>
        </button>
        <div className="flex flex-col items-center text-center mt-2">
          <MypageIcon type={iconType} />
          <h3 className="text-lg font-bold text-white mb-2 tracking-tight">{title}</h3>
          <p className="text-zinc-400 text-[15px] leading-relaxed mb-8 break-keep whitespace-pre-line px-2">{message}</p>
          {type === 'confirm' ? (
            <div className="flex w-full gap-3">
              <button
                onClick={onConfirm}
                className={confirmBtnClass}
              >
                {confirmText}
              </button>
              <button
                onClick={onCancel || onClose}
                className={cancelBtnClass}
              >
                {cancelText}
              </button>
            </div>
          ) : (
            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-lg font-bold text-[15px] transition-all duration-200 bg-zinc-800 text-white hover:bg-zinc-700"
            >
              {buttonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MypageModalFrame;
