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
import * as SecureStore from 'expo-secure-store';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const ONBOARDING_KEY = 'hasCompletedOnboarding';

// Simple validation
function validateLoginForm(identifier: string, password: string) {
  const errors: Record<string, string> = {};

  if (!identifier.trim()) {
    errors.identifier = 'Email or phone number is required';
  }

  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export default function LoginScreen() {
  const { colors, isDark } = useTheme();
  const { login, isLoading } = useAuthStore();

  const [identifier, setIdentifier] = useState(''); // Can be email OR phone
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async () => {
    const validation = validateLoginForm(identifier, password);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    try {
      const loggedInUser = await login(identifier.trim(), password);

      const onboarded = await SecureStore.getItemAsync(ONBOARDING_KEY);

      if (!onboarded) {
        router.replace('/(auth)/onboarding');
        return;
      }

      if (loggedInUser.role === 'patient') {
        router.replace('/(patient-tabs)/home');
      } else {
        router.replace('/(tabs)/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', error.message || 'Invalid credentials. Please try again.');
    }
  };

  // Determine icon based on input
  const getInputIcon = () => {
    if (!identifier) return 'person-outline';
    if (identifier.includes('@')) return 'mail-outline';
    return 'call-outline';
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View className="flex-1 justify-center px-6">
          {/* Logo */}
          <View className="mb-10 items-center">
            <View
              className={`mb-4 h-20 w-20 items-center justify-center rounded-full ${
                isDark ? 'bg-gray-800' : 'bg-primary-light'
              }`}>
              <Ionicons name="heart" size={40} color={colors.primary} />
            </View>
            <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Welcome Back
            </Text>
            <Text className={`mt-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              HIV Management System
            </Text>
          </View>

          {/* Form */}
          <Input
            label="Email or Phone Number"
            value={identifier}
            onChangeText={setIdentifier}
            placeholder="Enter email or phone number"
            icon={getInputIcon()}
            error={errors.identifier}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="username"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            icon="lock-closed-outline"
            error={errors.password}
            isPassword
            autoComplete="password"
          />

          {/* Forgot Password */}
          <TouchableOpacity
            onPress={() => router.push('/(auth)/forgot-password')}
            className="mb-6 self-end">
            <Text className="text-sm font-semibold text-primary">Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <Button
            title={isLoading ? 'Signing in...' : 'Sign In'}
            onPress={handleLogin}
            isLoading={isLoading}
          />

          {/* Register Link */}
          <View className="mt-6 flex-row justify-center">
            <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text className="text-sm font-bold text-primary">Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
