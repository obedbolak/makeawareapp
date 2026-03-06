import { View, TouchableOpacity, type ViewProps } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface CardProps extends ViewProps {
  onPress?: () => void;
  padded?: boolean;
  variant?: 'default' | 'outlined' | 'elevated';
}

export function Card({
  children,
  onPress,
  padded = true,
  variant = 'default',
  className = '',
  ...props
}: CardProps) {
  const { isDark } = useTheme();

  const variantClasses = {
    default: isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-100',
    outlined: isDark
      ? 'bg-transparent border border-gray-600'
      : 'bg-transparent border border-gray-300',
    elevated: isDark
      ? 'bg-gray-800 shadow-lg shadow-black/30'
      : 'bg-white shadow-md shadow-black/5',
  };

  const content = (
    <View
      className={`
        rounded-2xl
        ${variantClasses[variant]}
        ${padded ? 'p-4' : ''}
        ${className}
      `}
      {...props}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}
