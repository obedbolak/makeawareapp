import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { format, isToday, isTomorrow, differenceInDays } from 'date-fns';
import { useTheme } from '@/context/ThemeContext';
import { useAuthStore } from '@/stores/authStore';
import { useAppointments } from '@/hooks/useAppointments';
import { patientService } from '@/services/patientService';
import type { Patient } from '@/types/patient';

export default function PatientHomeScreen() {
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const {
    appointments,
    upcoming,
    isLoading: appointmentsLoading,
    refresh: refreshAppointments,
  } = useAppointments();

  const [patientData, setPatientData] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load patient data
  const loadPatientData = useCallback(async () => {
    try {
      // For patients, we can get their data from the user's linked patient record
      // The patient data comes with appointments, or we fetch separately
      if (appointments.length > 0 && appointments[0].patientId) {
        const patient = await patientService.getById(appointments[0].patientId);
        setPatientData(patient);
      }
    } catch (error) {
      console.error('Failed to load patient data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [appointments]);

  useEffect(() => {
    loadPatientData();
  }, [loadPatientData]);

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshAppointments(), loadPatientData()]);
    setRefreshing(false);
  }, [refreshAppointments, loadPatientData]);

  // Get next appointment
  const nextAppointment = upcoming.length > 0 ? upcoming[0] : null;

  // Format appointment date
  const formatAppointmentDate = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) {
      return 'Today';
    }
    if (isTomorrow(date)) {
      return 'Tomorrow';
    }
    const daysUntil = differenceInDays(date, new Date());
    if (daysUntil <= 7) {
      return `In ${daysUntil} days`;
    }
    return format(date, 'MMM d, yyyy');
  };

  // Get appointment type label
  const getAppointmentTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      drug_pickup: '💊 ART Refill',
      viral_load: '🧪 Viral Load Test',
      clinical_review: '👨‍⚕️ Clinical Review',
      counseling: '💬 Counseling',
    };
    return types[type?.toLowerCase()] || type;
  };

  // Get ART status info
  const getArtStatusInfo = (status?: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      active: { label: 'Active on Treatment', color: colors.success },
      defaulter: { label: 'Defaulter - Please visit clinic', color: colors.error },
      lost_to_follow_up: { label: 'Lost to Follow-up', color: colors.warning },
      transferred: { label: 'Transferred Out', color: colors.textTertiary },
      deceased: { label: 'Deceased', color: colors.textTertiary },
    };
    return statusMap[status?.toLowerCase() || 'active'] || statusMap.active;
  };

  const artStatus = getArtStatusInfo(patientData?.artStatus);

  if (isLoading && !user) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <Text style={[styles.headerGreeting, { color: colors.primaryLight }]}>Welcome back,</Text>
        <Text style={[styles.headerName, { color: colors.textInverse }]}>
          {user?.fullName ?? 'Patient'}
        </Text>
        {user?.artNumber && (
          <Text style={[styles.headerArtNumber, { color: colors.primaryLight }]}>
            ART #: {user.artNumber}
          </Text>
        )}
      </View>

      <View style={styles.content}>
        {/* ART Status */}
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>ART Status</Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: artStatus.color }]} />
            <Text style={[styles.statusText, { color: artStatus.color }]}>{artStatus.label}</Text>
          </View>
          {patientData?.currentRegimen && (
            <Text style={[styles.regimenText, { color: colors.textSecondary }]}>
              Current Regimen: {patientData.currentRegimen}
            </Text>
          )}
        </View>

        {/* Next Appointment */}
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>Next Appointment</Text>

          {nextAppointment ? (
            <>
              <Text style={[styles.appointmentDate, { color: colors.text }]}>
                {formatAppointmentDate(nextAppointment.scheduledDate)}
              </Text>
              <Text style={[styles.appointmentType, { color: colors.primary }]}>
                {getAppointmentTypeLabel(nextAppointment.type)}
              </Text>
              <Text style={[styles.facilityText, { color: colors.textTertiary }]}>
                📅 {format(new Date(nextAppointment.scheduledDate), 'EEEE, MMMM d, yyyy')}
              </Text>
            </>
          ) : (
            <View style={styles.noAppointment}>
              <Text style={[styles.noAppointmentText, { color: colors.textSecondary }]}>
                No upcoming appointments
              </Text>
              <Text style={[styles.noAppointmentSubtext, { color: colors.textTertiary }]}>
                Your healthcare provider will schedule your next visit
              </Text>
            </View>
          )}
        </View>

        {/* Upcoming Appointments Summary */}
        {appointments.length > 0 && (
          <View
            style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
            <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>All Appointments</Text>
            <View style={styles.appointmentsSummary}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNumber, { color: colors.primary }]}>
                  {appointments.filter((a) => a.status === 'scheduled').length}
                </Text>
                <Text style={[styles.summaryLabel, { color: colors.textTertiary }]}>Upcoming</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNumber, { color: colors.success }]}>
                  {appointments.filter((a) => a.status === 'completed').length}
                </Text>
                <Text style={[styles.summaryLabel, { color: colors.textTertiary }]}>Completed</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryNumber, { color: colors.error }]}>
                  {appointments.filter((a) => a.status === 'missed').length}
                </Text>
                <Text style={[styles.summaryLabel, { color: colors.textTertiary }]}>Missed</Text>
              </View>
            </View>
          </View>
        )}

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
                Daily Medication Reminder
              </Text>
              <Text style={[styles.medicationSchedule, { color: colors.success + 'CC' }]}>
                Take your ART medication as prescribed
              </Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.markButton, { backgroundColor: colors.success }]}>
            <Text style={[styles.markButtonText, { color: colors.textInverse }]}>
              ✅ Mark as Taken
            </Text>
          </TouchableOpacity>
        </View>

        {/* Last Viral Load */}
        {patientData?.lastViralLoad && (
          <View
            style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
            <Text style={[styles.cardLabel, { color: colors.textTertiary }]}>
              Last Viral Load Result
            </Text>
            <View style={styles.viralLoadRow}>
              <Text
                style={[
                  styles.viralLoadStatus,
                  {
                    color:
                      patientData.lastViralLoad.status === 'suppressed'
                        ? colors.success
                        : colors.error,
                  },
                ]}>
                {patientData.lastViralLoad.status === 'suppressed'
                  ? '✓ Suppressed'
                  : '⚠ Unsuppressed'}
              </Text>
              <Text style={[styles.viralLoadDate, { color: colors.textTertiary }]}>
                {format(new Date(patientData.lastViralLoad.date), 'MMM d, yyyy')}
              </Text>
            </View>
            <Text style={[styles.viralLoadValue, { color: colors.text }]}>
              {patientData.lastViralLoad.result.toLocaleString()} copies/mL
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          {[
            { icon: '📅', label: 'Appointments' },
            { icon: '💊', label: 'My Health' },
            { icon: '🔔', label: 'Reminders' },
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerGreeting: { fontSize: 16 },
  headerName: { fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  headerArtNumber: { fontSize: 13, marginTop: 8, opacity: 0.8 },
  content: { paddingHorizontal: 16, marginTop: -20, gap: 16 },
  card: {
    padding: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardLabel: { fontSize: 13, marginBottom: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  statusDot: { width: 12, height: 12, borderRadius: 6 },
  statusText: { fontSize: 18, fontWeight: '600' },
  regimenText: { fontSize: 13, marginTop: 8 },
  appointmentDate: { fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  appointmentType: { fontSize: 16, fontWeight: '600', marginTop: 4 },
  facilityText: { fontSize: 13, marginTop: 8 },
  noAppointment: { marginTop: 8 },
  noAppointmentText: { fontSize: 16, fontWeight: '500' },
  noAppointmentSubtext: { fontSize: 13, marginTop: 4 },
  appointmentsSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  summaryItem: { alignItems: 'center' },
  summaryNumber: { fontSize: 24, fontWeight: 'bold' },
  summaryLabel: { fontSize: 12, marginTop: 4 },
  summaryDivider: { width: 1, backgroundColor: '#e5e7eb' },
  medicationRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  medicationIcon: { fontSize: 30 },
  medicationInfo: { flex: 1 },
  medicationTitle: { fontWeight: '600', fontSize: 15 },
  medicationSchedule: { fontSize: 13, marginTop: 2 },
  markButton: { borderRadius: 12, paddingVertical: 14, marginTop: 16 },
  markButtonText: { textAlign: 'center', fontWeight: '600', fontSize: 15 },
  viralLoadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  viralLoadStatus: { fontSize: 16, fontWeight: '600' },
  viralLoadDate: { fontSize: 13 },
  viralLoadValue: { fontSize: 14, marginTop: 4 },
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
