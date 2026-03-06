import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/context/ThemeContext';
import * as SecureStore from 'expo-secure-store';

const ONBOARDING_KEY = 'hasCompletedOnboarding';

export default function Index() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const { colors, isDark } = useTheme();

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (token && user) {
        const onboarded = await SecureStore.getItemAsync(ONBOARDING_KEY);

        if (!onboarded) {
          router.replace('/(auth)/onboarding');
          return;
        }

        // Role-based routing
        if (user.role === 'patient') {
          router.replace('/(patient-tabs)/home');
        } else {
          router.replace('/(tabs)/dashboard');
        }
      } else {
        router.replace('/(auth)/login');
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [token, user]);

  return (
    <View className={`flex-1 items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
