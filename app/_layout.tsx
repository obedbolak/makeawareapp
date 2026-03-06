import { useEffect, useCallback, useState } from 'react';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { useDatabase } from '@/hooks/useDatabase';
import { useAuthStore } from '@/stores/authStore';

import '../global.css';

SplashScreen.preventAutoHideAsync();

function RootLayoutInner() {
  const [appReady, setAppReady] = useState(false);
  const { colors, isDark } = useTheme();
  const { isReady: dbReady } = useDatabase();
  const loadStoredAuth = useAuthStore((s) => s.loadStoredAuth);

  useEffect(() => {
    (async () => {
      try {
        await loadStoredAuth();
      } catch (e) {
        console.warn('Error loading auth:', e);
      } finally {
        setAppReady(true);
      }
    })();
  }, []);

  const onLayout = useCallback(async () => {
    if (appReady && dbReady) {
      await SplashScreen.hideAsync();
    }
  }, [appReady, dbReady]);

  if (!appReady || !dbReady) return null;

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`} onLayout={onLayout}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(patient-tabs)" />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootLayoutInner />
    </ThemeProvider>
  );
}
