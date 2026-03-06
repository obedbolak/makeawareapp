import { View, ActivityIndicator, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  message?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  size = 'large',
  message,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const { colors, isDark } = useTheme();

  return (
    <View
      className={`items-center justify-center ${
        fullScreen ? 'flex-1' : 'py-12'
      } ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <ActivityIndicator size={size} color={colors.primary} />
      {message && (
        <Text className={`mt-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {message}
        </Text>
      )}
    </View>
  );
}
