import axiosInstance from './axiosInstance';
import type { GlobalApiResponse } from '../../types/api/common';
import type {
  InterviewCreateRequest,
  InterviewCreateResponse,
  NextQuestionResponse,
  UploadResponse,
  AnalyzeAudioResponse,
  AnalyzeVideoResponse,
  InterviewTurnsResponse,
  ReportResponse,
  AnalysisJobResponse,
  QuestionListResponse,
  QuestionDetailResponse,
} from './interview';

export const interviewService = {
  // 2.1 Create Interview
  createInterview: async (data: InterviewCreateRequest) => {
    const response = await axiosInstance.post<GlobalApiResponse<InterviewCreateResponse>>('/api/interviews', data);
    console.log("인터뷰 생성 응답:", response.data);
    return response.data;
  },

  // 2.2 Next Question
  getNextQuestion: async (interviewId: number) => {
    const response = await axiosInstance.post<GlobalApiResponse<NextQuestionResponse>>(`/api/interviews/${interviewId}/next-question`);
    return response.data;
  },

  // 2.3 Upload Audio
  uploadAudio: async (interviewId: number, turnId: number, audioFile: File) => {
    const formData = new FormData();
    formData.append('audioFile', audioFile);
    const response = await axiosInstance.post<GlobalApiResponse<UploadResponse>>(
      `/api/interviews/${interviewId}/turns/${turnId}/upload-audio`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // 2.4 Upload Video
  uploadVideo: async (interviewId: number, turnId: number, videoFile: File) => {
    const formData = new FormData();
    formData.append('videoFile', videoFile);
    const response = await axiosInstance.post<GlobalApiResponse<UploadResponse>>(
      `/api/interviews/${interviewId}/turns/${turnId}/upload-video`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  // 2.5 Analyze Audio (Sync)
  analyzeAudio: async (interviewId: number, turnId: number) => {
    const response = await axiosInstance.post<GlobalApiResponse<AnalyzeAudioResponse>>(`/api/interviews/${interviewId}/turns/${turnId}/analyze-audio`);
    return response.data;
  },

  // 2.6 Analyze Video (Async)
  analyzeVideo: async (interviewId: number, turnId: number) => {
    const response = await axiosInstance.post<GlobalApiResponse<AnalyzeVideoResponse>>(`/api/interviews/${interviewId}/turns/${turnId}/analyze-video`);
    return response.data;
  },

  // 2.7 Analyze (Legacy)
  analyzeLegacy: async (interviewId: number, turnId: number) => {
    const response = await axiosInstance.post<GlobalApiResponse<AnalyzeAudioResponse>>(`/api/interviews/${interviewId}/turns/${turnId}/analyze`);
    return response.data;
  },

  // 3.1 Get Turns
  getInterviewTurns: async (interviewId: number) => {
    const response = await axiosInstance.get<GlobalApiResponse<InterviewTurnsResponse>>(`/api/interviews/${interviewId}/turns`);
    return response.data;
  },

  // 4.1 Generate Report
  generateReport: async (interviewId: number) => {
    const response = await axiosInstance.post<GlobalApiResponse<ReportResponse>>(`/api/interviews/${interviewId}/report/generate`);
    return response.data;
  },

  // 4.2 Get Report
  getReport: async (interviewId: number) => {
    const response = await axiosInstance.get<GlobalApiResponse<ReportResponse>>(`/api/interviews/${interviewId}/report`);
    return response.data;
  },

  // 5.1 Get Job Status
  getAnalysisJob: async (jobId: number) => {
    const response = await axiosInstance.get<GlobalApiResponse<AnalysisJobResponse>>(`/api/analysis-jobs/${jobId}`);
    return response.data;
  },

  // 7.1 Get Question List (Learning)
  // Note: Not wrapped in GlobalApiResponse
  getQuestions: async (params?: { categoryId?: number; page?: number; size?: number }) => {
    const response = await axiosInstance.get<QuestionListResponse>('/learning/questions', { params });
    // Since /learning/** is not wrapped, axiosInstance interceptor might behave differently or we assume it returns raw data for these paths.
    // Assuming axiosInstance returns response.data directly:
    return response as unknown as QuestionListResponse; 
  },

  // 7.2 Get Question Detail (Learning)
  // Note: Not wrapped in GlobalApiResponse
  getQuestionDetail: async (questionId: number) => {
    const response = await axiosInstance.get<QuestionDetailResponse>(`/learning/questions/${questionId}`);
    return response as unknown as QuestionDetailResponse;
  },
};