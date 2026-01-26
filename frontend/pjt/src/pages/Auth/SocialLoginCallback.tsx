import React, { useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { authService } from '../../api/services/authService';
import { setLoginSuccess } from '../../redux/slices/authSlice';
import { setUserInfo } from '../../redux/slices/userSlice';
import Loading from '../../components/Common/Loading';

const SocialLoginCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { provider } = useParams<{ provider: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const code = searchParams.get('code');

    if (code && provider) {
      handleSocialLogin(provider, code);
    } else {
      console.error('No code or provider found');
      navigate('/login');
    }
  }, [provider, searchParams]);

  const handleSocialLogin = async (provider: string, code: string) => {
    try {
      let response;
      if (provider === 'github') {
        response = await authService.githubLogin(code);
      } else if (provider === 'google') {
        response = await authService.googleLogin(code);
      }

      if (response && response.status === 200 && response.data) {
        const { accessToken, userId, nickname, email, profileImageUrl } = response.data;

        dispatch(setLoginSuccess({
          accessToken,
          refreshToken: '',
          userId: userId.toString()
        }));

        dispatch(setUserInfo({
          userId: userId.toString(),
          nickname,
          email,
          profileImage: profileImageUrl || undefined
        }));

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('userInfo', JSON.stringify({
          userId,
          nickname,
          email,
          profileImageUrl
        }));

        navigate('/');
      } else {
        alert('소셜 로그인에 실패했습니다.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Social login error:', error);
      alert('로그인 처리 중 오류가 발생했습니다.');
      navigate('/login');
    }
  };

  return <Loading />;
};

export default SocialLoginCallback;
