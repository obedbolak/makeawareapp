import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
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
  isEditing?: boolean;
}

export function PatientForm({
  initialData,
  onSubmit,
  isLoading = false,
  submitLabel = 'Save Patient',
  isEditing = false,
}: PatientFormProps) {
  const { colors, isDark } = useTheme();

  // Patient info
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

  // Login credentials (optional)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showCredentials, setShowCredentials] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    const validation = validatePatientForm({
      fullName,
      dateOfBirth,
      phone,
      artStartDate,
      currentRegimen,
      email: email || undefined,
      password: password || undefined,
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
        gender,
        phone,
        alternatePhone: alternatePhone || undefined,
        address: address || undefined,
        artStartDate,
        currentRegimen,
        ...(email && { email }),
        ...(password && { password }),
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to save patient. Please try again.');
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="pb-8">
        {/* ============ PATIENT INFORMATION ============ */}
        <Text className={`mb-4 text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Patient Information
        </Text>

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

        {/* ============ ART INFORMATION ============ */}
        <Text className={`mb-4 mt-6 text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          ART Information
        </Text>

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

        {/* ============ LOGIN CREDENTIALS (Only for new patients) ============ */}
        {!isEditing && (
          <View className="mb-6">
            {/* Collapsible Header */}
            <TouchableOpacity
              onPress={() => setShowCredentials(!showCredentials)}
              className={`flex-row items-center justify-between rounded-xl border p-4 ${
                isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'
              }`}>
              <View className="flex-row items-center">
                <Ionicons name="key-outline" size={20} color={colors.primary} />
                <Text
                  className={`ml-3 text-base font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>
                  Login Credentials
                </Text>
                <View
                  className={`ml-2 rounded-full px-2 py-0.5 ${
                    isDark ? 'bg-gray-700' : 'bg-gray-100'
                  }`}>
                  <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Optional
                  </Text>
                </View>
              </View>
              <Ionicons
                name={showCredentials ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {/* Credentials Fields */}
            {showCredentials && (
              <View
                className={`mt-3 rounded-xl border p-4 ${
                  isDark ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'
                }`}>
                {/* Info Text */}
                <View
                  className={`mb-4 flex-row items-start rounded-lg p-3 ${
                    isDark ? 'bg-blue-900/30' : 'bg-blue-50'
                  }`}>
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color={colors.primary}
                    style={{ marginTop: 2 }}
                  />
                  <Text
                    className={`ml-2 flex-1 text-sm leading-5 ${
                      isDark ? 'text-blue-300' : 'text-blue-700'
                    }`}>
                    Set up login credentials so the patient can access their health information via
                    the app. If left empty, credentials will be auto-generated.
                  </Text>
                </View>

                {/* Email */}
                <Input
                  label="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="patient@example.com"
                  icon="mail-outline"
                  error={errors.email}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />

                {/* Password */}
                <Input
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min 6 characters"
                  icon="lock-closed-outline"
                  error={errors.password}
                  isPassword
                />

                {/* Auto-generate hint */}
                <View
                  className={`flex-row items-start rounded-lg p-3 ${
                    isDark ? 'bg-amber-900/20' : 'bg-amber-50'
                  }`}>
                  <Ionicons
                    name="bulb-outline"
                    size={18}
                    color={isDark ? '#fbbf24' : '#d97706'}
                    style={{ marginTop: 2 }}
                  />
                  <Text
                    className={`ml-2 flex-1 text-xs leading-4 ${
                      isDark ? 'text-amber-300' : 'text-amber-700'
                    }`}>
                    <Text className="font-semibold">Tip: </Text>
                    If no email is provided, patient can login with their phone number. If no
                    password is set, one will be auto-generated (last 4 digits of phone + birth
                    year, e.g., "56781990").
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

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
