import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './LoginPage.module.css';

// 가독성을 위해 Tailwind 클래스 뭉치를 별도 객체로 관리
const tailwindStyles = {
  cardTitle: "text-5xl font-black mb-10 text-center",
  formGap: "flex flex-col gap-6",
  inputWrapper: "flex items-center gap-5 border-b-4 border-gray-100 focus-within:border-black py-2",
  label: "text-xl font-black w-12",
  input: "flex-1 outline-none text-2xl bg-transparent",
  utilityRow: "flex justify-between text-sm font-bold text-gray-400",
  checkbox: "w-5 h-5 accent-black",
  submitBtn: "w-full bg-black text-white py-5 mt-6 text-2xl font-black rounded-xl shadow-xl hover:bg-gray-800 transition-all",
  socialWrapper: "mt-10 text-center",
  socialLabel: "text-sm text-gray-400 font-bold mb-4",
  socialIconBtn: "p-4 border-2 border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors shadow-sm"
};

const LoginPage = () => {
  const [formData, setFormData] = useState({ id: '', password: '' });
  const navigate = useNavigate();

  // 이벤트 핸들러를 별도로 분리
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 로그인 로직 처리 후 이동
    navigate('/main');
  };

  return (
    <div className={styles.wrapper}>
      {/* 1. 로고 영역 */}
      <header className={styles.logoArea}>
        <h1 className={styles.logoText}>Service Name</h1>
      </header>

      {/* 2. 로그인 폼 영역 */}
      <main className={styles.loginCard}>
        <h2 className={tailwindStyles.cardTitle}>Login</h2>
        
        <form onSubmit={handleSubmit} className={tailwindStyles.formGap}>
          <div className={tailwindStyles.inputWrapper}>
            <span className={tailwindStyles.label}>ID :</span>
            <input 
              type="text" 
              className={tailwindStyles.input}
              onChange={(e) => handleInputChange('id', e.target.value)} 
            />
          </div>
          
          <div className={tailwindStyles.inputWrapper}>
            <span className={tailwindStyles.label}>PW :</span>
            <input 
              type="password" 
              className={tailwindStyles.input}
              onChange={(e) => handleInputChange('password', e.target.value)} 
            />
          </div>
          
          <div className={tailwindStyles.utilityRow}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className={tailwindStyles.checkbox}/>
              <span>아이디 저장</span>
            </label>
            <nav className="flex gap-4">
              <a href="/find-pw" className="hover:text-black">비밀번호 찾기</a>
              <span className="text-gray-200">|</span>
              <button type="button" className="hover:text-black" onClick={() => navigate('/signup')}>
                회원가입
              </button>
            </nav>
          </div>

          <button type="submit" className={tailwindStyles.submitBtn}>
            LOGIN
          </button>
        </form>

        {/* 소셜 로그인 섹션 */}
        <section className={tailwindStyles.socialWrapper}>
          <p className={tailwindStyles.socialLabel}>OR LOGIN WITH</p>
          <div className="flex justify-center gap-6">
            <SocialButton 
              src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" 
              alt="GitHub" 
              onClick={onGitHubLogin}
            />
            <SocialButton 
              src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" 
              alt="Google" 
              onClick={onGoogleLogin}
            />
          </div>
        </section>
      </main>

      {/* 3. 하단 캐릭터 이미지 */}
      <footer className={styles.bottomSection}>
        <img src="/images/cat_mascot.png" alt="Mascot" className={styles.mascotImage} />
      </footer>
    </div>
  );
};

// 재사용 가능한 소셜 버튼 컴포넌트 (선택사항)
const SocialButton = ({ src, alt, onClick }: { src: string; alt: string, onClick?: React.MouseEventHandler<HTMLButtonElement> }) => (
  <button className={tailwindStyles.socialIconBtn} onClick={onClick}>
    <img src={src} className="w-8 h-8" alt={alt} />
  </button>
);

const githubUrl = "https://github.com/login/oauth/authorize";
const githubClientId = "Ov23liVCxp2pb1pShjvk";
const githubRedirectUrl = "http://localhost:5173/oauth/github/redirect";
const githubScope = "read:user user:email"

const onGitHubLogin = () => {
  const authUri = `${githubUrl}?client_id=${githubClientId}&redirect_uri=${encodeURIComponent(githubRedirectUrl)}&scope=${encodeURIComponent(githubScope)}`;
  window.location.href = authUri;
};

const googleUrl = "https://accounts.google.com/o/oauth2/v2/auth";
const googleCliendId ="879162136324-dppiblulq3ivj46r823k5r0kd4pqkuep.apps.googleusercontent.com";
const googleRedirectUrl = "http://localhost:5173/oauth/google/redirect";
const googleScope = "openid email profile"


const onGoogleLogin = () => {
  const authUri = `${googleUrl}?client_id=${googleCliendId}&response_type=code&redirect_uri=${encodeURIComponent(googleRedirectUrl)}&scope=${encodeURIComponent(googleScope)}`;
  window.location.href = authUri;
}

export default LoginPage;