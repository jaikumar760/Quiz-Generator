// Use Vite-provided env var if set (must be prefixed with VITE_). Falls back to the
// original hardcoded URL for backwards compatibility.
export const API_BASE_URL = (import.meta as any).env.VITE_API_BASE_URL || 'https://quizerrr-backend.onrender.com';

export const API_ENDPOINTS = {
  // Auth
  SIGNUP: '/auth/signup',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  PROFILE: '/auth/profile',
  REFRESH_TOKEN: '/auth/refresh-token',
  
  // Generation
  MCQ: '/generator/mcq',
  TF: '/generator/tf',
  FITB: '/generator/fitb',
  SA: '/generator/sa',
  
  // Quiz Submission
  SUBMIT_SCORE: '/submitScore',
  
  // History
  HISTORY: '/getHistory',
} as const;

export const QUESTION_TYPES = {
  MCQ: 'MCQ',
  TF: 'True/False',
  FITB: 'Fill in the Blank',
  SA: 'Short Answer',
} as const;

export const DIFFICULTY_COLORS = {
  easy: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  hard: 'bg-red-100 text-red-800 border-red-200',
} as const;

export const DIFFICULTY_COLORS_DARK = {
  easy: 'bg-green-900 text-green-100 border-green-700',
  medium: 'bg-yellow-900 text-yellow-100 border-yellow-700',
  hard: 'bg-red-900 text-red-100 border-red-700',
} as const;

export const LOCAL_STORAGE_KEYS = {
  THEME: 'quizerrr_theme',
  CURRENT_ATTEMPT: 'quizerrr_current_attempt',
  CACHED_HISTORY: 'quizerrr_cached_history',
} as const;