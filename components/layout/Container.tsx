import { View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';

interface ContainerProps extends ViewProps {
  safe?: boolean;
  padded?: boolean;
}

export function Container({
  children,
  safe = true,
  padded = true,
  className = '',
  ...props
}: ContainerProps) {
  const { isDark } = useTheme();
  const Wrapper = safe ? SafeAreaView : View;

  return (
    <Wrapper
      className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'} ${
        padded ? 'px-5' : ''
      } ${className}`}
      {...props}>
      {children}
    </Wrapper>
  );
}
