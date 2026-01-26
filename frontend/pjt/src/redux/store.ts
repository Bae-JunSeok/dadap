import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import interviewSessionReducer from './slices/interviewSessionSlice';
import interviewUIReducer from './slices/interviewUISlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    interviewSession: interviewSessionReducer,
    interviewUI: interviewUIReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
