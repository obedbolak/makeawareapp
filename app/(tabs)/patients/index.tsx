//app/(tabs)/patients/index.tsx

import { View, Text, FlatList } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { usePatients } from '@/hooks/usePatients';
import { SearchBar } from '@/components/ui/SearchBar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PatientCard } from '@/components/patients/PatientCard';
import { Badge } from '@/components/ui/Badge';
import type { Patient } from '@/types/patient';

const STATUS_FILTERS = [
  { label: 'All', value: null },
  { label: 'Active', value: 'active' },
  { label: 'Defaulter', value: 'defaulter' },
  { label: 'Lost', value: 'lost_to_follow_up' },
  { label: 'Transferred', value: 'transferred' },
];

export default function PatientsScreen() {
  const { colors, isDark } = useTheme();
  const { patients, isLoading, searchQuery, statusFilter, search, filter, refresh } = usePatients();

  const handlePatientPress = (patient: Patient) => {
    router.push(`/(tabs)/patients/${patient.id}`);
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <View className="px-5 pb-4 pt-16">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Patients
          </Text>
          <Button
            title="Add"
            icon="add"
            size="sm"
            fullWidth={false}
            onPress={() => router.push('/(tabs)/patients/add')}
          />
        </View>

        {/* Search */}
        <SearchBar value={searchQuery} onChangeText={search} placeholder="Search patients..." />

        {/* Status Filters */}
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item.label}
          showsHorizontalScrollIndicator={false}
          className="mt-3"
          renderItem={({ item }) => (
            <View className="mr-2">
              <Badge
                label={item.label}
                variant={statusFilter === item.value ? 'info' : 'default'}
                size="md"
              />
            </View>
          )}
        />
      </View>

      {/* Patient List */}
      {isLoading ? (
        <LoadingSpinner message="Loading patients..." />
      ) : patients.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No Patients Found"
          message={
            searchQuery ? 'Try adjusting your search' : 'Add your first patient to get started'
          }
          actionLabel={searchQuery ? undefined : 'Add Patient'}
          onAction={searchQuery ? undefined : () => router.push('/(tabs)/patients/add')}
        />
      ) : (
        <FlatList
          data={patients}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          onRefresh={refresh}
          refreshing={isLoading}
          renderItem={({ item }) => <PatientCard patient={item} onPress={handlePatientPress} />}
        />
      )}
    </View>
  );
}
