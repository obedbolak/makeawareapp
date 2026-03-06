import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  type TouchableOpacityProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  fullWidth = true,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  const { colors, isDark } = useTheme();

  const sizeClasses = {
    sm: 'h-10 px-4',
    md: 'h-12 px-6',
    lg: 'h-14 px-8',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const variantClasses = {
    primary: 'bg-primary',
    secondary: `${isDark ? 'bg-gray-700' : 'bg-gray-200'}`,
    outline: `border-2 border-primary bg-transparent`,
    ghost: 'bg-transparent',
    danger: 'bg-red-500',
  };

  const textColorClasses = {
    primary: 'text-white',
    secondary: `${isDark ? 'text-white' : 'text-gray-900'}`,
    outline: 'text-primary',
    ghost: 'text-primary',
    danger: 'text-white',
  };

  const iconColor = {
    primary: '#FFFFFF',
    secondary: isDark ? '#FFFFFF' : '#111827',
    outline: colors.primary,
    ghost: colors.primary,
    danger: '#FFFFFF',
  };

  const iconSize = {
    sm: 16,
    md: 18,
    lg: 20,
  };

  return (
    <TouchableOpacity
      className={`
        flex-row items-center justify-center rounded-xl
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled || isLoading ? 'opacity-60' : ''}
        ${className}
      `}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      {...props}>
      {isLoading ? (
        <ActivityIndicator size="small" color={iconColor[variant]} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={iconSize[size]}
              color={iconColor[variant]}
              style={{ marginRight: 8 }}
            />
          )}
          <Text className={`font-bold ${textSizeClasses[size]} ${textColorClasses[variant]}`}>
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={iconSize[size]}
              color={iconColor[variant]}
              style={{ marginLeft: 8 }}
            />
          )}
        </>
      )}
    </TouchableOpacity>
  );
}
