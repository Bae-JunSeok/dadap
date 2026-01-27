import React, { useState, useEffect } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { BsGithub } from 'react-icons/bs';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';

import { authService } from '../api/services/authService';
import { setLoginSuccess } from '../redux/slices/authSlice';

// ★ 1. AlertModal 임포트
import AlertModal from '../components/Common/AlertModal';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // URL 경로에 따라 로그인/회원가입 모드 결정
  const isLoginMode = location.pathname === '/login';
  
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ★ 2. 모달 상태 관리 추가
  const [alertState, setAlertState] = useState({
    isOpen: false,
    title: '',
    description: '',
    type: 'success' as 'success' | 'error' | 'info',
    onOk: () => {} // 확인 버튼 클릭 시 실행할 콜백
  });

  // 모달 닫기 핸들러
  const closeAlert = () => {
    setAlertState(prev => ({ ...prev, isOpen: false }));
    if (alertState.onOk) alertState.onOk();
  };

  const [values, setValues] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: ''
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    nickname: ''
  });

  // 모드 전환 시 에러 초기화
  useEffect(() => {
    setApiError(null);
    setErrors({ email: '', password: '', confirmPassword: '', nickname: '' });
  }, [isLoginMode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = { email: '', password: '', confirmPassword: '', nickname: '' };
    let isValid = true;

    if (!values.email) {
      newErrors.email = '이메일을 입력해주세요.';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      newErrors.email = '유효한 이메일 주소를 입력해주세요.';
      isValid = false;
    }

    if (!values.password) {
      newErrors.password = '비밀번호를 입력해주세요.';
      isValid = false;
    }

    if (!isLoginMode) {
      if (values.password !== values.confirmPassword) {
        newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
        isValid = false;
      }
      if (!values.nickname) {
        newErrors.nickname = '닉네임을 입력해주세요.';
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const toggleMode = () => {
    navigate(isLoginMode ? '/signup' : '/login');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setApiError(null);
    try {
      if (isLoginMode) {
        const payload = { email: values.email, password: values.password };
        const response = await authService.login(payload);
        const userData = response.data;
        
        localStorage.setItem('accessToken', userData.accessToken);
        localStorage.setItem('userInfo', JSON.stringify({ 
          userId: userData.userId,
          nickname: userData.nickname, 
          profileImageUrl: userData.profileImageUrl, 
          email: userData.email 
        }));

        dispatch(setLoginSuccess({ 
          accessToken: userData.accessToken, 
          refreshToken: '', 
          userId: userData.userId.toString(),
          nickname: userData.nickname,
          email: userData.email,
          profileImage: userData.profileImageUrl
        }));
        
        navigate('/');
      } else {
        const payload = { email: values.email, password: values.password, nickname: values.nickname };
        await authService.signup(payload);
        
        // ★ 3. alert() 제거하고 모달 띄우기
        setAlertState({
          isOpen: true,
          title: '회원가입 성공',
          description: '회원가입이 완료되었습니다.\n로그인 페이지로 이동합니다.',
          type: 'success',
          onOk: () => {
            navigate('/login'); // 확인 누르면 로그인 페이지로 이동
          }
        });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || '요청에 실패했습니다.';
      setApiError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'github' | 'google') => {
    const clientId = provider === 'github' ? import.meta.env.VITE_GITHUB_CLIENT_ID : import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const redirectUri = window.location.origin + `/auth/${provider}/callback`;
    let authUrl = provider === 'github'
      ? `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}`
      : `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=email%20profile`;
    window.location.href = authUrl;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <>
      <div className="flex justify-center items-center min-h-screen bg-black text-zinc-300 font-sans p-4 overflow-hidden">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative z-10 w-full max-w-md p-8 space-y-6 bg-zinc-900/50 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-indigo-500/10"
        >
          <motion.div variants={itemVariants} className="flex flex-col items-center space-y-4">
            <div className="w-24 h-24 p-2 bg-white/10 rounded-full border border-white/20 shadow-lg">
              <img src="/images/cat_mascot.png" alt="DADAP Mascot" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-3xl font-black text-white uppercase tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
              {isLoginMode ? 'WELCOME' : 'JOIN US'}
            </h2>
          </motion.div>
          
          <motion.form variants={itemVariants} onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="relative group">
              <input 
                type="email" id="email" name="email" value={values.email} onChange={handleChange} required 
                className="peer w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-indigo-500 transition-all"
                placeholder="Email"
              />
              <label htmlFor="email" className="absolute left-4 -top-2.5 text-xs text-indigo-400 bg-transparent px-1 transition-all duration-300
                peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-400
                peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-400">
                Email
              </label>
              {errors.email && <p className="text-xs text-red-400 mt-2 ml-1 font-medium">{errors.email}</p>}
            </div>

            <div className="relative group">
              <input 
                type="password" id="password" name="password" value={values.password} onChange={handleChange} required
                className="peer w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-indigo-500 transition-all"
                placeholder="Password"
              />
               <label htmlFor="password" className="absolute left-4 -top-2.5 text-xs text-indigo-400 bg-transparent px-1 transition-all duration-300
                peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-400
                peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-400">
                Password
              </label>
              {errors.password && <p className="text-xs text-red-400 mt-2 ml-1 font-medium">{errors.password}</p>}
            </div>

            {!isLoginMode && (
              <>
                <div className="relative group">
                  <input type="password" id="confirmPassword" name="confirmPassword" value={values.confirmPassword} onChange={handleChange} required
                    className="peer w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Confirm Password"
                  />
                  <label htmlFor="confirmPassword" className="absolute left-4 -top-2.5 text-xs text-indigo-400 bg-transparent px-1 transition-all duration-300
                    peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-400
                    peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-400">
                    Confirm Password
                  </label>
                  {errors.confirmPassword && <p className="text-xs text-red-400 mt-2 ml-1 font-medium">{errors.confirmPassword}</p>}
                </div>
                <div className="relative group">
                  <input type="text" id="nickname" name="nickname" value={values.nickname} onChange={handleChange} required
                    className="peer w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg text-white placeholder-transparent focus:outline-none focus:border-indigo-500 transition-all"
                    placeholder="Nickname"
                  />
                  <label htmlFor="nickname" className="absolute left-4 -top-2.5 text-xs text-indigo-400 bg-transparent px-1 transition-all duration-300
                    peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-base peer-placeholder-shown:text-zinc-400
                    peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-400">
                    Nickname
                  </label>
                  {errors.nickname && <p className="text-xs text-red-400 mt-2 ml-1 font-medium">{errors.nickname}</p>}
                </div>
              </>
            )}

            {apiError && <p className="text-sm text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{apiError}</p>}
            
            <button type="submit" 
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg shadow-indigo-600/30 hover:shadow-xl hover:shadow-indigo-600/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
              disabled={isLoading}>
              {isLoading ? '...' : (isLoginMode ? 'LOGIN' : 'CREATE ACCOUNT')}
            </button>
          </motion.form>

          <motion.div variants={itemVariants} className="text-center text-sm text-zinc-400">
            {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
            <button onClick={toggleMode} className="font-bold text-indigo-400 hover:text-indigo-300 ml-1 transition-colors">
              {isLoginMode ? 'Sign Up' : 'Login'}
            </button>
          </motion.div>

          <motion.div variants={itemVariants}>
            <div className="flex items-center my-4">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink mx-4 text-xs text-zinc-500 uppercase">Or</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>
            <div className="flex justify-center gap-4">
              <button onClick={() => handleSocialLogin('google')} className="w-12 h-12 flex items-center justify-center bg-black/20 border border-white/10 rounded-full hover:bg-white/10 transition-colors transform hover:scale-110">
                <FcGoogle size={24} />
              </button>
              <button onClick={() => handleSocialLogin('github')} className="w-12 h-12 flex items-center justify-center bg-black/20 border border-white/10 rounded-full text-white hover:bg-white/10 transition-colors transform hover:scale-110">
                <BsGithub size={24} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <style>{`
        .peer:focus ~ label, .peer:not(:placeholder-shown) ~ label {
          transform: translateY(-2.25rem) scale(0.75);
          color: #818cf8;
        }
      `}</style>

      {/* ★ 4. 모달 컴포넌트 렌더링 */}
      <AlertModal 
        isOpen={alertState.isOpen}
        onClose={closeAlert}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />
    </>
  );
}