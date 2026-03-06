import { View, Text, TouchableOpacity, Alert, FlatList, ScrollView } from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { patientDB } from '@/db/patientDB';
import { reminderDB } from '@/db/reminderDB';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { SMSPreview } from '@/components/reminders/SMSPreview';
import { SMS_TEMPLATES } from '@/utils/constants';
import type { Patient } from '@/types/patient';

const MESSAGE_TEMPLATES = [
  { label: 'Appointment Reminder', key: 'appointment' },
  { label: 'Drug Pickup', key: 'drug_pickup' },
  { label: 'Missed Appointment', key: 'missed' },
  { label: 'Adherence Reminder', key: 'adherence' },
  { label: 'Custom Message', key: 'custom' },
];

export default function ComposeScreen() {
  const { colors, isDark } = useTheme();

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('custom');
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

  const handleTemplateSelect = (key: string) => {
    setSelectedTemplate(key);
    if (!selectedPatient) return;

    const name = selectedPatient.fullName;
    const templates: Record<string, string> = {
      appointment: SMS_TEMPLATES.APPOINTMENT_REMINDER(name, 'your next visit', 'clinic'),
      drug_pickup: SMS_TEMPLATES.DRUG_PICKUP(name, 'your scheduled date'),
      missed: SMS_TEMPLATES.MISSED_APPOINTMENT(name),
      adherence: SMS_TEMPLATES.ADHERENCE_REMINDER(name),
      custom: '',
    };

    setMessage(templates[key] || '');
  };

  const handleSend = async () => {
    if (!selectedPatient) {
      Alert.alert('Error', 'Please select a patient');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    setIsLoading(true);
    try {
      await reminderDB.create({
        patientId: selectedPatient.id,
        phone: selectedPatient.phone,
        message,
        type: selectedTemplate === 'custom' ? 'custom' : 'appointment',
        scheduledAt: new Date().toISOString(),
      });

      Alert.alert('Success', 'SMS queued for sending!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to queue SMS');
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
            Compose SMS
          </Text>
        </View>
      </View>

      {!selectedPatient ? (
        /* Patient Selection */
        <View className="flex-1 px-5">
          <Text
            className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Select Recipient *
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
                    {item.phone}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
              </TouchableOpacity>
            )}
          />
        </View>
      ) : (
        /* Compose Form */
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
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
                {selectedPatient.phone} · Tap to change
              </Text>
            </View>
            <Ionicons name="swap-horizontal" size={20} color={colors.primary} />
          </TouchableOpacity>

          {/* Templates */}
          <Text
            className={`mb-2 text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Message Template
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {MESSAGE_TEMPLATES.map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => handleTemplateSelect(t.key)}
                className={`mr-2 rounded-full px-4 py-2 ${
                  selectedTemplate === t.key ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-200'
                }`}>
                <Text
                  className={`text-sm font-semibold ${
                    selectedTemplate === t.key
                      ? 'text-white'
                      : isDark
                        ? 'text-gray-300'
                        : 'text-gray-600'
                  }`}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Message Input */}
          <Input
            label="Message *"
            value={message}
            onChangeText={setMessage}
            placeholder="Type your message..."
            multiline
            numberOfLines={5}
            style={{ height: 120, textAlignVertical: 'top' }}
          />

          {/* Preview */}
          <View className="mb-4">
            <SMSPreview phone={selectedPatient.phone} message={message} />
          </View>

          {/* Send Button */}
          <View className="pb-8">
            <Button
              title={isLoading ? 'Sending...' : 'Send SMS'}
              icon="send"
              onPress={handleSend}
              isLoading={isLoading}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
}
