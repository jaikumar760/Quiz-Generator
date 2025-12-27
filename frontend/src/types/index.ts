export interface User {
  _id: string;
  name: string;
  userId: string;
  email: string;
  totalQuizzes?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, userId: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
}

export interface Question {
  _id: string;
  type: 'MCQ' | 'TF' | 'FITB' | 'SAQ';
  topic: string;
  subtopic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  data: MCQData | TFData | FITBData | SAQData;
  createdAt: string;
}

export interface MCQData {
  options: string[];
  answer: number;
  explanation: string;
}

export interface TFData {
  answer: number; // 0 for false, 1 for true
  explanation: string;
}

export interface FITBData {
  answer: string;
  explanation: string;
}

export interface SAQData {
  answer: string;
}

export interface GenerationResponse {
  generationId: string;
  topic: string;
  totalQuestion: number;
  questions: Question[];
}

export interface UserAnswer {
  questionId: string;
  selectedOption: number | string;
  isCorrect: boolean;
}

export interface ScoreBreakdown {
  easy: { correct: number; total: number };
  medium: { correct: number; total: number };
  hard: { correct: number; total: number };
}

export interface QuizScore {
  total: number;
  correct: number;
  percent: number;
  attemptedAt: Date;
  breakdown: ScoreBreakdown;
}

export interface HistorySession {
  _id: string;
  generationId: string;
  prompt?: string;
  totalQuestions: number;
  topic: string;
  types: string[];
  questionIds: Question[];
  generatedAt: string;
  score?: QuizScore;
  userAnswers: UserAnswer[];
}

export interface HistoryResponse {
  success: boolean;
  history: HistorySession[];
  currentPage: number;
  totalPages: number;
  totalSessions: number;
}

export interface QuestionAttempt {
  generationId: string;
  questions: Question[];
  userAnswers: { [questionId: string]: number | string };
  currentQuestionIndex: number;
  isSubmitted: boolean;
}