import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SignUp: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', id: '', password: '', confirmPassword: ''
  });
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialSignUp = (provider: 'google' | 'github') => {
    console.log(`${provider} OAuth 시작`);
  };

  return (
    <div className="relative flex flex-col items-center justify-center w-full min-h-screen bg-[#050505] text-white font-sans overflow-hidden py-20">
      {/* Background Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

      {/* SignUp Card */}
      <main className="relative z-10 w-[90%] max-w-[600px] p-12 border border-white/10 rounded-3xl bg-white/[0.02] backdrop-blur-md shadow-2xl flex flex-col items-center">
        <h2 className="text-6xl font-black mb-12 text-center text-white italic tracking-tighter uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          Join Us
        </h2>
        
        <form className="w-full flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-[0.2em] group-focus-within:text-indigo-400 transition-colors">Name</label>
              <input 
                type="text" 
                className="w-full bg-transparent border-b border-white/10 py-3 text-lg font-bold text-white outline-none focus:border-indigo-500 transition-all placeholder-white/10"
                placeholder="YOUR NAME"
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
            </div>
            <div className="group">
              <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-[0.2em] group-focus-within:text-indigo-400 transition-colors">ID</label>
              <input 
                type="text" 
                className="w-full bg-transparent border-b border-white/10 py-3 text-lg font-bold text-white outline-none focus:border-indigo-500 transition-all placeholder-white/10"
                placeholder="USER ID"
                onChange={(e) => handleInputChange('id', e.target.value)}
              />
            </div>
          </div>

          <div className="group">
            <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-[0.2em] group-focus-within:text-indigo-400 transition-colors">Email</label>
            <input 
              type="email" 
              className="w-full bg-transparent border-b border-white/10 py-3 text-lg font-bold text-white outline-none focus:border-indigo-500 transition-all placeholder-white/10"
              placeholder="YOUR@EMAIL.COM"
              onChange={(e) => handleInputChange('email', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-[0.2em] group-focus-within:text-indigo-400 transition-colors">Password</label>
              <input 
                type="password" 
                className="w-full bg-transparent border-b border-white/10 py-3 text-lg font-bold text-white outline-none focus:border-indigo-500 transition-all placeholder-white/10"
                placeholder="PASSWORD"
                onChange={(e) => handleInputChange('password', e.target.value)}
              />
            </div>
            <div className="group">
              <label className="block text-xs font-bold text-zinc-500 mb-2 uppercase tracking-[0.2em] group-focus-within:text-indigo-400 transition-colors">Confirm</label>
              <input 
                type="password" 
                className="w-full bg-transparent border-b border-white/10 py-3 text-lg font-bold text-white outline-none focus:border-indigo-500 transition-all placeholder-white/10"
                placeholder="CONFIRM PW"
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              />
            </div>
          </div>

          <button className="w-full py-5 mt-6 bg-indigo-600 hover:bg-indigo-500 text-white text-lg font-black uppercase tracking-[0.2em] rounded-xl shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_50px_rgba(79,70,229,0.5)] transition-all active:scale-[0.98]">
            Create Account
          </button>
        </form>

        <div className="w-full border-t border-white/10 my-10 relative">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#050505] px-4 text-[10px] font-black text-zinc-600 tracking-[0.2em]">OR JOIN WITH</span>
        </div>

        <div className="flex gap-6">
          <SocialButton src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" alt="GitHub" />
          <SocialButton src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" />
        </div>

        <p className="mt-10 text-xs font-bold text-zinc-600 tracking-wider">
          ALREADY A MEMBER? 
          <button onClick={() => navigate('/login')} className="ml-2 text-white border-b border-white hover:text-indigo-400 hover:border-indigo-400 transition-colors">
            LOGIN
          </button>
        </p>
      </main>
    </div>
  );
};

const SocialButton = ({ src, alt }: { src: string; alt: string }) => (
  <button className="w-14 h-14 flex items-center justify-center border border-gray-300 rounded-full bg-white hover:bg-gray-100 hover:border-gray-400 transition-all active:scale-90 shadow-md">
    <img src={src} className="w-6 h-6 opacity-100" alt={alt} />
  </button>
);

export default SignUp;