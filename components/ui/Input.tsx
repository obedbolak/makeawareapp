import { View, Text, TextInput, TouchableOpacity, type TextInputProps } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  isPassword?: boolean;
}

export function Input({
  label,
  error,
  icon,
  rightIcon,
  onRightIconPress,
  isPassword = false,
  className = '',
  ...props
}: InputProps) {
  const { colors, isDark } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View className={`mb-4 ${className}`}>
      {label && (
        <Text
          className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          {label}
        </Text>
      )}

      <View
        className={`h-14 flex-row items-center rounded-xl border px-4 ${
          error
            ? 'border-red-500'
            : isFocused
              ? 'border-primary'
              : isDark
                ? 'border-gray-700 bg-gray-800'
                : 'border-gray-200 bg-white'
        } ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? colors.primary : colors.textTertiary}
          />
        )}

        <TextInput
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={isPassword && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`flex-1 text-base ${icon ? 'ml-3' : ''} ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}
          {...props}
        />

        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        )}

        {rightIcon && !isPassword && (
          <TouchableOpacity onPress={onRightIconPress}>
            <Ionicons name={rightIcon} size={22} color={colors.textTertiary} />
          </TouchableOpacity>
        )}
      </View>

      {error && <Text className="ml-1 mt-1.5 text-xs text-red-500">{error}</Text>}
    </View>
  );
}
