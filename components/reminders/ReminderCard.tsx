import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Badge } from '@/components/ui/Badge';
import { formatDateTime, getReminderStatusLabel, truncate } from '@/utils/helpers';
import type { Reminder } from '@/types/reminder';

interface ReminderCardProps {
  reminder: Reminder;
  onPress?: (reminder: Reminder) => void;
  onRetry?: (id: string) => void;
}

export function ReminderCard({ reminder, onPress, onRetry }: ReminderCardProps) {
  const { colors, isDark } = useTheme();

  const statusVariant: Record<string, 'success' | 'warning' | 'error' | 'info'> = {
    pending: 'warning',
    sent: 'info',
    delivered: 'success',
    failed: 'error',
  };

  const statusIcon: Record<string, keyof typeof Ionicons.glyphMap> = {
    pending: 'time-outline',
    sent: 'paper-plane-outline',
    delivered: 'checkmark-done-outline',
    failed: 'alert-circle-outline',
  };

  return (
    <TouchableOpacity
      onPress={() => onPress?.(reminder)}
      activeOpacity={onPress ? 0.7 : 1}
      className={`mb-3 rounded-2xl border p-4 ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
      }`}>
      <View className="flex-row items-start">
        {/* Status Icon */}
        <View
          className={`h-10 w-10 items-center justify-center rounded-full ${
            isDark ? 'bg-gray-700' : 'bg-gray-100'
          }`}>
          <Ionicons
            name={statusIcon[reminder.status]}
            size={20}
            color={
              colors[statusVariant[reminder.status] as keyof typeof colors] || colors.textTertiary
            }
          />
        </View>

        {/* Info */}
        <View className="ml-3 flex-1">
          <View className="flex-row items-center justify-between">
            <Text className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {reminder.phone}
            </Text>
            <Badge
              label={getReminderStatusLabel(reminder.status)}
              variant={statusVariant[reminder.status]}
            />
          </View>

          <Text
            className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}
            numberOfLines={2}>
            {truncate(reminder.message, 80)}
          </Text>

          <Text className={`mt-2 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            {formatDateTime(reminder.scheduledAt)}
          </Text>
        </View>
      </View>

      {/* Retry button for failed */}
      {reminder.status === 'failed' && onRetry && (
        <TouchableOpacity
          onPress={() => onRetry(reminder.id)}
          className="mt-3 flex-row items-center justify-center border-t border-gray-100 pt-3 dark:border-gray-700">
          <Ionicons name="refresh" size={16} color={colors.primary} />
          <Text className="text-primary ml-1 text-sm font-semibold">Retry</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
