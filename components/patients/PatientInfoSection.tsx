import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface PatientInfoSectionProps {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
}

export function PatientInfoSection({ title, icon, children }: PatientInfoSectionProps) {
  const { colors, isDark } = useTheme();

  return (
    <View className="mb-6">
      <View className="mb-3 flex-row items-center">
        {icon && (
          <Ionicons name={icon} size={18} color={colors.primary} style={{ marginRight: 8 }} />
        )}
        <Text
          className={`text-sm font-bold uppercase tracking-wide ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
          {title}
        </Text>
      </View>

      <View
        className={`rounded-2xl border p-4 ${
          isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
        }`}>
        {children}
      </View>
    </View>
  );
}
