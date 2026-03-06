import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Badge } from '@/components/ui/Badge';
import {
  getAppointmentDateLabel,
  getAppointmentTypeLabel,
  getAppointmentTypeIcon,
} from '@/utils/helpers';
import type { Appointment } from '@/types/appointment';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress?: (appointment: Appointment) => void;
  onStatusChange?: (id: string, status: Appointment['status']) => void;
}

export function AppointmentCard({ appointment, onPress, onStatusChange }: AppointmentCardProps) {
  const { colors, isDark } = useTheme();

  const statusVariant: Record<string, 'success' | 'warning' | 'error' | 'info' | 'default'> = {
    scheduled: 'info',
    completed: 'success',
    missed: 'error',
    cancelled: 'default',
  };

  return (
    <TouchableOpacity
      onPress={() => onPress?.(appointment)}
      activeOpacity={onPress ? 0.7 : 1}
      className={`mb-3 rounded-2xl border p-4 ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
      }`}>
      <View className="flex-row items-start">
        {/* Icon */}
        <View
          className={`h-10 w-10 items-center justify-center rounded-full ${
            isDark ? 'bg-gray-700' : 'bg-primary-light'
          }`}>
          <Ionicons
            name={getAppointmentTypeIcon(appointment.type) as any}
            size={20}
            color={colors.primary}
          />
        </View>

        {/* Info */}
        <View className="ml-3 flex-1">
          <View className="flex-row items-center justify-between">
            <Text
              className={`flex-1 text-base font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
              numberOfLines={1}>
              {appointment.patientName}
            </Text>
            <Badge label={appointment.status} variant={statusVariant[appointment.status]} />
          </View>

          <Text className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {getAppointmentTypeLabel(appointment.type)}
          </Text>

          <View className="mt-2 flex-row items-center">
            <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
            <Text className={`ml-1 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              {getAppointmentDateLabel(appointment.scheduledDate)}
            </Text>

            {appointment.reminderSent && (
              <View className="ml-3 flex-row items-center">
                <Ionicons name="chatbubble-outline" size={14} color={colors.success} />
                <Text className="ml-1 text-xs text-green-500">SMS Sent</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      {appointment.status === 'scheduled' && onStatusChange && (
        <View className="mt-3 flex-row gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
          <TouchableOpacity
            onPress={() => onStatusChange(appointment.id, 'completed')}
            className="flex-1 flex-row items-center justify-center rounded-lg bg-green-100 py-2 dark:bg-green-900/30">
            <Ionicons name="checkmark" size={16} color={colors.success} />
            <Text className="ml-1 text-xs font-semibold text-green-600 dark:text-green-400">
              Complete
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onStatusChange(appointment.id, 'missed')}
            className="flex-1 flex-row items-center justify-center rounded-lg bg-red-100 py-2 dark:bg-red-900/30">
            <Ionicons name="close" size={16} color={colors.error} />
            <Text className="ml-1 text-xs font-semibold text-red-600 dark:text-red-400">
              Missed
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}
