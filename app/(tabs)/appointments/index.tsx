import { View, Text, FlatList } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAppointments } from '@/hooks/useAppointments';
import { CalendarView } from '@/components/appointments/CalendarView';
import { AppointmentCard } from '@/components/appointments/AppointmentCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';

export default function AppointmentsScreen() {
  const { colors, isDark } = useTheme();
  const { appointments, isLoading, updateStatus, refresh } = useAppointments();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleStatusChange = async (
    id: string,
    status: 'scheduled' | 'completed' | 'missed' | 'cancelled'
  ) => {
    try {
      await updateStatus(id, status);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <View className="px-5 pb-4 pt-16">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Appointments
          </Text>
          <Button
            title="New"
            icon="add"
            size="sm"
            fullWidth={false}
            onPress={() => router.push('/(tabs)/appointments/add')}
          />
        </View>

        {/* Calendar Strip */}
        <CalendarView selectedDate={selectedDate} onSelectDate={setSelectedDate} />
      </View>

      {/* Appointment List */}
      {isLoading ? (
        <LoadingSpinner message="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No Appointments"
          message="Schedule your first appointment"
          actionLabel="Schedule Now"
          onAction={() => router.push('/(tabs)/appointments/add')}
        />
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          onRefresh={refresh}
          refreshing={isLoading}
          renderItem={({ item }) => (
            <AppointmentCard appointment={item} onStatusChange={handleStatusChange} />
          )}
        />
      )}
    </View>
  );
}
