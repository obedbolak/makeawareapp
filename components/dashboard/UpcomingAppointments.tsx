import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import {
  getAppointmentDateLabel,
  getAppointmentTypeLabel,
  getAppointmentTypeIcon,
} from '@/utils/helpers';
import type { Appointment } from '@/types/appointment';

interface UpcomingAppointmentsProps {
  appointments: Appointment[];
  onViewAll?: () => void;
  onPress?: (appointment: Appointment) => void;
}

export function UpcomingAppointments({
  appointments,
  onViewAll,
  onPress,
}: UpcomingAppointmentsProps) {
  const { colors, isDark } = useTheme();

  return (
    <View>
      {/* Header */}
      <View className="mb-3 flex-row items-center justify-between">
        <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Upcoming Appointments
        </Text>
        {onViewAll && (
          <TouchableOpacity onPress={onViewAll}>
            <Text className="text-primary text-sm font-semibold">View All</Text>
          </TouchableOpacity>
        )}
      </View>

      {appointments.length === 0 ? (
        <View
          className={`items-center rounded-2xl border p-6 ${
            isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
          }`}>
          <Ionicons name="calendar-outline" size={32} color={colors.textTertiary} />
          <Text className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            No upcoming appointments
          </Text>
        </View>
      ) : (
        appointments.slice(0, 5).map((appt) => (
          <TouchableOpacity
            key={appt.id}
            onPress={() => onPress?.(appt)}
            activeOpacity={0.7}
            className={`mb-2 flex-row items-center rounded-xl border p-3 ${
              isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
            }`}>
            <View
              className={`h-10 w-10 items-center justify-center rounded-full ${
                isDark ? 'bg-gray-700' : 'bg-primary-light'
              }`}>
              <Ionicons
                name={getAppointmentTypeIcon(appt.type) as any}
                size={18}
                color={colors.primary}
              />
            </View>
            <View className="ml-3 flex-1">
              <Text
                className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}
                numberOfLines={1}>
                {appt.patientName}
              </Text>
              <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                {getAppointmentTypeLabel(appt.type)}
              </Text>
            </View>
            <Text className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {getAppointmentDateLabel(appt.scheduledDate)}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </View>
  );
}
