import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 전역 컴포넌트 임포트
import GlobalNavigation from '../components/GlobalNavigation';
import MainSlider from '../components/MainSlider';

const SignUp: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', id: '', password: '', confirmPassword: ''
  });
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialSignUp = (provider: 'google' | 'github') => {
    console.log(`${provider} OAuth 시작`);
  };

  return (
    // 1. 최상위 레이아웃: min-h-screen으로 하단 잘림 방지 및 중앙 정렬
    <div className="flex flex-col items-center w-full min-h-screen bg-white font-sans overflow-x-hidden">
      
      {/* 2. 전역 인터페이스: 스크롤 흐름에 포함되어 페이지 하강 시 사라짐 */}
      <MainSlider isOpen={isOpen} setIsOpen={setIsOpen} />
      <GlobalNavigation isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* 3. 메인 콘텐츠 컨테이너: mt-32로 상단 겹침 방지 */}
      <main className="w-[90%] max-w-[500px] mt-32 px-6 flex-shrink-0 flex flex-col items-center">
        <h2 className="text-6xl font-black mb-12 text-black tracking-tighter uppercase italic text-center">
          Sign Up
        </h2>
        
        {/* 일반 회원가입 폼 */}
        <form className="w-full flex flex-col gap-8">
          {[
            { label: 'NAME', type: 'text', key: 'name' },
            { label: 'EMAIL', type: 'email', key: 'email' },
            { label: 'ID', type: 'text', key: 'id' },
            { label: 'PW', type: 'password', key: 'password' },
            { label: 'CONFIRM', type: 'password', key: 'confirmPassword' },
          ].map((field) => (
            <div key={field.label} className="flex flex-col gap-2">
              <span className="text-xs font-black text-black tracking-widest">{field.label} :</span>
              <input 
                type={field.type}
                className="w-full border-b-4 border-zinc-100 focus:border-black outline-none py-2 text-2xl font-bold transition-all bg-transparent text-black"
                onChange={(e) => handleInputChange(field.key, e.target.value)}
                required
              />
            </div>
          ))}

          <div className="flex justify-end mt-2">
            <button 
              type="button" 
              onClick={() => navigate('/login')}
              className="text-sm font-black text-zinc-400 hover:text-black transition-colors"
            >
              ALREADY HAVE AN ACCOUNT? <span className="underline ml-1">LOGIN</span>
            </button>
          </div>

          <button className="w-full bg-black text-white py-6 mt-4 text-2xl font-black rounded-2xl shadow-xl hover:bg-zinc-800 transition-all active:scale-[0.98]">
            CREATE ACCOUNT
          </button>
        </form>

        {/* 4. 소셜 로그인 섹션 (OAuth 복구) */}
        <section className="w-full mt-16 border-t-2 border-zinc-50 pt-10 text-center">
          <p className="text-[10px] text-zinc-300 font-black tracking-[0.3em] mb-8 uppercase">Social Authenticate</p>
          <div className="flex justify-center gap-10">
            <button onClick={() => handleSocialSignUp('github')} className="group flex flex-col items-center gap-3">
              <div className="p-5 border-2 border-zinc-100 rounded-full group-hover:border-black transition-all group-active:scale-90 shadow-sm bg-white">
                <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" className="w-8 h-8" alt="Github" />
              </div>
              <span className="text-[10px] font-black text-zinc-400 group-hover:text-black uppercase">Github</span>
            </button>

            <button onClick={() => handleSocialSignUp('google')} className="group flex flex-col items-center gap-3">
              <div className="p-5 border-2 border-zinc-100 rounded-full group-hover:border-black transition-all group-active:scale-90 shadow-sm bg-white">
                <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-8 h-8" alt="Google" />
              </div>
              <span className="text-[10px] font-black text-zinc-400 group-hover:text-black uppercase">Google</span>
            </button>
          </div>
        </section>
      </main>

      {/* 5. 하단 마스코트 섹션 (복구) */}
      <footer className="w-full flex justify-center mt-auto pt-16 pb-10 shrink-0">
        <img 
          src="/images/cat_mascot.png" 
          alt="Mascot" 
          className="w-full max-w-[480px] h-auto block opacity-80" 
        />
      </footer>
    </div>
  );
};

export default SignUp;