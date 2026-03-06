//./utils/secureStorage.ts
import * as SecureStore from 'expo-secure-store';

const KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PIN: 'user_pin',
} as const;

export const secureStorage = {
  // Auth Token
  async setToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.AUTH_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return await SecureStore.getItemAsync(KEYS.AUTH_TOKEN);
  },

  async removeToken(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.AUTH_TOKEN);
  },

  // Refresh Token
  async setRefreshToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.REFRESH_TOKEN, token);
  },

  async getRefreshToken(): Promise<string | null> {
    return await SecureStore.getItemAsync(KEYS.REFRESH_TOKEN);
  },

  async removeRefreshToken(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.REFRESH_TOKEN);
  },

  // User PIN
  async setPin(pin: string): Promise<void> {
    await SecureStore.setItemAsync(KEYS.USER_PIN, pin);
  },

  async getPin(): Promise<string | null> {
    return await SecureStore.getItemAsync(KEYS.USER_PIN);
  },

  async removePin(): Promise<void> {
    await SecureStore.deleteItemAsync(KEYS.USER_PIN);
  },

  // Clear all secure data on logout
  async clearAll(): Promise<void> {
    await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
  },
};
