// ★ 수정된 부분: PayloadAction 앞에 'type' 키워드 추가
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// Slice의 state 타입 정의
interface AuthState {
  isLoggedIn: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  userId: string | null;
  nickname: string | null;
  email: string | null;
  profileImage: string | null;
}

// Hydration: localStorage에서 초기 상태 복구
const savedAccessToken = localStorage.getItem('accessToken');
const savedUserInfo = localStorage.getItem('userInfo');
let initialUserInfo = { userId: null, nickname: null, email: null, profileImage: '/images/cat_mascot.png' };

if (savedUserInfo) {
  try {
    const parsed = JSON.parse(savedUserInfo);
    initialUserInfo = {
      userId: parsed.userId?.toString() || null,
      nickname: parsed.nickname || null,
      email: parsed.email || null,
      // 로컬 테스트 중이므로 우선 고정 이미지 사용 (필요 시 주석 해제)
      // profileImage: parsed.profileImageUrl || parsed.profileImage || '/images/cat_mascot.png',
      profileImage: '/images/cat_mascot.png',
    };
  } catch (e) {
    console.error('Failed to parse saved user info', e);
  }
}

// 초기 state
const initialState: AuthState = {
  isLoggedIn: !!savedAccessToken, // accessToken이 localStorage에 있으면 true
  accessToken: savedAccessToken || null,
  refreshToken: null,
  ...initialUserInfo,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoginSuccess: (state, action: PayloadAction<{
      accessToken: string;
      refreshToken?: string;
      userId: string;
      nickname: string;
      email: string;
      profileImage?: string | null;
    }>) => {
      state.isLoggedIn = true;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken || null;
      state.userId = action.payload.userId;
      state.nickname = action.payload.nickname;
      state.email = action.payload.email;
      // 배포 시 실제 데이터(action.payload.profileImage)로 변경 필요
      localStorage.setItem('accessToken', action.payload.accessToken);
      if (action.payload.refreshToken) localStorage.setItem('refreshToken', action.payload.refreshToken);
      state.profileImage = '/images/cat_mascot.png';
    },
    setLogout: (state) => {
      state.isLoggedIn = false;
      state.accessToken = null;
      state.refreshToken = null;
      state.userId = null;
      state.nickname = null;
      state.email = null;
      state.profileImage = '/images/cat_mascot.png';
      // localStorage에서도 인증 정보 삭제
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userInfo'); // userInfo도 함께 삭제
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    updateUserInfo: (state, action: PayloadAction<Partial<Pick<AuthState, 'nickname' | 'profileImage'>>>) => {
      if (action.payload.nickname) state.nickname = action.payload.nickname;
      if (action.payload.profileImage) state.profileImage = action.payload.profileImage;
    }
  },
});

export const { setLoginSuccess, setLogout, setAccessToken, updateUserInfo } = authSlice.actions;
export default authSlice.reducer;
