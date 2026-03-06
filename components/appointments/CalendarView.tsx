import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useState, useMemo } from 'react';
import { format, addDays, isSameDay, isToday } from 'date-fns';
import { useTheme } from '@/context/ThemeContext';

interface CalendarViewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  daysToShow?: number;
}

export function CalendarView({ selectedDate, onSelectDate, daysToShow = 14 }: CalendarViewProps) {
  const { colors, isDark } = useTheme();

  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: daysToShow }, (_, i) => addDays(today, i));
  }, [daysToShow]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mb-4"
      contentContainerStyle={{ paddingHorizontal: 4 }}>
      {days.map((day) => {
        const isSelected = isSameDay(day, selectedDate);
        const isCurrentDay = isToday(day);

        return (
          <TouchableOpacity
            key={day.toISOString()}
            onPress={() => onSelectDate(day)}
            className={`mx-1 min-w-[56px] items-center rounded-2xl px-4 py-3 ${
              isSelected
                ? 'bg-primary'
                : isCurrentDay
                  ? isDark
                    ? 'bg-gray-700'
                    : 'bg-gray-100'
                  : 'bg-transparent'
            }`}
            activeOpacity={0.7}>
            <Text
              className={`text-xs font-semibold ${
                isSelected ? 'text-white' : isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
              {format(day, 'EEE')}
            </Text>
            <Text
              className={`mt-1 text-lg font-bold ${
                isSelected ? 'text-white' : isDark ? 'text-white' : 'text-gray-900'
              }`}>
              {format(day, 'd')}
            </Text>
            <Text
              className={`mt-0.5 text-xs ${
                isSelected ? 'text-white/70' : isDark ? 'text-gray-500' : 'text-gray-400'
              }`}>
              {format(day, 'MMM')}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
