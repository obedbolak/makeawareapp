import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { formatTimeAgo } from '@/utils/helpers';

interface Activity {
  id: string;
  type: 'patient_added' | 'appointment_completed' | 'sms_sent' | 'appointment_missed';
  message: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

export function RecentActivity({ activities }: RecentActivityProps) {
  const { colors, isDark } = useTheme();

  const iconMap: Record<string, { name: keyof typeof Ionicons.glyphMap; color: string }> = {
    patient_added: { name: 'person-add', color: colors.primary },
    appointment_completed: { name: 'checkmark-circle', color: colors.success },
    sms_sent: { name: 'chatbubble', color: colors.info },
    appointment_missed: { name: 'alert-circle', color: colors.warning },
  };

  if (activities.length === 0) {
    return (
      <View className="items-center py-8">
        <Text className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          No recent activity
        </Text>
      </View>
    );
  }

  return (
    <View>
      {activities.map((activity, index) => {
        const iconInfo = iconMap[activity.type] || { name: 'ellipse', color: colors.textTertiary };

        return (
          <View
            key={activity.id}
            className={`flex-row items-center py-3 ${
              index < activities.length - 1
                ? isDark
                  ? 'border-b border-gray-700'
                  : 'border-b border-gray-100'
                : ''
            }`}>
            <View
              className="h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: `${iconInfo.color}20` }}>
              <Ionicons name={iconInfo.name} size={16} color={iconInfo.color} />
            </View>
            <View className="ml-3 flex-1">
              <Text
                className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}
                numberOfLines={1}>
                {activity.message}
              </Text>
              <Text className={`mt-0.5 text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                {formatTimeAgo(activity.timestamp)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
