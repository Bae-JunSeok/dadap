import axiosInstance from './axiosInstance';
import type { GlobalApiResponse } from '../types/api/common';

export type BoardPost = {
  postId: number;
  title: string;
  authorName: string;
  content: string;
  imageUrl: string | null;
  views: number;
  likes: number;
  liked: boolean;
  createdAt: string;
  updatedAt: string;
  comments: BoardComment[];
}

export type BoardComment = {
  commentId: number;
  parentCommentId: number | null;
  authorName: string;
  content: string;
  createdAt: string;
  replies: BoardComment[];
}

export type BoardListItem = {
  postId: number;
  title: string;
  authorName: string;
  views: number;
  likes: number;
  liked: boolean;
  createdAt: string;
  updatedAt: string;
}

export type BoardListResponse = {
  posts: BoardListItem[];
}

export const boardsService = {
  // 게시글 목록 조회
  getBoards: async (sort: 'latest' | 'likes' | 'views' = 'latest'): Promise<BoardListResponse> => {
    const res = await axiosInstance.get(`/boards?sort=${sort}`);
    console.log('boards API 응답:', res.data);
    // 백엔드에서 snake_case로 내려줄 때 프론트 타입에 맞게 변환
    const posts = (res.data.data?.posts ?? []).map((item: any) => ({
      postId: item.post_id,
      title: item.title,
      authorName: item.author_name || item.authorId || item.author_id || '알 수 없음',
      views: item.views ?? 0,
      likes: item.likes ?? 0,
      liked: item.liked ?? false,
      createdAt: item.created_at || item.createdAt || '',
      updatedAt: item.updated_at || item.updatedAt || '',
    }));
    return { posts };
  },

  // 게시글 상세 조회
  getBoard: async (postId: number): Promise<BoardPost> => {
    const res = await axiosInstance.get<GlobalApiResponse<BoardPost>>(`/boards/${postId}`);
    return res.data.data;
  },

  // 게시글 생성
  createBoard: async (req: { title: string; content: string; imageUrl?: string }, imageFile?: File): Promise<BoardPost> => {
    const formData = new FormData();
    formData.append('req', new Blob([JSON.stringify(req)], { type: 'application/json' }));
    if (imageFile) formData.append('imageFile', imageFile);
    const res = await axiosInstance.post<GlobalApiResponse<BoardPost>>('/boards', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  // 게시글 수정
  updateBoard: async (postId: number, req: { title: string; content: string; imageUrl?: string }, imageFile?: File): Promise<BoardPost> => {
    const formData = new FormData();
    formData.append('req', new Blob([JSON.stringify(req)], { type: 'application/json' }));
    if (imageFile) formData.append('imageFile', imageFile);
    const res = await axiosInstance.patch<GlobalApiResponse<BoardPost>>(`/boards/${postId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  // 게시글 삭제
  deleteBoard: async (postId: number): Promise<void> => {
    await axiosInstance.delete(`/boards/${postId}`);
  },

  // 게시글 좋아요
  likeBoard: async (postId: number): Promise<{ postId: number; views: number; likes: number; liked: boolean }> => {
    const res = await axiosInstance.post<GlobalApiResponse<{ postId: number; views: number; likes: number; liked: boolean }>>(`/boards/${postId}/like`);
    return res.data.data;
  },

  // 댓글 작성
  createComment: async (postId: number, req: { content: string; parentCommentId?: number | null }): Promise<BoardComment> => {
    const res = await axiosInstance.post<GlobalApiResponse<BoardComment>>(`/boards/${postId}/comments`, req);
    return res.data.data;
  },

  // 댓글 삭제
  deleteComment: async (postId: number, commentId: number): Promise<void> => {
    await axiosInstance.delete(`/boards/${postId}/comments/${commentId}`);
  },
};
