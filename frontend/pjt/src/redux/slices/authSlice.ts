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
    // 로그인 성공 시 호출될 리듀서
    loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    // 로그아웃 시 호출될 리듀서
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.token = null;
    },
  },
});

// 액션 생성자 export
export const { loginSuccess, logout } = authSlice.actions;

// 리듀서 export
export default authSlice.reducer;