import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

const appointments = [
  {
    id: '1',
    date: 'Jan 20, 2025',
    time: '9:00 AM',
    type: 'ART Refill',
    facility: 'Main Health Center',
    status: 'upcoming',
  },
  {
    id: '2',
    date: 'Dec 15, 2024',
    time: '10:30 AM',
    type: 'Viral Load Test',
    facility: 'Main Health Center',
    status: 'completed',
  },
  {
    id: '3',
    date: 'Nov 10, 2024',
    time: '8:00 AM',
    type: 'ART Refill',
    facility: 'Main Health Center',
    status: 'completed',
  },
];

export default function MyAppointmentsScreen() {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
            <View style={styles.cardContent}>
              <View style={styles.cardLeft}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>{item.type}</Text>
                <Text style={[styles.cardDate, { color: colors.textSecondary }]}>
                  📅 {item.date} at {item.time}
                </Text>
                <Text style={[styles.cardFacility, { color: colors.textTertiary }]}>
                  📍 {item.facility}
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      item.status === 'upcoming' ? colors.warning + '20' : colors.success + '20',
                  },
                ]}>
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: item.status === 'upcoming' ? colors.warning : colors.success,
                    },
                  ]}>
                  {item.status === 'upcoming' ? 'Upcoming' : 'Completed'}
                </Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              No appointments yet
            </Text>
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
  cardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  cardDate: { fontSize: 14, marginTop: 4 },
  cardFacility: { fontSize: 13, marginTop: 4 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 16 },
});
