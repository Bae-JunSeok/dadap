import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// 면접 상태 타입 정의 (예시)
interface InterviewState {
  isRecording: boolean;
  questions: string[];
  currentQuestionIndex: number;
}

const initialState: InterviewState = {
  isRecording: false,
  questions: [],
  currentQuestionIndex: 0,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    startInterview: (state, action: PayloadAction<string[]>) => {
      state.isRecording = true;
      state.questions = action.payload;
      state.currentQuestionIndex = 0;
    },
    endInterview: (state) => {
      state.isRecording = false;
      state.questions = [];
    },
  },
});

export const { startInterview, endInterview } = interviewSlice.actions;

export default interviewSlice.reducer;
