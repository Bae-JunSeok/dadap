import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoCloseOutline } from "react-icons/io5";
import Logo from '../components/Header/Logo';
import { authService } from '../api/services/authService';

const EmailSignUp: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', // nickname으로 사용
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('비밀번호가 일치하지 않습니다.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await authService.signup({
        email: formData.email,
        password: formData.password,
        nickname: formData.name
      });

      if (response.status === 200) {
        alert('회원가입이 완료되었습니다. 로그인해주세요.');
        navigate('/login');
      } else {
        setErrorMsg(response.message || '회원가입에 실패했습니다.');
      }
    } catch (err: any) {
      console.error('회원가입 에러:', err);
      setErrorMsg(err.response?.data?.message || '이미 가입된 이메일이거나 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden p-6">
      {/* 배경 장식 */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-fuchsia-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* 상단 닫기/뒤로가기 버튼 */}
      <button 
        onClick={() => navigate(-1)} 
        className="absolute top-8 right-8 text-4xl text-zinc-500 hover:text-white transition-all hover:rotate-90"
      >
        <IoCloseOutline />
      </button>

      {/* 헤더 섹션 */}
      <div className="relative z-10 flex flex-col items-center mb-12">
        <div className="mb-6 scale-125">
          <Logo />
        </div>
        <h2 className="text-xl font-black tracking-widest text-zinc-100 uppercase border-b border-indigo-500/50 pb-2">
          Email Sign Up
        </h2>
        {errorMsg && (
          <p className="mt-4 text-red-500 text-xs font-bold animate-bounce text-center">{errorMsg}</p>
        )}
      </div>

      {/* 입력 폼 섹션 */}
      <form 
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[480px] flex flex-col gap-6"
      >
        <div className="group">
          <label className="block text-[10px] font-black text-zinc-500 mb-1 uppercase tracking-widest group-focus-within:text-indigo-400 transition-colors">Nickname</label>
          <input 
            type="text" 
            required
            disabled={isLoading}
            className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white outline-none focus:border-indigo-500 focus:bg-white/10 transition-all placeholder-white/5 rounded-t-md"
            placeholder="사용하실 닉네임을 입력하세요"
            onChange={(e) => handleInputChange('name', e.target.value)}
          />
        </div>

        <div className="group">
          <label className="block text-[10px] font-black text-zinc-500 mb-1 uppercase tracking-widest group-focus-within:text-indigo-400 transition-colors">Email Address</label>
          <input 
            type="email" 
            required
            disabled={isLoading}
            className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white outline-none focus:border-indigo-500 focus:bg-white/10 transition-all placeholder-white/5 rounded-t-md"
            placeholder="example@vidigo.com"
            onChange={(e) => handleInputChange('email', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="group">
            <label className="block text-[10px] font-black text-zinc-500 mb-1 uppercase tracking-widest group-focus-within:text-indigo-400 transition-colors">Password</label>
            <input 
              type="password" 
              required
              disabled={isLoading}
              className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white outline-none focus:border-indigo-500 focus:bg-white/10 transition-all placeholder-white/5 rounded-t-md"
              placeholder="비밀번호"
              onChange={(e) => handleInputChange('password', e.target.value)}
            />
          </div>
          <div className="group">
            <label className="block text-[10px] font-black text-zinc-500 mb-1 uppercase tracking-widest group-focus-within:text-indigo-400 transition-colors">Confirm</label>
            <input 
              type="password" 
              required
              disabled={isLoading}
              className="w-full bg-white/5 border-b border-white/10 py-3 px-4 text-white outline-none focus:border-indigo-500 focus:bg-white/10 transition-all placeholder-white/5 rounded-t-md"
              placeholder="비밀번호 확인"
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
            />
          </div>
        </div>

        {/* 회원가입 버튼 */}
        <button 
          type="submit"
          disabled={isLoading}
          className="relative w-full p-[1px] rounded-xl bg-gradient-to-r from-[#D300C5] via-[#7B42F6] to-[#0097FF] mt-4 group overflow-hidden shadow-[0_0_30px_rgba(123,66,246,0.3)] transition-transform active:scale-[0.98] disabled:opacity-50"
        >
          <div className="w-full h-full bg-[#050505] rounded-xl py-4 flex items-center justify-center group-hover:bg-transparent transition-all duration-300">
            <span className="text-white font-black tracking-widest text-lg uppercase">
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </span>
          </div>
        </button>
      </form>

      {/* 하단 링크 */}
      <div className="relative z-10 mt-10">
        <button 
          onClick={() => navigate('/login')}
          className="text-zinc-500 text-xs font-bold hover:text-white transition-colors tracking-wider"
        >
          이미 계정이 있으신가요? <span className="text-indigo-400 underline underline-offset-4 ml-1">로그인하기</span>
        </button>
      </div>
    </div>
  );
};

export default EmailSignUp;