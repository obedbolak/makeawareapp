import { View, Text } from 'react-native';
import { Link, Stack } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';

export default function NotFoundScreen() {
  const { isDark } = useTheme();

  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View
        className={`flex-1 items-center justify-center px-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <Text className={`mb-4 text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Page Not Found
        </Text>
        <Text
          className={`mb-8 text-center text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          The screen you're looking for doesn't exist.
        </Text>
        <Link href="/" className="text-primary text-base font-bold">
          Go to Home
        </Link>
      </View>
    </>
  );
}
