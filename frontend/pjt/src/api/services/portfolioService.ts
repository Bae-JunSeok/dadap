import axiosInstance from '../axiosInstance';

export interface PortfolioUploadResponse {
  message: string;
  portfolioId: number;
}

export interface PortfolioQuestion {
  id: number;
  content: string;
  intent: string;
  topic: string | null;
  depth: number;
  children: PortfolioQuestion[];
}

export interface PortfolioQuestionsResponse {
  portfolioId: number;
  count: number;
  questions: PortfolioQuestion[];
}

export const portfolioService = {
  uploadPortfolio: async (file: File, userId: string, title?: string): Promise<PortfolioUploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('userId', userId);
    if (title) {
      formData.append('title', title);
    }

    return axiosInstance.post('/api/v1/portfolios', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  getPortfolioQuestions: async (portfolioId: number): Promise<PortfolioQuestionsResponse> => {
    return axiosInstance.get(`/api/v1/portfolios/${portfolioId}/questions`);
  },
};
