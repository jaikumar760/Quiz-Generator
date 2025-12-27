import api from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { GenerationResponse, HistoryResponse } from '../types';

export const questionService = {
  async generateMCQ(message: string, numQuestions: number): Promise<GenerationResponse> {
    const response = await api.post(API_ENDPOINTS.MCQ, {
      message,
      numQuestions,
    });
    return response.data;
  },

  async generateTF(message: string, numQuestions: number): Promise<GenerationResponse> {
    const response = await api.post(API_ENDPOINTS.TF, {
      message,
      numQuestions,
    });
    return response.data;
  },

  async generateFITB(message: string, numQuestions: number): Promise<GenerationResponse> {
    const response = await api.post(API_ENDPOINTS.FITB, {
      message,
      numQuestions,
    });
    return response.data;
  },

  async generateSA(message: string, numQuestions: number): Promise<GenerationResponse> {
    const response = await api.post(API_ENDPOINTS.SA, {
      message,
      numQuestions,
    });
    return response.data;
  },

  async submitScore(submissionData: {
    generationId: string;
    score: {
      total: number;
      correct: number;
      percent: number;
      breakdown: {
        easy: { correct: number; total: number };
        medium: { correct: number; total: number };
        hard: { correct: number; total: number };
      };
    };
    userAnswers: Array<{
      questionId: string;
      selectedOption: number | string;
      isCorrect: boolean;
    }>;
  }) {
    const response = await api.post(API_ENDPOINTS.SUBMIT_SCORE, submissionData);
    return response.data;
  },

  async getHistory(page: number = 1, limit: number = 10): Promise<HistoryResponse> {
    const response = await api.get(`${API_ENDPOINTS.HISTORY}?page=${page}&limit=${limit}`);
    return response.data;
  },
};