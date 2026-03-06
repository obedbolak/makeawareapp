import { View, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

export default function ModalScreen() {
  const { isDark } = useTheme();

  return (
    <View className={`flex-1 items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
      <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Modal</Text>
      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </View>
  );
}
