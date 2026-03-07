import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Config } from '@/constants/Config';
import { validatePatientForm } from '@/utils/validators';
import type { PatientCreateInput } from '@/types/patient';

interface PatientFormProps {
  initialData?: Partial<PatientCreateInput>;
  onSubmit: (data: PatientCreateInput) => Promise<void>;
  isLoading?: boolean;
  submitLabel?: string;
}

export function PatientForm({
  initialData,
  onSubmit,
  isLoading = false,
  submitLabel = 'Save Patient',
}: PatientFormProps) {
  const { colors, isDark } = useTheme();

  const [fullName, setFullName] = useState(initialData?.fullName || '');
  const [dateOfBirth, setDateOfBirth] = useState(initialData?.dateOfBirth || '');
  const [gender, setGender] = useState<'MALE' | 'FEMALE'>(
    (initialData?.gender?.toUpperCase() as 'MALE' | 'FEMALE') || 'MALE'
  );
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [alternatePhone, setAlternatePhone] = useState(initialData?.alternatePhone || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [artStartDate, setArtStartDate] = useState(initialData?.artStartDate || '');
  const [currentRegimen, setCurrentRegimen] = useState(initialData?.currentRegimen || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const validation = validatePatientForm({
      fullName,
      dateOfBirth,
      phone,
      artStartDate,
      currentRegimen,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    try {
      await onSubmit({
        fullName,
        dateOfBirth,
        gender, // Already uppercase
        phone,
        alternatePhone: alternatePhone || undefined,
        address: address || undefined,
        artStartDate,
        currentRegimen,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to save patient. Please try again.');
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="pb-8">
        {/* Full Name */}
        <Input
          label="Full Name *"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Enter patient's full name"
          icon="person-outline"
          error={errors.fullName}
          autoCapitalize="words"
        />

        {/* Date of Birth */}
        <Input
          label="Date of Birth *"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          placeholder="YYYY-MM-DD"
          icon="calendar-outline"
          error={errors.dateOfBirth}
          keyboardType="numbers-and-punctuation"
        />

        {/* Gender */}
        <View className="mb-4">
          <Text
            className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Gender *
          </Text>
          <View className="flex-row gap-3">
            {[
              { label: 'Male', value: 'MALE' as const },
              { label: 'Female', value: 'FEMALE' as const },
            ].map((g) => (
              <TouchableOpacity
                key={g.value}
                onPress={() => setGender(g.value)}
                className={`h-14 flex-1 items-center justify-center rounded-xl border ${
                  gender === g.value
                    ? 'border-primary bg-primary-light'
                    : isDark
                      ? 'border-gray-700 bg-gray-800'
                      : 'border-gray-200 bg-white'
                }`}>
                <Text
                  className={`font-semibold ${
                    gender === g.value ? 'text-primary' : isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Phone */}
        <Input
          label="Phone Number *"
          value={phone}
          onChangeText={setPhone}
          placeholder="024 XXX XXXX"
          icon="call-outline"
          error={errors.phone}
          keyboardType="phone-pad"
        />

        {/* Alternate Phone */}
        <Input
          label="Alternate Phone"
          value={alternatePhone}
          onChangeText={setAlternatePhone}
          placeholder="Optional"
          icon="call-outline"
          keyboardType="phone-pad"
        />

        {/* Address */}
        <Input
          label="Address"
          value={address}
          onChangeText={setAddress}
          placeholder="Patient's address"
          icon="location-outline"
        />

        {/* ART Start Date */}
        <Input
          label="ART Start Date *"
          value={artStartDate}
          onChangeText={setArtStartDate}
          placeholder="YYYY-MM-DD"
          icon="medkit-outline"
          error={errors.artStartDate}
          keyboardType="numbers-and-punctuation"
        />

        {/* Regimen */}
        <View className="mb-6">
          <Text
            className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Current Regimen *
          </Text>
          {errors.currentRegimen && (
            <Text className="mb-2 text-xs text-red-500">{errors.currentRegimen}</Text>
          )}
          <View className="flex-row flex-wrap gap-2">
            {Config.ART_REGIMENS.map((regimen) => (
              <TouchableOpacity
                key={regimen}
                onPress={() => setCurrentRegimen(regimen)}
                className={`rounded-xl border px-4 py-3 ${
                  currentRegimen === regimen
                    ? 'border-primary bg-primary-light'
                    : isDark
                      ? 'border-gray-700 bg-gray-800'
                      : 'border-gray-200 bg-white'
                }`}>
                <Text
                  className={`text-sm font-semibold ${
                    currentRegimen === regimen
                      ? 'text-primary'
                      : isDark
                        ? 'text-gray-400'
                        : 'text-gray-500'
                  }`}>
                  {regimen}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit */}
        <Button
          title={submitLabel}
          onPress={handleSubmit}
          isLoading={isLoading}
          icon="checkmark-circle"
        />
      </View>
    </ScrollView>
  );
}
