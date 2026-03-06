import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Config } from '@/constants/Config';
import type { AppointmentCreateInput } from '@/types/appointment';

interface AppointmentFormProps {
  patientId?: string;
  patientName?: string;
  onSubmit: (data: AppointmentCreateInput) => Promise<void>;
  isLoading?: boolean;
}

export function AppointmentForm({
  patientId = '',
  patientName = '',
  onSubmit,
  isLoading = false,
}: AppointmentFormProps) {
  const { isDark } = useTheme();

  const [type, setType] = useState<AppointmentCreateInput['type']>('drug_pickup');
  const [scheduledDate, setScheduledDate] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async () => {
    if (!patientId) {
      Alert.alert('Error', 'Please select a patient');
      return;
    }
    if (!scheduledDate) {
      Alert.alert('Error', 'Please enter a date');
      return;
    }

    try {
      await onSubmit({
        patientId,
        patientName,
        type,
        scheduledDate,
        notes: notes || undefined,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule appointment');
    }
  };

  return (
    <View className="pb-8">
      {/* Appointment Type */}
      <View className="mb-4">
        <Text
          className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          Appointment Type *
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {Config.APPOINTMENT_TYPES.map((t) => (
            <TouchableOpacity
              key={t.value}
              onPress={() => setType(t.value as AppointmentCreateInput['type'])}
              className={`rounded-xl border px-4 py-3 ${
                type === t.value
                  ? 'bg-primary-light border-primary'
                  : isDark
                    ? 'border-gray-700 bg-gray-800'
                    : 'border-gray-200 bg-white'
              }`}>
              <Text
                className={`text-sm font-semibold ${
                  type === t.value ? 'text-primary' : isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Date */}
      <Input
        label="Scheduled Date *"
        value={scheduledDate}
        onChangeText={setScheduledDate}
        placeholder="YYYY-MM-DD"
        icon="calendar-outline"
        keyboardType="numbers-and-punctuation"
      />

      {/* Notes */}
      <Input
        label="Notes (Optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="Any additional notes..."
        icon="document-text-outline"
        multiline
      />

      {/* Submit */}
      <Button
        title="Schedule Appointment"
        onPress={handleSubmit}
        isLoading={isLoading}
        icon="calendar"
      />
    </View>
  );
}
