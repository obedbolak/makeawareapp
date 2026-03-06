import { View, Text, Image } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { getInitials } from '@/utils/helpers';

interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
}

export function Avatar({ name, imageUrl, size = 'md', color }: AvatarProps) {
  const { colors, isDark } = useTheme();

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
    xl: 'text-2xl',
  };

  const sizePixels = {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  };

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        className={`${sizeClasses[size]} rounded-full`}
        style={{ width: sizePixels[size], height: sizePixels[size] }}
      />
    );
  }

  return (
    <View
      className={`${sizeClasses[size]} items-center justify-center rounded-full ${
        isDark ? 'bg-gray-700' : 'bg-primary-light'
      }`}>
      <Text
        className={`font-bold ${textSizeClasses[size]}`}
        style={{ color: color || colors.primary }}>
        {getInitials(name)}
      </Text>
    </View>
  );
}
