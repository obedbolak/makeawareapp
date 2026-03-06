import { create } from 'zustand';
import { storage, STORAGE_KEYS } from '@/utils/storage';

interface AppState {
  // Network
  isOnline: boolean;

  // Sync
  lastSyncTime: string | null;
  isSyncing: boolean;

  // App state
  isFirstLaunch: boolean;
  hasCompletedOnboarding: boolean;

  // Setters
  setOnline: (status: boolean) => void;
  setLastSync: (time: string) => void;
  setSyncing: (status: boolean) => void;

  // Onboarding
  loadOnboardingStatus: () => Promise<void>;
  completeOnboarding: () => Promise<void>;

  // Sync
  loadLastSync: () => Promise<void>;
  updateLastSync: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  isOnline: true,
  lastSyncTime: null,
  isSyncing: false,
  isFirstLaunch: true,
  hasCompletedOnboarding: false,

  // Network
  setOnline: (status) => set({ isOnline: status }),

  // Sync status
  setLastSync: (time) => set({ lastSyncTime: time }),
  setSyncing: (status) => set({ isSyncing: status }),

  // Load onboarding status from storage
  loadOnboardingStatus: async () => {
    try {
      const completed = await storage.get<boolean>(STORAGE_KEYS.ONBOARDING_COMPLETE);
      set({
        hasCompletedOnboarding: completed === true,
        isFirstLaunch: completed !== true,
      });
    } catch (error) {
      console.error('Failed to load onboarding status:', error);
    }
  },

  // Mark onboarding as complete
  completeOnboarding: async () => {
    try {
      await storage.set(STORAGE_KEYS.ONBOARDING_COMPLETE, true);
      set({ hasCompletedOnboarding: true, isFirstLaunch: false });
    } catch (error) {
      console.error('Failed to save onboarding status:', error);
    }
  },

  // Load last sync time
  loadLastSync: async () => {
    try {
      const lastSync = await storage.get<string>(STORAGE_KEYS.LAST_SYNC);
      set({ lastSyncTime: lastSync });
    } catch (error) {
      console.error('Failed to load last sync:', error);
    }
  },

  // Update last sync to now
  updateLastSync: async () => {
    try {
      const now = new Date().toISOString();
      await storage.set(STORAGE_KEYS.LAST_SYNC, now);
      set({ lastSyncTime: now });
    } catch (error) {
      console.error('Failed to update last sync:', error);
    }
  },
}));
