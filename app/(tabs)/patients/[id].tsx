import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { usePatientStore } from '@/stores/patientStore';
import { appointmentDB } from '@/db/appointmentDB';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ARTStatusBadge } from '@/components/patients/ARTStatusBadge';
import { PatientInfoSection } from '@/components/patients/PatientInfoSection';
import { AppointmentCard } from '@/components/appointments/AppointmentCard';
import { formatDate, formatPhone, calculateAge, getArtStatusLabel } from '@/utils/helpers';
import type { Appointment } from '@/types/appointment';

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { selectedPatient, selectPatient, deletePatient, clearSelection } = usePatientStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    return () => clearSelection();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    await selectPatient(id);
    const appts = await appointmentDB.getAll({ patientId: id });
    setAppointments(appts);
    setLoading(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Patient',
      'Are you sure? This will also delete all related appointments and reminders.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!id) return;
            await deletePatient(id);
            router.back();
          },
        },
      ]
    );
  };

  if (loading || !selectedPatient) {
    return <LoadingSpinner fullScreen message="Loading patient..." />;
  }

  const patient = selectedPatient;

  return (
    <ScrollView
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
      showsVerticalScrollIndicator={false}>
      <View className="px-5 pb-8 pt-16">
        {/* Back Button */}
        <TouchableOpacity onPress={() => router.back()} className="mb-6">
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        {/* Patient Header */}
        <View className="mb-6 items-center">
          <Avatar name={patient.fullName} size="xl" />
          <Text className={`mt-3 text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {patient.fullName}
          </Text>
          <Text className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {patient.uniqueCode}
          </Text>
          <View className="mt-2">
            <ARTStatusBadge status={patient.artStatus} />
          </View>
        </View>

        {/* Personal Info */}
        <PatientInfoSection title="Personal Information" icon="person">
          <InfoRow
            label="Age"
            value={`${calculateAge(patient.dateOfBirth)} years`}
            isDark={isDark}
          />
          <InfoRow label="Date of Birth" value={formatDate(patient.dateOfBirth)} isDark={isDark} />
          <InfoRow
            label="Gender"
            value={patient.gender === 'male' ? 'Male' : 'Female'}
            isDark={isDark}
          />
          <InfoRow label="Phone" value={formatPhone(patient.phone)} isDark={isDark} />
          {patient.alternatePhone && (
            <InfoRow
              label="Alt. Phone"
              value={formatPhone(patient.alternatePhone)}
              isDark={isDark}
            />
          )}
          {patient.address && (
            <InfoRow label="Address" value={patient.address} isDark={isDark} last />
          )}
        </PatientInfoSection>

        {/* ART Info */}
        <PatientInfoSection title="ART Information" icon="medkit">
          <InfoRow label="Status" value={getArtStatusLabel(patient.artStatus)} isDark={isDark} />
          <InfoRow label="Regimen" value={patient.currentRegimen} isDark={isDark} />
          <InfoRow
            label="ART Start Date"
            value={formatDate(patient.artStartDate)}
            isDark={isDark}
          />
          {patient.nextAppointmentDate && (
            <InfoRow
              label="Next Appointment"
              value={formatDate(patient.nextAppointmentDate)}
              isDark={isDark}
            />
          )}
          {patient.lastViralLoad && (
            <InfoRow
              label="Last Viral Load"
              value={`${patient.lastViralLoad.result} copies/ml (${patient.lastViralLoad.status})`}
              isDark={isDark}
              last
            />
          )}
        </PatientInfoSection>

        {/* Appointments */}
        <View className="mb-6">
          <View className="mb-3 flex-row items-center justify-between">
            <Text
              className={`text-sm font-bold uppercase tracking-wide ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
              Appointments ({appointments.length})
            </Text>
          </View>
          {appointments.length > 0 ? (
            appointments
              .slice(0, 3)
              .map((appt) => <AppointmentCard key={appt.id} appointment={appt} />)
          ) : (
            <Card>
              <Text className={`text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                No appointments yet
              </Text>
            </Card>
          )}
        </View>

        {/* Actions */}
        <View className="gap-3">
          <Button
            title="Schedule Appointment"
            icon="calendar"
            variant="outline"
            onPress={() => router.push('/(tabs)/appointments/add')}
          />
          <Button title="Delete Patient" icon="trash" variant="danger" onPress={handleDelete} />
        </View>
      </View>
    </ScrollView>
  );
}

// Helper component for info rows
function InfoRow({
  label,
  value,
  isDark,
  last = false,
}: {
  label: string;
  value: string;
  isDark: boolean;
  last?: boolean;
}) {
  return (
    <View
      className={`flex-row justify-between py-3 ${
        !last ? (isDark ? 'border-b border-gray-700' : 'border-b border-gray-100') : ''
      }`}>
      <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</Text>
      <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
        {value}
      </Text>
    </View>
  );
}
