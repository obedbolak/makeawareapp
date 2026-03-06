import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

const reminders = [
  {
    id: '1',
    message: 'Take your morning medication 💊',
    time: 'Today 8:00 AM',
    type: 'medication',
    isRead: false,
  },
  {
    id: '2',
    message: 'Appointment reminder: ART Refill on Jan 20',
    time: 'Yesterday',
    type: 'appointment',
    isRead: true,
  },
  {
    id: '3',
    message: 'Take your evening medication 💊',
    time: 'Yesterday 8:00 PM',
    type: 'medication',
    isRead: true,
  },
  {
    id: '4',
    message: 'Great adherence this week! Keep it up 🎉',
    time: '3 days ago',
    type: 'encouragement',
    isRead: true,
  },
];

export default function MyRemindersScreen() {
  const { colors } = useTheme();

  const getIcon = (type: string) => {
    switch (type) {
      case 'medication':
        return '💊';
      case 'appointment':
        return '📅';
      case 'encouragement':
        return '🎉';
      default:
        return '🔔';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              {
                backgroundColor: item.isRead ? colors.card : colors.success + '10',
                borderWidth: item.isRead ? 0 : 1,
                borderColor: item.isRead ? 'transparent' : colors.success + '40',
                shadowColor: colors.cardShadow,
              },
            ]}>
            <View style={styles.cardRow}>
              <Text style={styles.icon}>{getIcon(item.type)}</Text>
              <View style={styles.cardInfo}>
                <Text style={[styles.message, { color: colors.text }]}>{item.message}</Text>
                <Text style={[styles.time, { color: colors.textTertiary }]}>{item.time}</Text>
              </View>
              {!item.isRead && (
                <View style={[styles.unreadDot, { backgroundColor: colors.success }]} />
              )}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No reminders yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, paddingBottom: 20 },
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  icon: { fontSize: 22 },
  cardInfo: { flex: 1 },
  message: { fontSize: 15, fontWeight: '500' },
  time: { fontSize: 13, marginTop: 4 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16 },
});
