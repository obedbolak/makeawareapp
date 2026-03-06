import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { validateRegisterForm } from '@/utils/validators';
import type { RegisterRole } from '@/types/auth';

// Display labels with lowercase values for UI, but we'll map to uppercase for API
const ROLES: { label: string; value: RegisterRole; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Patient', value: 'PATIENT', icon: 'person' },
  { label: 'Data Clerk', value: 'DATA_CLERK', icon: 'document-text' },
  { label: 'Clinician', value: 'CLINICIAN', icon: 'medkit' },
  { label: 'Admin', value: 'ADMIN', icon: 'shield-checkmark' },
];

export default function RegisterScreen() {
  const { colors, isDark } = useTheme();
  const { register, isLoading } = useAuthStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<RegisterRole>('PATIENT');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleRegister = async () => {
    const validation = validateRegisterForm(fullName, email, password, confirmPassword);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Validate phone for patients
    if (role === 'PATIENT' && !phone.trim()) {
      setErrors((prev) => ({ ...prev, phone: 'Phone number is required for patients' }));
      return;
    }

    setErrors({});

    try {
      await register({
        fullName,
        email,
        password,
        role, // Already uppercase
        phone: phone || undefined,
      });
      Alert.alert('Success', 'Account created! Please sign in.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 pb-8 pt-16">
          {/* Header */}
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>

          <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Create Account
          </Text>
          <Text className={`mb-8 mt-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Join the HIV Management System
          </Text>

          {/* Role Selection */}
          <View className="mb-4">
            <Text
              className={`mb-2 text-sm font-semibold ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
              I am a
            </Text>
            <View className="flex-row gap-2">
              {ROLES.map((r) => (
                <TouchableOpacity
                  key={r.value}
                  onPress={() => setRole(r.value)}
                  className={`flex-1 items-center rounded-xl border py-3 ${
                    role === r.value
                      ? 'border-primary bg-primary-light'
                      : isDark
                        ? 'border-gray-700 bg-gray-800'
                        : 'border-gray-200 bg-white'
                  }`}>
                  <Ionicons
                    name={r.icon}
                    size={20}
                    color={role === r.value ? colors.primary : colors.textTertiary}
                  />
                  <Text
                    className={`mt-1 text-xs font-semibold ${
                      role === r.value ? 'text-primary' : isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Form Fields */}
          <Input
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            icon="person-outline"
            error={errors.fullName}
            autoCapitalize="words"
            autoComplete="name"
          />

          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            icon="mail-outline"
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          {/* Patient-only: Phone */}
          {role === 'PATIENT' && (
            <Input
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              icon="call-outline"
              error={errors.phone}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
          )}

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 6 characters"
            icon="lock-closed-outline"
            error={errors.password}
            isPassword
          />

          <Input
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter your password"
            icon="lock-closed-outline"
            error={errors.confirmPassword}
            isPassword
          />

          <View className="mt-4">
            <Button
              title={isLoading ? 'Creating Account...' : 'Create Account'}
              onPress={handleRegister}
              isLoading={isLoading}
            />
          </View>

          {/* Login Link */}
          <View className="mt-6 flex-row justify-center">
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-sm font-bold text-primary">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
