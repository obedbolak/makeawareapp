import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { reminderDB } from '@/db/reminderDB';
import { ReminderCard } from '@/components/reminders/ReminderCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { Reminder } from '@/types/reminder';

const STATUS_TABS = [
  { label: 'All', value: undefined },
  { label: 'Pending', value: 'pending' },
  { label: 'Sent', value: 'sent' },
  { label: 'Failed', value: 'failed' },
];

export default function RemindersScreen() {
  const { colors, isDark } = useTheme();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string | undefined>(undefined);

  const loadReminders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await reminderDB.getAll({ status: activeTab });
      setReminders(data);
    } catch (error) {
      console.error('Failed to load reminders:', error);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadReminders();
  }, [loadReminders]);

  const handleRetry = async (id: string) => {
    try {
      await reminderDB.updateStatus(id, 'pending');
      await loadReminders();
    } catch (error) {
      console.error('Failed to retry:', error);
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <View className="px-5 pb-4 pt-16">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            SMS Reminders
          </Text>
          <Button
            title="Compose"
            icon="create"
            size="sm"
            fullWidth={false}
            onPress={() => router.push('/(tabs)/reminders/compose')}
          />
        </View>

        {/* Tabs */}
        <View className="flex-row gap-2">
          {STATUS_TABS.map((tab) => (
            <TouchableOpacity
              key={tab.label}
              onPress={() => setActiveTab(tab.value)}
              className={`rounded-full px-4 py-2 ${
                activeTab === tab.value ? 'bg-primary' : isDark ? 'bg-gray-800' : 'bg-gray-200'
              }`}>
              <Text
                className={`text-sm font-semibold ${
                  activeTab === tab.value
                    ? 'text-white'
                    : isDark
                      ? 'text-gray-300'
                      : 'text-gray-600'
                }`}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* List */}
      {isLoading ? (
        <LoadingSpinner message="Loading reminders..." />
      ) : reminders.length === 0 ? (
        <EmptyState
          icon="chatbubble-ellipses-outline"
          title="No Reminders"
          message="Send your first SMS reminder"
          actionLabel="Compose SMS"
          onAction={() => router.push('/(tabs)/reminders/compose')}
        />
      ) : (
        <FlatList
          data={reminders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          onRefresh={loadReminders}
          refreshing={isLoading}
          renderItem={({ item }) => <ReminderCard reminder={item} onRetry={handleRetry} />}
        />
      )}
    </View>
  );
}
