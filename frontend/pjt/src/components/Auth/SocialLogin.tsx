import React from 'react';
import { FcGoogle } from 'react-icons/fc';
import { BsGithub } from 'react-icons/bs';
import { motion } from 'framer-motion';

interface SocialLoginProps {
  onSocialLogin: (provider: 'github' | 'google') => void;
}

const SocialLogin: React.FC<SocialLoginProps> = ({ onSocialLogin }) => {
  return (
    <div>
      <div className="flex items-center my-4">
        <div className="flex-grow border-t border-white/10"></div>
        <span className="flex-shrink mx-4 text-xs text-zinc-500 uppercase">Or</span>
        <div className="flex-grow border-t border-white/10"></div>
      </div>
      <div className="flex justify-center gap-4">
        <button 
          onClick={() => onSocialLogin('google')} 
          className="w-12 h-12 flex items-center justify-center bg-black/20 border border-white/10 rounded-full hover:bg-white/10 transition-colors transform hover:scale-110"
        >
          <FcGoogle size={24} />
        </button>
        <button 
          onClick={() => onSocialLogin('github')} 
          className="w-12 h-12 flex items-center justify-center bg-black/20 border border-white/10 rounded-full text-white hover:bg-white/10 transition-colors transform hover:scale-110"
        >
          <BsGithub size={24} />
        </button>
      </div>
    </div>
  );
};

export default SocialLogin;
