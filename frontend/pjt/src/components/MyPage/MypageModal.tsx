import React from 'react';
import MypageModalFrame from './MypageModalFrame';


interface MypageModalProps {
  open: boolean;
  message: string;
  onClose: () => void;
  type?: 'success' | 'error' | 'info' | 'confirm';
  title?: string;
  buttonText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmType?: 'success' | 'error' | 'info'; // 확인/취소 모드의 경고 스타일 지정
}


const MypageModal: React.FC<MypageModalProps> = ({
  open,
  message,
  onClose,
  type = 'success',
  title,
  buttonText,
  onConfirm,
  onCancel,
  confirmText = '확인',
  cancelText = '취소',
  confirmType = 'success',
}) => {
  // 기본 타이틀 지정
  const defaultTitle = type === 'success' ? '성공' : type === 'error' ? '오류 발생' : type === 'confirm' ? '확인' : '알림';

  // 확인/취소 모드 지원
  if (type === 'confirm') {
    return (
      <MypageModalFrame
        open={open}
        onClose={onClose}
        type={type}
        title={title || defaultTitle}
        message={message}
        buttonText={undefined}
        onConfirm={onConfirm}
        onCancel={onCancel}
        confirmText={confirmText}
        cancelText={cancelText}
        confirmType={confirmType}
      />
    );
  }

  // 기존 단일 버튼 모드
  return (
    <MypageModalFrame
      open={open}
      onClose={onClose}
      type={type}
      title={title || defaultTitle}
      message={message}
      buttonText={buttonText}
    />
  );
};

export default MypageModal;
