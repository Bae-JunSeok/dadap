import React from 'react';
import MypageModalFrame from './MypageModalFrame';


interface MypageModalProps {
  open: boolean;
  message: string;
  onClose: () => void;
  type?: 'success' | 'error' | 'info';
  title?: string;
  buttonText?: string;
}

const MypageModal: React.FC<MypageModalProps> = ({
  open,
  message,
  onClose,
  type = 'success',
  title,
  buttonText
}) => {
  // 기본 타이틀 지정
  const defaultTitle = type === 'success' ? '성공' : type === 'error' ? '오류 발생' : '알림';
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
