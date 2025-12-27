import api from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { User } from '../types';

export const authService = {
  async signup(name: string, userId: string, email: string, password: string) {
    const response = await api.post(API_ENDPOINTS.SIGNUP, {
      name,
      userId,
      email,
      password,
    });
    return response.data;
  },

  async login(email: string, password: string) {
    const response = await api.post(API_ENDPOINTS.LOGIN, {
      email,
      password,
    });
    return response.data;
  },

  async logout() {
    const response = await api.post(API_ENDPOINTS.LOGOUT);
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await api.get(API_ENDPOINTS.PROFILE);
    return response.data;
  },

  async refreshToken() {
    const response = await api.get(API_ENDPOINTS.REFRESH_TOKEN);
    return response.data;
  },
};