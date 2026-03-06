import { View, Text, TouchableOpacity, Alert, FlatList } from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useAppointments } from '@/hooks/useAppointments';
import { patientDB } from '@/db/patientDB';
import { SearchBar } from '@/components/ui/SearchBar';
import { AppointmentForm } from '@/components/appointments/AppointmentForm';
import type { Patient } from '@/types/patient';
import type { AppointmentCreateInput } from '@/types/appointment';

export default function AddAppointmentScreen() {
  const { colors, isDark } = useTheme();
  const { add } = useAppointments();

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadPatients();
  }, [searchQuery]);

  const loadPatients = async () => {
    const results = await patientDB.getAll({
      search: searchQuery || undefined,
      limit: 10,
    });
    setPatients(results);
  };

  const handleSubmit = async (data: AppointmentCreateInput) => {
    setIsLoading(true);
    try {
      await add(data);
      Alert.alert('Success', 'Appointment scheduled!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to schedule appointment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <View className="px-5 pb-4 pt-16">
        <View className="mb-6 flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Schedule Appointment
          </Text>
        </View>
      </View>

      <View className="flex-1 px-5">
        {!selectedPatient ? (
          /* Patient Selection */
          <View className="flex-1">
            <Text
              className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Select Patient *
            </Text>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search patients..."
            />
            <FlatList
              data={patients}
              keyExtractor={(item) => item.id}
              className="mt-3"
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSelectedPatient(item)}
                  className={`mb-2 flex-row items-center rounded-xl border p-4 ${
                    isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
                  }`}>
                  <Ionicons name="person" size={20} color={colors.primary} />
                  <View className="ml-3 flex-1">
                    <Text
                      className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {item.fullName}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      {item.uniqueCode}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </TouchableOpacity>
              )}
            />
          </View>
        ) : (
          /* Appointment Form */
          <View className="flex-1">
            {/* Selected Patient */}
            <TouchableOpacity
              onPress={() => setSelectedPatient(null)}
              className={`mb-4 flex-row items-center rounded-xl border p-4 ${
                isDark ? 'border-primary bg-gray-800' : 'bg-primary-light border-primary'
              }`}>
              <Ionicons name="person" size={20} color={colors.primary} />
              <View className="ml-3 flex-1">
                <Text
                  className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {selectedPatient.fullName}
                </Text>
                <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {selectedPatient.uniqueCode} · Tap to change
                </Text>
              </View>
              <Ionicons name="swap-horizontal" size={20} color={colors.primary} />
            </TouchableOpacity>

            <AppointmentForm
              patientId={selectedPatient.id}
              patientName={selectedPatient.fullName}
              onSubmit={handleSubmit}
              isLoading={isLoading}
            />
          </View>
        )}
      </View>
    </View>
  );
}
