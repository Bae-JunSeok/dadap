import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const [formData, setFormData] = useState({ id: '', password: '' });
  const navigate = useNavigate();

  // [수정] SideNavigation 관련 로컬 상태(isOpen) 삭제 (MainLayout에서 전역 관리)

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 로그인 로직 처리 후 메인으로 이동
    navigate('/'); 
  };

  return (
    // [수정] MainLayout의 Header(h-24)에 가려지지 않도록 pt-24 적용
    <div className="flex flex-col items-center w-full min-h-screen bg-white py-10 pt-24 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-gray-200">
      
      {/* [삭제] 1. 사이드바 및 전역 내비게이션 (MainLayout에서 자동 주입됨) */}

      {/* 2. Login Card: 중앙 폼 영역 */}
      <main className="w-[90%] max-w-[550px] mt-12 px-10 py-[30px] bg-white shrink-0">
        <h2 className="text-5xl font-black mb-10 text-center text-black">Login</h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex items-center gap-5 border-b-4 border-gray-100 focus-within:border-black py-2 transition-colors">
            <span className="text-xl font-black w-12 text-black">ID :</span>
            <input 
              type="text" 
              className="flex-1 outline-none text-2xl bg-transparent text-black"
              onChange={(e) => handleInputChange('id', e.target.value)} 
            />
          </div>
          
          <div className="flex items-center gap-5 border-b-4 border-gray-100 focus-within:border-black py-2 transition-colors">
            <span className="text-xl font-black w-12 text-black">PW :</span>
            <input 
              type="password" 
              className="flex-1 outline-none text-2xl bg-transparent text-black"
              onChange={(e) => handleInputChange('password', e.target.value)} 
            />
          </div>
          
          <div className="flex justify-between text-sm font-bold text-gray-400">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-5 h-5 accent-black"/>
              <span>아이디 저장</span>
            </label>
            <nav className="flex gap-4">
              <button type="button" className="hover:text-black" onClick={() => navigate('/find-pw')}>비밀번호 찾기</button>
              <span className="text-gray-200">|</span>
              <button type="button" className="hover:text-black" onClick={() => navigate('/signup')}>
                회원가입
              </button>
            </nav>
          </div>

          <button type="submit" className="w-full bg-black text-white py-5 mt-6 text-2xl font-black rounded-xl shadow-xl hover:bg-gray-800 transition-all active:scale-[0.98]">
            LOGIN
          </button>
        </form>

        {/* Social Login */}
        <section className="mt-10 text-center">
          <p className="text-sm text-gray-400 font-bold mb-4">OR LOGIN WITH</p>
          <div className="flex justify-center gap-6">
            <SocialButton 
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" 
              alt="GitHub" 
            />
            <SocialButton 
              src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" 
              alt="Google" 
            />
          </div>
        </section>
      </main>

      {/* 3. Bottom Section: 하단 캐릭터 이미지 */}
      <footer className="w-full flex justify-center mt-auto shrink-0">
        <img 
          src="/images/cat_mascot.png" 
          alt="Mascot" 
          className="w-full max-w-[480px] h-auto block" 
        />
      </footer>
    </div>
  );
};

const SocialButton = ({ src, alt }: { src: string; alt: string }) => (
  <button className="p-4 border-2 border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors shadow-sm active:scale-95">
    <img src={src} className="w-8 h-8" alt={alt} />
  </button>
);

export default LoginPage;