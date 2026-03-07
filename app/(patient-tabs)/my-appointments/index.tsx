// app/(patient-tabs)/my-appointments/index.tsx
import { View, Text, FlatList, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAppointments } from '@/hooks/useAppointments';
import { format, isPast, isToday, isFuture } from 'date-fns';

export default function MyAppointmentsScreen() {
  const { colors } = useTheme();

  // Hook automatically uses patientId from authStore for PATIENT role
  const { appointments, isLoading, refresh } = useAppointments();

  const getStatusInfo = (appointment: any) => {
    const date = new Date(appointment.scheduledDate);

    if (appointment.status === 'completed') {
      return { label: 'Completed', bg: colors.success + '20', text: colors.success };
    }
    if (appointment.status === 'cancelled') {
      return { label: 'Cancelled', bg: colors.textTertiary + '20', text: colors.textTertiary };
    }
    if (appointment.status === 'missed') {
      return { label: 'Missed', bg: colors.error + '20', text: colors.error };
    }
    if (isToday(date)) {
      return { label: 'Today', bg: colors.primary + '20', text: colors.primary };
    }
    if (isFuture(date)) {
      return { label: 'Upcoming', bg: colors.warning + '20', text: colors.warning };
    }
    if (isPast(date)) {
      return { label: 'Missed', bg: colors.error + '20', text: colors.error };
    }

    return { label: 'Scheduled', bg: colors.info + '20', text: colors.info };
  };

  const formatAppointmentType = (type: string) => {
    const types: Record<string, string> = {
      drug_pickup: '💊 ART Refill',
      viral_load: '🧪 Viral Load Test',
      clinical_review: '👨‍⚕️ Clinical Review',
      counseling: '💬 Counseling',
    };
    return types[type.toLowerCase()] || type;
  };

  if (isLoading && appointments.length === 0) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading appointments...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        renderItem={({ item }) => {
          const statusInfo = getStatusInfo(item);

          return (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, shadowColor: colors.cardShadow },
              ]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {formatAppointmentType(item.type)}
                </Text>
                <View style={[styles.badge, { backgroundColor: statusInfo.bg }]}>
                  <Text style={[styles.badgeText, { color: statusInfo.text }]}>
                    {statusInfo.label}
                  </Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <Text style={[styles.cardDate, { color: colors.textSecondary }]}>
                  📅 {format(new Date(item.scheduledDate), 'EEEE, MMMM d, yyyy')}
                </Text>

                {item.notes && (
                  <Text style={[styles.cardNotes, { color: colors.textTertiary }]}>
                    📝 {item.notes}
                  </Text>
                )}

                {item.reminderSent && (
                  <View style={styles.reminderBadge}>
                    <Text style={[styles.reminderText, { color: colors.success }]}>
                      ✓ Reminder sent
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No appointments yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Your appointments will appear here when your healthcare provider schedules them
            </Text>
          </View>
        }
        ListHeaderComponent={
          appointments.length > 0 ? (
            <Text style={[styles.headerText, { color: colors.textSecondary }]}>
              {appointments.length} appointment{appointments.length !== 1 ? 's' : ''}
            </Text>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  list: { padding: 16, paddingBottom: 20 },
  headerText: {
    fontSize: 14,
    marginBottom: 12,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  cardBody: { gap: 6 },
  cardDate: { fontSize: 14 },
  cardNotes: { fontSize: 13, marginTop: 4 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  reminderBadge: { marginTop: 8 },
  reminderText: { fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
