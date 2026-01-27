import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../store';

// 질문 객체의 타입 정의
interface Question {
  id: number;
  text: string;
  keywords: string[];
  hint: string;
}

// 답변 객체의 타입 정의
export interface Answer {
  turnId: number; // 백엔드 turnId와 매핑
  questionId: number; // 프론트엔드 질문 인덱스
  content: string;
  duration: number;
  videoUrl?: string;
  answerText?: string;
  feedbackText?: string; // AI 피드백 추가
  videoKey?: string;
}

// 분석 결과 타입 정의
interface AnalysisResult {
  overallScore?: number;
  totalScore?: number;
  eyeContactScore: number;
  voiceStabilityScore: number;
  logicScore: number;
  expressionScore: number;
  strengths?: string;
  totalFeedback?: string;
  improvements?: string;
}

// 장비 체크 상태 타입 정의
export type CheckStatus = 'pending' | 'loading' | 'success' | 'error';

// 인터뷰 상태의 타입 정의
interface InterviewState {
  interviewId: number | null;
  deviceStatus: {
    webcam: CheckStatus;
    mic: CheckStatus;
    face: CheckStatus;
    voice: CheckStatus;
  };
  isReady: boolean;
  questions: Question[];
  currentIndex: number;
  answers: Answer[];
  analysisResult: AnalysisResult | null;
  isInterviewFinished: boolean;
  runMode: 'PRACTICE' | 'REAL' | null;
  targetQuestionCount: number;
}

const initialState: InterviewState = {
  interviewId: null,
  deviceStatus: { webcam: 'loading', mic: 'loading', face: 'loading', voice: 'loading' },
  isReady: false,
  questions: [],
  currentIndex: 0,
  answers: [],
  analysisResult: null,
  isInterviewFinished: false,
  runMode: null,
  targetQuestionCount: 5,
};

export const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    updateDeviceStatus: (state, action: PayloadAction<Partial<InterviewState['deviceStatus']>>) => {
      state.deviceStatus = { ...state.deviceStatus, ...action.payload };
      state.isReady = Object.values(state.deviceStatus).every((s) => s === 'success');
    },
    resetDeviceCheck: (state) => {
      state.deviceStatus = initialState.deviceStatus;
      state.isReady = false;
    },
    setInterviewId: (state, action: PayloadAction<number>) => {
      state.interviewId = action.payload;
    },
    setInterviewConfig: (state, action: PayloadAction<{ targetQuestionCount: number; runMode: 'PRACTICE' | 'REAL' }>) => {
      state.targetQuestionCount = action.payload.targetQuestionCount;
      state.runMode = action.payload.runMode;
    },
    setQuestions: (state, action: PayloadAction<Question[]>) => {
      state.questions = action.payload;
    },
    addQuestion: (state, action: PayloadAction<Question>) => {
      state.questions.push(action.payload);
    },
    nextQuestion: (state) => {
      state.currentIndex += 1;
    },
    setCurrentIndex: (state, action: PayloadAction<number>) => {
      state.currentIndex = action.payload;
    },
    // 답변 프로세스 시작 시 호출하여 turnId로 빈 답변 객체 생성
    startNewAnswer: (state, action: PayloadAction<{ turnId: number }>) => {
      const { turnId } = action.payload;
      const existing = state.answers.find(a => a.turnId === turnId);
      if (!existing) {
        state.answers.push({
          turnId,
          questionId: state.currentIndex, // 현재 질문 인덱스에 연결
          content: '',
          duration: 0,
        });
      }
    },
    // 분석 후 답변 정보 업데이트
    updateAnswer: (state, action: PayloadAction<Partial<Answer> & { turnId: number }>) => {
      const { turnId, ...updates } = action.payload;
      const answer = state.answers.find(a => a.turnId === turnId);
      if (answer) {
        Object.assign(answer, updates);
      }
    },
    finishInterview: (state) => {
      state.isInterviewFinished = true;
    },
    resetInterview: (state) => {
      return initialState;
    },
  },
});

export const {
  updateDeviceStatus, resetDeviceCheck,
  setInterviewId, setInterviewConfig, setQuestions, addQuestion,
  nextQuestion, setCurrentIndex, startNewAnswer, updateAnswer,
  finishInterview,
  resetInterview,
} = interviewSlice.actions;

export const selectInterviewState = (state: RootState) => state.interview;
export const selectDeviceStatus = (state: RootState) => state.interview.deviceStatus;
export const selectIsReady = (state: RootState) => state.interview.isReady;

export default interviewSlice.reducer;