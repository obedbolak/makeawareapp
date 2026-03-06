import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';

export default function PatientHomeScreen() {
  const { colors } = useTheme();
  const { user } = useAuthStore();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.success }]}>
        <Text style={[styles.headerGreeting, { color: colors.primaryLight }]}>Welcome back,</Text>
        <Text style={[styles.headerName, { color: colors.textInverse }]}>
          {user?.fullName ?? 'Patient'}
        </Text>
      </View>

      <View style={styles.content}>
        {/* ART Status */}
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>ART Status</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: colors.artActive }]} />
            <Text style={[styles.statusText, { color: colors.success }]}>Active on Treatment</Text>
          </View>
        </View>

        {/* Next Appointment */}
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>Next Appointment</Text>
          <Text style={[styles.appointmentDate, { color: colors.text }]}>
            Jan 20, 2025 — 9:00 AM
          </Text>
          <Text style={[styles.facilityText, { color: colors.textTertiary }]}>
            📍 Main Health Center
          </Text>
        </View>

        {/* Medication Reminder */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.success + '15',
              borderWidth: 1,
              borderColor: colors.success + '40',
            },
          ]}>
          <View style={styles.medicationRow}>
            <Text style={styles.medicationIcon}>💊</Text>
            <View style={styles.medicationInfo}>
              <Text style={[styles.medicationTitle, { color: colors.success }]}>
                Today's Medication
              </Text>
              <Text style={[styles.medicationSchedule, { color: colors.success + 'CC' }]}>
                Morning 8:00 AM · Evening 8:00 PM
              </Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.markButton, { backgroundColor: colors.success }]}>
            <Text style={[styles.markButtonText, { color: colors.textInverse }]}>
              ✅ Mark as Taken
            </Text>
          </TouchableOpacity>
        </View>

        {/* Adherence */}
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>
            Adherence This Month
          </Text>
          <View style={styles.adherenceRow}>
            <Text style={[styles.adherenceScore, { color: colors.success }]}>92%</Text>
            <Text style={[styles.adherenceLabel, { color: colors.textTertiary }]}>Great job!</Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[styles.progressFill, { backgroundColor: colors.success, width: '92%' }]}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          {[
            { icon: '📞', label: 'Call Clinic' },
            { icon: '📋', label: 'My Records' },
            { icon: '❓', label: 'Get Help' },
          ].map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.actionCard,
                { backgroundColor: colors.card, shadowColor: colors.cardShadow },
              ]}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerGreeting: { fontSize: 16 },
  headerName: { fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  content: { paddingHorizontal: 16, marginTop: -20, gap: 16 },
  card: {
    padding: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardLabel: { fontSize: 13 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  statusText: { fontSize: 18, fontWeight: '600' },
  appointmentDate: { fontSize: 20, fontWeight: 'bold', marginTop: 4 },
  facilityText: { fontSize: 13, marginTop: 4 },
  medicationRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  medicationIcon: { fontSize: 30 },
  medicationInfo: { flex: 1 },
  medicationTitle: { fontWeight: '600', fontSize: 15 },
  medicationSchedule: { fontSize: 13, marginTop: 2 },
  markButton: { borderRadius: 12, paddingVertical: 14, marginTop: 16 },
  markButtonText: { textAlign: 'center', fontWeight: '600', fontSize: 15 },
  adherenceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 8 },
  adherenceScore: { fontSize: 40, fontWeight: 'bold' },
  adherenceLabel: { fontSize: 13, marginBottom: 6 },
  progressBar: { height: 12, borderRadius: 6, marginTop: 12 },
  progressFill: { height: 12, borderRadius: 6 },
  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  actionCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: { fontSize: 24, marginBottom: 8 },
  actionLabel: { fontSize: 13 },
});
