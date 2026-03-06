import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';
import type { LoginRequest, RegisterRequest, User } from '@/types/auth';

export const authService = {
  async login(data: LoginRequest): Promise<{ token: string; refreshToken: string; user: User }> {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, data);
    // API returns { success, message, data: { token, refreshToken, user } }
    return response.data.data;
  },

  async register(data: RegisterRequest): Promise<{ message: string; data: User }> {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, data);
    return response.data;
  },

  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const response = await api.post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken });
    return response.data.data;
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await api.get('/auth/profile');
    return response.data.data;
  },

  async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await api.put('/auth/profile', updates);
    return response.data.data;
  },

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const response = await api.put('/auth/change-password', data);
    return response.data;
  },
};
