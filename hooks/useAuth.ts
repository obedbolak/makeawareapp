import { useCallback } from 'react';
import { router } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import type { RegisterRole } from '@/types/auth';

export function useAuth() {
  const { user, token, isLoading, isAuthenticated, login, register, logout, updateProfile } =
    useAuthStore();

  // hooks/useAuth.ts
  const handleLogin = useCallback(
    async (email: string, password: string) => {
      try {
        const user = await login(email, password);

        // Use returned user directly
        if (user.role === 'patient') {
          router.replace('/(patient-tabs)/home');
        } else {
          router.replace('/(tabs)/dashboard');
        }

        return user;
      } catch (error) {
        throw error;
      }
    },
    [login]
  );

  const handleRegister = useCallback(
    async (data: {
      fullName: string;
      email: string;
      password: string;
      role: RegisterRole;
      phone?: string;
    }) => {
      try {
        await register(data);
        return true;
      } catch (error) {
        throw error;
      }
    },
    [register]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      router.replace('/(auth)/login');
    } catch (error) {
      console.error('Logout failed:', error);
      router.replace('/(auth)/login');
    }
  }, [logout]);

  // Role checks (lowercase from API)
  const isPatient = user?.role === 'patient';
  const isDataClerk = user?.role === 'data_clerk';
  const isClinician = user?.role === 'clinician';
  const isAdmin = user?.role === 'admin';
  const isStaff = isDataClerk || isClinician || isAdmin;

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    isPatient,
    isDataClerk,
    isClinician,
    isAdmin,
    isStaff,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateProfile,
  };
}
