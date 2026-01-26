// ★ 수정된 부분: PayloadAction 앞에 'type' 키워드 추가
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

// 사용자 정보 타입 정의 (필요에 따라 확장)
interface User {
  id: string;
  email: string;
  name: string;
}

// Slice의 state 타입 정의
interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
}

// 초기 state
const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLoginSuccess: (state, action: PayloadAction<{
      accessToken: string;
      refreshToken: string;
      userId: string;
    }>) => {
      state.isLoggedIn = true;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.userId = action.payload.userId;
    },
    setLogout: (state) => {
      state.isLoggedIn = false;
      state.accessToken = null;
      state.refreshToken = null;
      state.userId = null;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
  },
});

export const { setLoginSuccess, setLogout, setAccessToken } = authSlice.actions;
export default authSlice.reducer;
