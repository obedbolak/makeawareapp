import { View, Text } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface AdherenceChartProps {
  suppressed: number;
  unsuppressed: number;
  noData: number;
}

export function AdherenceChart({ suppressed, unsuppressed, noData }: AdherenceChartProps) {
  const { colors, isDark } = useTheme();

  const total = suppressed + unsuppressed + noData;
  const suppressedPercent = total > 0 ? Math.round((suppressed / total) * 100) : 0;
  const unsuppressedPercent = total > 0 ? Math.round((unsuppressed / total) * 100) : 0;
  const noDataPercent = total > 0 ? Math.round((noData / total) * 100) : 0;

  const bars = [
    { label: 'Suppressed', value: suppressed, percent: suppressedPercent, color: colors.success },
    {
      label: 'Unsuppressed',
      value: unsuppressed,
      percent: unsuppressedPercent,
      color: colors.error,
    },
    { label: 'No Data', value: noData, percent: noDataPercent, color: colors.textTertiary },
  ];

  return (
    <View
      className={`rounded-2xl border p-4 ${
        isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'
      }`}>
      <Text className={`mb-4 text-base font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Viral Load Summary
      </Text>

      {/* Progress bar */}
      <View className="mb-4 h-3 flex-row overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        {bars.map(
          (bar) =>
            bar.percent > 0 && (
              <View
                key={bar.label}
                style={{
                  width: `${bar.percent}%`,
                  backgroundColor: bar.color,
                }}
              />
            )
        )}
      </View>

      {/* Legend */}
      {bars.map((bar) => (
        <View key={bar.label} className="mb-2 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="mr-2 h-3 w-3 rounded-full" style={{ backgroundColor: bar.color }} />
            <Text className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {bar.label}
            </Text>
          </View>
          <Text className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {bar.value} ({bar.percent}%)
          </Text>
        </View>
      ))}
    </View>
  );
}
