import React, { useRef, useState } from 'react';
import { View, Text, FlatList, Dimensions, TouchableOpacity, ViewToken } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { useAuthStore } from '@/stores/authStore';

const { width } = Dimensions.get('window');

const ONBOARDING_KEY = 'hasCompletedOnboarding';

type Slide = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  bgColor: string;
  title: string;
  description: string;
};

const slides: Slide[] = [
  {
    id: '1',
    icon: 'heart-circle-outline',
    iconColor: '#6366f1',
    bgColor: '#eef2ff',
    title: 'Welcome to MakeAware',
    description:
      'A smarter way to manage your HIV/ART patients — track adherence, schedule appointments, and send timely reminders, all in one place.',
  },
  {
    id: '2',
    icon: 'people-outline',
    iconColor: '#0891b2',
    bgColor: '#ecfeff',
    title: 'Manage Patients Easily',
    description:
      'Add and monitor patient records, ART status, and treatment history. Get a clear picture of each patients journey at a glance.',
  },
  {
    id: '3',
    icon: 'notifications-outline',
    iconColor: '#059669',
    bgColor: '#ecfdf5',
    title: 'Smart Reminders',
    description:
      'Send SMS reminders for medication and upcoming appointments. Keep patients on track without the manual effort.',
  },
  {
    id: '4',
    icon: 'bar-chart-outline',
    iconColor: '#d97706',
    bgColor: '#fffbeb',
    title: 'Insights at a Glance',
    description:
      'Your dashboard gives you real-time stats on adherence rates, upcoming appointments, and recent activity — so nothing slips through.',
  },
];

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const user = useAuthStore((s) => s.user);

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index ?? 0);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleFinish = async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    
    // Role-based routing
    if (user?.role === 'patient') {
      router.replace('/(patient-tabs)/home');
    } else {
      router.replace('/(tabs)/dashboard');
    }
  };

  const isLast = currentIndex === slides.length - 1;

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      {/* Skip button */}
      {!isLast && (
        <TouchableOpacity onPress={handleSkip} className="absolute right-6 top-14 z-10">
          <Text className="text-sm font-medium text-gray-400">Skip</Text>
        </TouchableOpacity>
      )}

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={({ item }) => (
          <View style={{ width }} className="flex-1 items-center justify-center px-8">
            <View
              className="mb-10 h-40 w-40 items-center justify-center rounded-full"
              style={{ backgroundColor: item.bgColor }}>
              <Ionicons name={item.icon} size={80} color={item.iconColor} />
            </View>

            <Text className="mb-4 text-center text-2xl font-bold text-gray-900">{item.title}</Text>
            <Text className="text-center text-base leading-relaxed text-gray-500">
              {item.description}
            </Text>
          </View>
        )}
      />

      {/* Bottom controls */}
      <View className="px-8 pb-12">
        <View className="mb-8 flex-row justify-center gap-2">
          {slides.map((_, index) => (
            <View
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex ? 'w-6 bg-indigo-500' : 'w-2 bg-gray-200'
              }`}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          className="items-center rounded-2xl bg-indigo-600 py-4"
          activeOpacity={0.85}>
          <Text className="text-base font-semibold text-white">
            {isLast ? 'Get Started' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}