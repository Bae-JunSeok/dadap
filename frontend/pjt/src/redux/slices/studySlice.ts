// ★ createSelector를 추가로 임포트합니다.
import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit';

// 게시글 타입 정의
export interface StudyPost {
  id: number;
  title: string;
  category: string;
  author: string;
  date: string;
  views: number;
  comments: number;
  content: string;
  modelAnswer?: string;
}

// 스터디 상태 정의
interface StudyState {
  currentCategory: string;
  posts: StudyPost[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: StudyState = {
  currentCategory: 'ALL',
  posts: [],
  status: 'idle',
};

const studySlice = createSlice({
  name: 'study',
  initialState,
  reducers: {
    setCategory: (state, action: PayloadAction<string>) => {
      state.currentCategory = action.payload;
    },
    setPosts: (state, action: PayloadAction<StudyPost[]>) => {
      state.posts = action.payload;
    },
  },
});

export const { setCategory, setPosts } = studySlice.actions;

// 기본 Selectors
export const selectCurrentCategory = (state: any) => state.study.currentCategory;
export const selectAllPosts = (state: any) => state.study.posts;

// ★ [핵심 수정] Memoized Selector (createSelector 사용)
export const selectFilteredPosts = createSelector(
  [selectCurrentCategory, selectAllPosts],
  (category, posts) => {
    if (category === 'ALL') return posts;
    return posts.filter((post: StudyPost) => post.category === category);
  }
);

export default studySlice.reducer;