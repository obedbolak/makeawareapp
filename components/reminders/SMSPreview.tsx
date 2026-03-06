import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface SMSPreviewProps {
  phone: string;
  message: string;
}

export function SMSPreview({ phone, message }: SMSPreviewProps) {
  const { colors, isDark } = useTheme();

  const charCount = message.length;
  const smsCount = Math.ceil(charCount / 160);

  return (
    <View
      className={`rounded-2xl border p-4 ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-gray-50'
      }`}>
      {/* Header */}
      <View className="mb-3 flex-row items-center">
        <Ionicons name="chatbubble" size={16} color={colors.primary} />
        <Text className={`ml-2 text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          SMS Preview
        </Text>
      </View>

      {/* To */}
      <View className="mb-2 flex-row items-center">
        <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>To:</Text>
        <Text
          className={`ml-2 text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          {phone || 'No recipient'}
        </Text>
      </View>

      {/* Message */}
      <View className={`rounded-xl p-3 ${isDark ? 'bg-gray-700' : 'bg-white'}`}>
        <Text className={`text-sm leading-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          {message || 'No message content'}
        </Text>
      </View>

      {/* Character count */}
      <View className="mt-2 flex-row justify-between">
        <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          {charCount} characters
        </Text>
        <Text className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          {smsCount} SMS{smsCount > 1 ? 'es' : ''}
        </Text>
      </View>
    </View>
  );
}
