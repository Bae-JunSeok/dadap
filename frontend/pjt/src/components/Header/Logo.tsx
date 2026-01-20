import React from 'react';
import { useNavigate } from 'react-router-dom';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  const navigate = useNavigate();

  return (
    <h1 
      onClick={() => navigate('/')}
      className={`text-2xl font-black tracking-tighter cursor-pointer hover:text-zinc-400 transition-all italic uppercase ${className}`}
    >
      DADAP
    </h1>
  );
};

export default Logo;