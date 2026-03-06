import { View, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface BadgeProps {
  label: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'default';
  size?: 'sm' | 'md';
}

export function Badge({ label, variant = 'default', size = 'sm' }: BadgeProps) {
  const { colors, isDark } = useTheme();

  const variantStyles: Record<string, { bg: string; text: string }> = {
    success: {
      bg: isDark ? 'bg-green-900/50' : 'bg-green-100',
      text: isDark ? 'text-green-400' : 'text-green-700',
    },
    warning: {
      bg: isDark ? 'bg-yellow-900/50' : 'bg-yellow-100',
      text: isDark ? 'text-yellow-400' : 'text-yellow-700',
    },
    error: {
      bg: isDark ? 'bg-red-900/50' : 'bg-red-100',
      text: isDark ? 'text-red-400' : 'text-red-700',
    },
    info: {
      bg: isDark ? 'bg-blue-900/50' : 'bg-blue-100',
      text: isDark ? 'text-blue-400' : 'text-blue-700',
    },
    default: {
      bg: isDark ? 'bg-gray-700' : 'bg-gray-100',
      text: isDark ? 'text-gray-300' : 'text-gray-600',
    },
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5',
    md: 'px-3 py-1',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
  };

  const style = variantStyles[variant];

  return (
    <View className={`self-start rounded-full ${style.bg} ${sizeClasses[size]}`}>
      <Text className={`font-semibold ${style.text} ${textSizeClasses[size]}`}>{label}</Text>
    </View>
  );
}
