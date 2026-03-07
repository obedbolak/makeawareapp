// stores/authStore.ts
import { create } from 'zustand';
import { secureStorage } from '@/utils/secureStorage';
import { storage, STORAGE_KEYS } from '@/utils/storage';
import { authService } from '@/services/authService';
import { socketService } from '@/services/socketService';
import type { User, RegisterRole } from '@/types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  patientId: string | null; // <-- ADD THIS

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setTokens: (token: string, refreshToken: string) => void;
  setPatientId: (patientId: string | null) => void; // <-- ADD THIS

  loadStoredAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    role: RegisterRole;
    phone?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  refreshToken: null,
  isLoading: false,
  isAuthenticated: false,
  patientId: null, // <-- ADD THIS

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setToken: (token) => set({ token, isAuthenticated: !!token }),
  setTokens: (token, refreshToken) => set({ token, refreshToken }),
  setPatientId: (patientId) => set({ patientId }), // <-- ADD THIS

  loadStoredAuth: async () => {
    try {
      const token = await secureStorage.getToken();
      const refreshToken = await secureStorage.getRefreshToken();
      const user = await storage.get<User>(STORAGE_KEYS.USER_PROFILE);
      const patientId = await storage.get<string>(STORAGE_KEYS.PATIENT_ID); // <-- ADD THIS

      if (token && user) {
        set({ token, refreshToken, user, patientId, isAuthenticated: true });

        // Connect socket and setup patient link listener
        socketService.connect(token, user.role);
        setupPatientLinkListener(set);
      } else {
        set({
          token: null,
          refreshToken: null,
          user: null,
          patientId: null,
          isAuthenticated: false,
        });
      }
    } catch (error) {
      console.error('Failed to load stored auth:', error);
      set({
        token: null,
        refreshToken: null,
        user: null,
        patientId: null,
        isAuthenticated: false,
      });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const { token, refreshToken, user } = await authService.login({ email, password });

      await secureStorage.setToken(token);
      await secureStorage.setRefreshToken(refreshToken);
      await storage.set(STORAGE_KEYS.USER_PROFILE, user);

      socketService.connect(token, user.role);

      // Setup listener for patient linking
      setupPatientLinkListener(set);

      set({
        token,
        refreshToken,
        user,
        isLoading: false,
        isAuthenticated: true,
      });

      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true });
    try {
      await authService.register(data);
      set({ isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    console.log('authStore: Starting logout...');
    set({ isLoading: true });

    try {
      try {
        socketService.disconnect();
        console.log('authStore: Socket disconnected');
      } catch (socketError) {
        console.warn('authStore: Socket disconnect error (ignored):', socketError);
      }

      try {
        await secureStorage.clearAll();
        console.log('authStore: Secure storage cleared');
      } catch (storageError) {
        console.warn('authStore: Secure storage error (ignored):', storageError);
      }

      try {
        await storage.remove(STORAGE_KEYS.USER_PROFILE);
        await storage.remove(STORAGE_KEYS.PATIENT_ID); // <-- ADD THIS
        console.log('authStore: User profile removed');
      } catch (asyncError) {
        console.warn('authStore: Async storage error (ignored):', asyncError);
      }

      set({
        user: null,
        token: null,
        refreshToken: null,
        patientId: null, // <-- ADD THIS
        isLoading: false,
        isAuthenticated: false,
      });

      console.log('authStore: Logout completed successfully');
    } catch (error) {
      console.error('authStore: Logout error:', error);

      set({
        user: null,
        token: null,
        refreshToken: null,
        patientId: null, // <-- ADD THIS
        isLoading: false,
        isAuthenticated: false,
      });
    }
  },

  updateProfile: async (updates: Partial<User>) => {
    const { user } = get();
    if (!user) return;

    try {
      const updatedUser = await authService.updateProfile(updates);
      await storage.set(STORAGE_KEYS.USER_PROFILE, updatedUser);
      set({ user: updatedUser });
    } catch (error) {
      const localUpdate = { ...user, ...updates };
      await storage.set(STORAGE_KEYS.USER_PROFILE, localUpdate);
      set({ user: localUpdate });
    }
  },
}));

// Helper to setup patient link listener
function setupPatientLinkListener(set: any) {
  socketService.on('patient:linked', async (data) => {
    console.log('🔗 Patient linked:', data.patientId);
    await storage.set(STORAGE_KEYS.PATIENT_ID, data.patientId);
    set({ patientId: data.patientId });
  });
}
