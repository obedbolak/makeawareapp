import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { usePatientStore } from '@/stores/patientStore';
import { appointmentDB } from '@/db/appointmentDB';
import { StatCard } from '@/components/dashboard/StatCard';
import { UpcomingAppointments } from '@/components/dashboard/UpcomingAppointments';
import { Avatar } from '@/components/ui/Avatar';
import type { Appointment } from '@/types/appointment';

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();
  const user = useAuthStore((s) => s.user);
  const { counts, loadCounts } = usePatientStore();

  const [todayAppts, setTodayAppts] = useState(0);
  const [missedAppts, setMissedAppts] = useState(0);
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    await loadCounts();
    const today = await appointmentDB.getTodayCount();
    const missed = await appointmentDB.getMissedCount();
    const upcomingData = await appointmentDB.getUpcoming(7);
    setTodayAppts(today);
    setMissedAppts(missed);
    setUpcoming(upcomingData);
  }, [loadCounts]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const stats = [
    {
      label: 'Total Patients',
      value: counts.total,
      icon: 'people' as const,
      color: colors.primary,
    },
    {
      label: 'Active on ART',
      value: counts.active,
      icon: 'heart' as const,
      color: colors.artActive,
    },
    {
      label: 'Defaulters',
      value: counts.defaulter,
      icon: 'alert-circle' as const,
      color: colors.artDefaulter,
    },
    { label: "Today's Appts", value: todayAppts, icon: 'calendar' as const, color: colors.info },
    { label: 'Missed Appts', value: missedAppts, icon: 'warning' as const, color: colors.error },
    {
      label: 'Lost to F/U',
      value: counts.lost_to_follow_up,
      icon: 'help-circle' as const,
      color: colors.artLost,
    },
  ];

  const quickActions = [
    { label: 'Add Patient', icon: 'person-add' as const, route: '/(tabs)/patients/add' },
    { label: 'Book Appt', icon: 'calendar-outline' as const, route: '/(tabs)/appointments/add' },
    { label: 'Send SMS', icon: 'chatbubble' as const, route: '/(tabs)/reminders/compose' },
  ];

  return (
    <ScrollView
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }
      showsVerticalScrollIndicator={false}>
      <View className="px-5 pb-8 pt-16">
        {/* Header */}
        <View className="mb-8 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className={`text-base ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Welcome back,
            </Text>
            <Text className={`mt-1 text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {user?.fullName || 'User'} 👋
            </Text>
          </View>
          <Avatar name={user?.fullName || 'U'} size="lg" />
        </View>

        {/* Quick Actions */}
        <View className="mb-8 flex-row gap-3">
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.label}
              onPress={() => router.push(action.route as any)}
              className={`flex-1 items-center rounded-2xl border py-4 ${
                isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
              }`}
              activeOpacity={0.7}>
              <View
                className={`mb-2 h-10 w-10 items-center justify-center rounded-full ${
                  isDark ? 'bg-gray-700' : 'bg-primary-light'
                }`}>
                <Ionicons name={action.icon} size={20} color={colors.primary} />
              </View>
              <Text
                className={`text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats */}
        <Text className={`mb-4 text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Overview
        </Text>
        <View className="mb-8 flex-row flex-wrap gap-3">
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
            />
          ))}
        </View>

        {/* Upcoming Appointments */}
        <UpcomingAppointments
          appointments={upcoming}
          onViewAll={() => router.push('/(tabs)/appointments')}
        />
      </View>
    </ScrollView>
  );
}
