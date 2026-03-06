import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { usePatientStore } from '@/stores/patientStore';
import { PatientForm } from '@/components/patients/PatientForm';
import type { PatientCreateInput } from '@/types/patient';

export default function AddPatientScreen() {
  const { colors, isDark } = useTheme();
  const { addPatient, isLoading } = usePatientStore();

  const handleSubmit = async (data: PatientCreateInput) => {
    try {
      const patient = await addPatient(data);
      Alert.alert('Success', `Patient ${patient.fullName} added successfully!`, [
        { text: 'View Patient', onPress: () => router.replace(`/(tabs)/patients/${patient.id}`) },
        { text: 'Add Another', style: 'cancel' },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add patient. Please try again.');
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
            Add New Patient
          </Text>
        </View>
      </View>

      {/* Form */}
      <View className="flex-1 px-5">
        <PatientForm onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Register Patient" />
      </View>
    </View>
  );
}
