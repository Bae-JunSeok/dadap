import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type CheckStatus = 'pending' | 'loading' | 'success' | 'error';

// 답변 데이터 타입 정의
interface Answer {
  questionId: number;
  content: string; // 답변 내용 (텍스트) - 음성 인식(STT) 결과가 들어갈 곳
  duration?: number; // 답변 소요 시간 (초)
}

// 질문 데이터 타입
interface Question {
  id: number;
  text: string;
  keywords: string[];
  hint: string;
}

// 분석 결과 데이터 타입
interface AnalysisResult {
  overallScore: number;
  eyeContactScore: number;
  voiceStabilityScore: number;
  logicScore: number;
  expressionScore: number;
  strengths: string;
  improvements: string;
}

interface InterviewState {
  // 1. 장비 체크 상태
  deviceStatus: {
    webcam: CheckStatus;
    mic: CheckStatus;
    face: CheckStatus;
    voice: CheckStatus;
  };
  isReady: boolean;

  // 2. 면접 진행 상태
  questions: Question[];    // 질문 객체 배열로 변경
  currentIndex: number;     // 현재 질문 인덱스 (0부터 시작)
  answers: Answer[];        // 사용자 답변 목록
  isFinished: boolean;      // 면접 종료 여부

  // 3. 최종 리포트 데이터
  analysisResult: AnalysisResult | null;
}

// 초기 질문 데이터 (Practice Mode용)
const INITIAL_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "객체지향 프로그래밍(OOP)의 4가지 특징에 대해 설명해주세요.",
    keywords: ["캡슐화", "상속", "다형성", "추상화", "클래스"],
    hint: "붕어빵 틀(Class)과 붕어빵(Object)의 관계를 생각해보세요."
  },
  {
    id: 2,
    text: "RESTful API란 무엇이며 특징은 무엇인가요?",
    keywords: ["HTTP 메서드", "URI", "자원(Resource)", "Stateless"],
    hint: "HTTP URI를 통해 자원을 명시하고, HTTP Method를 통해 행위를 적용합니다."
  },
  {
    id: 3,
    text: "브라우저 렌더링 과정(CRP)에 대해 설명해주세요.",
    keywords: ["HTML 파싱", "DOM 트리", "CSSOM", "Render Tree"],
    hint: "HTML을 받아 화면에 그리기까지의 과정입니다."
  },
  {
    id: 4,
    text: "React의 Virtual DOM은 무엇이며 어떤 이점이 있나요?",
    keywords: ["가상 돔", "Reconciliation", "Diffing Algorithm", "성능 최적화"],
    hint: "메모리에 가상의 DOM을 두어 변경 사항만 효율적으로 실제 DOM에 반영합니다."
  },
  {
    id: 5,
    text: "프로세스와 스레드의 차이는 무엇인가요?",
    keywords: ["메모리 공유", "실행 단위", "Context Switching", "동시성"],
    hint: "프로세스는 자원을 할당받는 작업의 단위, 스레드는 실행 흐름의 단위입니다."
  }
];

const initialState: InterviewState = {
  deviceStatus: {
    webcam: 'loading',
    mic: 'loading',
    face: 'loading',
    voice: 'loading',
  },
  isReady: false,
  questions: INITIAL_QUESTIONS,
  currentIndex: 0,
  answers: [],
  isFinished: false,
  analysisResult: null,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    // --- 장비 체크 ---
    updateDeviceStatus: (state, action: PayloadAction<Partial<InterviewState['deviceStatus']>>) => {
      state.deviceStatus = { ...state.deviceStatus, ...action.payload };
      state.isReady = Object.values(state.deviceStatus).every((s) => s === 'success');
    },
    resetDeviceCheck: (state) => {
      state.deviceStatus = initialState.deviceStatus;
      state.isReady = false;
    },

    // --- 면접 진행 ---
    nextQuestion: (state) => {
      if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex += 1;
      } else {
        state.isFinished = true;
      }
    },
    saveAnswer: (state, action: PayloadAction<Answer>) => {
      const existingIndex = state.answers.findIndex(a => a.questionId === action.payload.questionId);
      if (existingIndex >= 0) {
        state.answers[existingIndex] = action.payload;
      } else {
        state.answers.push(action.payload);
      }
    },
    // 면접 종료 시 임시 결과 생성 (나중엔 서버에서 받음)
    finishInterview: (state) => {
      state.isFinished = true;
      state.analysisResult = {
        overallScore: 88,
        eyeContactScore: 92,
        voiceStabilityScore: 85,
        logicScore: 78,
        expressionScore: 80,
        strengths: "전문 용어를 적절히 사용하여 답변의 신뢰도를 높였습니다.",
        improvements: "답변 중간에 망설이는 시간이 다소 길었습니다."
      };
    },
    resetInterview: (state) => {
      state.currentIndex = 0;
      state.answers = [];
      state.isFinished = false;
      state.analysisResult = null;
    }
  },
});

export const { 
  updateDeviceStatus, resetDeviceCheck,
  nextQuestion, saveAnswer, finishInterview, resetInterview 
} = interviewSlice.actions;

export const selectDeviceStatus = (state: any) => state.interview.deviceStatus;
export const selectIsReady = (state: any) => state.interview.isReady;
export const selectInterviewState = (state: any) => state.interview;

export default interviewSlice.reducer;