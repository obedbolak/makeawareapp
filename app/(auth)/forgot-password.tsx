import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { isValidEmail } from '@/utils/validators';

export default function ForgotPasswordScreen() {
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    if (!isValidEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call API
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSent(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className={`flex-1 px-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Back */}
      <TouchableOpacity onPress={() => router.back()} className="mb-8 mt-16">
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      {sent ? (
        <View className="flex-1 items-center justify-center">
          <View
            className={`mb-6 h-20 w-20 items-center justify-center rounded-full ${
              isDark ? 'bg-green-900/30' : 'bg-green-100'
            }`}>
            <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          </View>

          <Text
            className={`text-center text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Check Your Email
          </Text>
          <Text
            className={`mt-3 px-8 text-center text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            We've sent a password reset link to {email}
          </Text>

          <View className="mt-8 w-full">
            <Button title="Back to Sign In" onPress={() => router.back()} />
          </View>
        </View>
      ) : (
        <View>
          <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Forgot Password?
          </Text>
          <Text className={`mb-8 mt-2 text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Enter your email and we'll send you a reset link
          </Text>

          <Input
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            icon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View className="mt-4">
            <Button
              title={isLoading ? 'Sending...' : 'Send Reset Link'}
              onPress={handleReset}
              isLoading={isLoading}
            />
          </View>
        </View>
      )}
    </View>
  );
}
