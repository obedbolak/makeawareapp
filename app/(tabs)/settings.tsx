import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { router } from 'expo-router';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Config } from '@/constants/Config';
import type { ThemeMode } from '@/types/theme';

export default function SettingsScreen() {
  const { colors, isDark, themeMode, setThemeMode } = useTheme();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const themeOptions: { label: string; value: ThemeMode; icon: keyof typeof Ionicons.glyphMap }[] =
    [
      { label: 'Light', value: 'light', icon: 'sunny' },
      { label: 'Dark', value: 'dark', icon: 'moon' },
      { label: 'System', value: 'system', icon: 'phone-portrait' },
    ];

  return (
    <ScrollView
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
      showsVerticalScrollIndicator={false}>
      <View className="px-5 pb-8 pt-16">
        {/* Title */}
        <Text className={`mb-8 text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Settings
        </Text>

        {/* User Card */}
        <Card className="mb-6">
          <View className="flex-row items-center">
            <Avatar name={user?.fullName || 'U'} size="lg" />
            <View className="ml-4 flex-1">
              <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {user?.fullName || 'User'}
              </Text>
              <Text className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {user?.email || 'user@example.com'}
              </Text>
            </View>
          </View>
          <View
            className={`mt-3 self-start rounded-lg px-3 py-1.5 ${
              isDark ? 'bg-gray-700' : 'bg-primary-light'
            }`}>
            <Text className="text-xs font-bold text-primary">
              {user?.role?.replace('_', ' ').toUpperCase() || 'DATA CLERK'}
            </Text>
          </View>
        </Card>

        {/* Appearance */}
        <Text
          className={`mb-3 text-sm font-bold uppercase tracking-wide ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
          Appearance
        </Text>
        <Card padded={false} className="mb-6 overflow-hidden">
          {themeOptions.map((option, index) => (
            <TouchableOpacity
              key={option.value}
              onPress={() => setThemeMode(option.value)}
              className={`flex-row items-center px-5 py-4 ${
                index < themeOptions.length - 1
                  ? isDark
                    ? 'border-b border-gray-700'
                    : 'border-b border-gray-100'
                  : ''
              }`}
              activeOpacity={0.7}>
              <Ionicons
                name={option.icon}
                size={20}
                color={themeMode === option.value ? colors.primary : colors.textTertiary}
              />
              <Text className={`ml-4 flex-1 text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {option.label}
              </Text>
              {themeMode === option.value && (
                <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </Card>

        {/* About */}
        <Text
          className={`mb-3 text-sm font-bold uppercase tracking-wide ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
          About
        </Text>
        <Card className="mb-6">
          <View className="mb-2 flex-row justify-between">
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              App Name
            </Text>
            <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {Config.APP_NAME}
            </Text>
          </View>
          <View className="mb-2 flex-row justify-between">
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Version</Text>
            <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {Config.APP_VERSION}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Build</Text>
            <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {Config.APP_BUILD}
            </Text>
          </View>
        </Card>

        {/* Logout */}
        <Button title="Logout" variant="danger" icon="log-out-outline" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}
