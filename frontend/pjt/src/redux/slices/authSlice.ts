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
let initialUserInfo = { userId: null, nickname: null, email: null, profileImage: null };

if (savedUserInfo) {
  try {
    const parsed = JSON.parse(savedUserInfo);
    initialUserInfo = {
      userId: parsed.userId?.toString() || null,
      nickname: parsed.nickname || null,
      email: parsed.email || null,
      profileImage: parsed.profileImageUrl || parsed.profileImage || null,
    };
  } catch (e) {
    console.error('Failed to parse saved user info', e);
  }
}

// 초기 state
const initialState: AuthState = {
  isLoggedIn: !!savedAccessToken,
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
      state.profileImage = action.payload.profileImage || null;
    },
    setLogout: (state) => {
      state.isLoggedIn = false;
      state.accessToken = null;
      state.refreshToken = null;
      state.userId = null;
      state.nickname = null;
      state.email = null;
      state.profileImage = null;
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
