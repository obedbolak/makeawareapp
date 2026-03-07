// app/(tabs)/patients/add.tsx
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { usePatients } from '@/hooks/usePatients';
import { PatientForm } from '@/components/patients/PatientForm';
import type { PatientCreateInput } from '@/types/patient';

export default function AddPatientScreen() {
  const { colors, isDark } = useTheme();
  const { add, isLoading } = usePatients();

  const handleSubmit = async (data: PatientCreateInput) => {
    try {
      const patient = await add(data);

      // Show credentials to admin
      const credentials = (patient as any).credentials;

      if (credentials) {
        Alert.alert(
          '✅ Patient Created',
          `${patient.fullName} has been registered.\n\n` +
            `📱 Login Credentials:\n` +
            `Email: ${credentials.email}\n` +
            `Password: ${credentials.defaultPassword}\n\n` +
            `Please share these with the patient.`,
          [
            {
              text: 'Copy & View Patient',
              onPress: () => router.replace(`/(tabs)/patients/${patient.id}`),
            },
            {
              text: 'Add Another',
              style: 'cancel',
            },
          ]
        );
      } else {
        Alert.alert('Success', `Patient ${patient.fullName} added successfully!`, [
          { text: 'View Patient', onPress: () => router.replace(`/(tabs)/patients/${patient.id}`) },
          { text: 'Add Another', style: 'cancel' },
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add patient. Please try again.');
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <View className="px-5 pb-4 pt-16">
        <View className="mb-6 flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="-ml-2 mr-4 p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Add New Patient
          </Text>
        </View>
      </View>

      <View className="flex-1 px-5">
        <PatientForm onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Register Patient" />
      </View>
    </View>
  );
}
