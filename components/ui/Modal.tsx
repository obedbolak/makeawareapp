import {
  View,
  Text,
  Modal as RNModal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
}

export function Modal({ visible, onClose, title, children, showCloseButton = true }: ModalProps) {
  const { colors, isDark } = useTheme();

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <View
                className={`w-full rounded-2xl p-6 ${isDark ? 'bg-gray-800' : 'bg-white'}`}
                style={{ minWidth: 300 }}>
                {/* Header */}
                {(title || showCloseButton) && (
                  <View className="mb-4 flex-row items-center justify-between">
                    {title && (
                      <Text
                        className={`flex-1 text-lg font-bold ${
                          isDark ? 'text-white' : 'text-gray-900'
                        }`}>
                        {title}
                      </Text>
                    )}
                    {showCloseButton && (
                      <TouchableOpacity
                        onPress={onClose}
                        className={`h-8 w-8 items-center justify-center rounded-full ${
                          isDark ? 'bg-gray-700' : 'bg-gray-100'
                        }`}>
                        <Ionicons name="close" size={18} color={colors.text} />
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Content */}
                {children}
              </View>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}
