import { ScrollView, RefreshControl, type ScrollViewProps } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

interface ScreenContentProps extends ScrollViewProps {
  refreshing?: boolean;
  onRefresh?: () => void;
  padded?: boolean;
}

export function ScreenContent({
  children,
  refreshing = false,
  onRefresh,
  padded = true,
  className = '',
  ...props
}: ScreenContentProps) {
  const { colors, isDark } = useTheme();

  return (
    <ScrollView
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'} ${className}`}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      {...props}>
      {children}
    </ScrollView>
  );
}
