import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface HeaderButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  size?: number;
}

export function HeaderButton({ icon, onPress, size = 24 }: HeaderButtonProps) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="h-10 w-10 items-center justify-center"
      activeOpacity={0.7}>
      <Ionicons name={icon} size={size} color={colors.text} />
    </TouchableOpacity>
  );
}
