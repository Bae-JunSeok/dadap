import React from 'react';
import { useNavigate } from 'react-router-dom';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  const navigate = useNavigate();

  return (
    <h1 
      onClick={() => navigate('/')} // 메인(Main.tsx) 경로로 이동
      className={`text-2xl font-black tracking-tighter cursor-pointer hover:text-zinc-400 transition-all italic uppercase ${className}`}
    >
      이름을 결정해주세요!!
    </h1>
  );
};

export default Logo;