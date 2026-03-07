// ./services/api.ts

import axios from 'axios';
import { Config } from '@/constants/Config';
import { secureStorage } from '@/utils/secureStorage';

const api = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    try {
      console.log('🔑 Getting token from secure storage...');
      const token = await secureStorage.getToken();

      console.log('🔑 Token retrieved:', {
        exists: !!token,
        length: token?.length || 0,
        preview: token ? token.substring(0, 30) + '...' : 'NULL',
      });

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Authorization header set');
      } else {
        console.log('❌ NO TOKEN - Request will fail with 401');
      }

      console.log('🌐 API Request:', config.method?.toUpperCase(), config.url);
    } catch (error) {
      console.error('❌ Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.config.url);
    return response;
  },
  async (error) => {
    console.log('❌ API Error:', error.response?.status, error.config?.url);
    console.log('❌ Error data:', JSON.stringify(error.response?.data, null, 2));

    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await secureStorage.getRefreshToken();

        if (refreshToken) {
          const response = await axios.post(`${Config.API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { token: newToken } = response.data;
          await secureStorage.setToken(newToken);

          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        await secureStorage.clearAll();
      }
    }

    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
