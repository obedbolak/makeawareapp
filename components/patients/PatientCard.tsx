import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Avatar } from '@/components/ui/Avatar';
import { ARTStatusBadge } from './ARTStatusBadge';
import { formatPhone, formatDate, calculateAge } from '@/utils/helpers';
import type { Patient } from '@/types/patient';

interface PatientCardProps {
  patient: Patient;
  onPress: (patient: Patient) => void;
}

export function PatientCard({ patient, onPress }: PatientCardProps) {
  const { colors, isDark } = useTheme();

  return (
    <TouchableOpacity
      onPress={() => onPress(patient)}
      activeOpacity={0.7}
      className={`mb-3 rounded-2xl border p-4 ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
      }`}>
      <View className="flex-row items-center">
        {/* Avatar */}
        <Avatar name={patient.fullName} size="lg" />

        {/* Info */}
        <View className="ml-3 flex-1">
          <View className="flex-row items-center justify-between">
            <Text
              className={`flex-1 text-base font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
              numberOfLines={1}>
              {patient.fullName}
            </Text>
            <ARTStatusBadge status={patient.artStatus} />
          </View>

          <Text className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {patient.uniqueCode} · {calculateAge(patient.dateOfBirth)} yrs ·{' '}
            {patient.gender === 'male' ? 'Male' : 'Female'}
          </Text>

          <View className="mt-2 flex-row items-center">
            <Ionicons name="call-outline" size={14} color={colors.textTertiary} />
            <Text className={`ml-1 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
              {formatPhone(patient.phone)}
            </Text>

            {patient.nextAppointmentDate && (
              <>
                <Text className={`mx-2 ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>|</Text>
                <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
                <Text className={`ml-1 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                  {formatDate(patient.nextAppointmentDate)}
                </Text>
              </>
            )}
          </View>
        </View>

        {/* Chevron */}
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textTertiary}
          style={{ marginLeft: 8 }}
        />
      </View>
    </TouchableOpacity>
  );
}
