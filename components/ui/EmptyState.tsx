import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors, isDark } = useTheme();

  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      <View
        className={`mb-6 h-20 w-20 items-center justify-center rounded-full ${
          isDark ? 'bg-gray-800' : 'bg-gray-100'
        }`}>
        <Ionicons name={icon} size={36} color={colors.textTertiary} />
      </View>

      <Text
        className={`mb-2 text-center text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
        {title}
      </Text>

      {message && (
        <Text className={`mb-6 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {message}
        </Text>
      )}

      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} size="sm" fullWidth={false} />
      )}
    </View>
  );
}
