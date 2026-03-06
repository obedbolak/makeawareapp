import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';

export default function MyHealthScreen() {
  const { colors } = useTheme();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Medication */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>💊 My Medication</Text>
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <View style={styles.medicationHeader}>
            <View>
              <Text style={[styles.medName, { color: colors.text }]}>TDF/3TC/DTG</Text>
              <Text style={[styles.medDose, { color: colors.textTertiary }]}>1 tablet daily</Text>
            </View>
            <View style={[styles.activeBadge, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.activeBadgeText, { color: colors.success }]}>Active</Text>
            </View>
          </View>

          <View style={[styles.divider, { borderTopColor: colors.divider }]} />

          <Text style={[styles.scheduleLabel, { color: colors.textSecondary }]}>Schedule</Text>
          <Text style={[styles.scheduleItem, { color: colors.text }]}>🌅 Morning — 8:00 AM</Text>
          <Text style={[styles.scheduleItem, { color: colors.text }]}>🌙 Evening — 8:00 PM</Text>
        </View>

        {/* Adherence */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>📊 Adherence History</Text>
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          <View style={styles.adherenceStats}>
            {[
              { value: '92%', label: 'This Month' },
              { value: '88%', label: 'Last Month' },
              { value: '90%', label: '3-Month Avg' },
            ].map((stat, i) => (
              <View key={i} style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.success }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textTertiary }]}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* Simple Bar Chart */}
          <View style={styles.chartContainer}>
            {[
              { month: 'Jul', val: 75 },
              { month: 'Aug', val: 82 },
              { month: 'Sep', val: 88 },
              { month: 'Oct', val: 85 },
              { month: 'Nov', val: 90 },
              { month: 'Dec', val: 92 },
            ].map((item, i) => (
              <View key={i} style={styles.barWrapper}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: `${item.val}%`,
                      backgroundColor: colors.success,
                    },
                  ]}
                />
                <Text style={[styles.barLabel, { color: colors.textTertiary }]}>{item.month}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Lab Results */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🔬 Lab Results</Text>
        <View
          style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
          {[
            {
              label: 'Viral Load',
              value: 'Undetectable ✓',
              valueColor: colors.success,
            },
            {
              label: 'Last Test Date',
              value: 'Dec 15, 2024',
              valueColor: colors.text,
            },
            {
              label: 'CD4 Count',
              value: '650 cells/mm³',
              valueColor: colors.text,
            },
            {
              label: 'Next Test Due',
              value: 'Jun 2025',
              valueColor: colors.text,
            },
          ].map((item, i, arr) => (
            <View key={i}>
              <View style={styles.labRow}>
                <Text style={[styles.labLabel, { color: colors.textSecondary }]}>{item.label}</Text>
                <Text style={[styles.labValue, { color: item.valueColor }]}>{item.value}</Text>
              </View>
              {i < arr.length - 1 && (
                <View style={[styles.divider, { borderTopColor: colors.divider }]} />
              )}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, marginTop: 8 },
  card: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medName: { fontSize: 16, fontWeight: '600' },
  medDose: { fontSize: 13, marginTop: 2 },
  activeBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  activeBadgeText: { fontSize: 13, fontWeight: '600' },
  divider: { borderTopWidth: 1, marginVertical: 12 },
  scheduleLabel: { fontSize: 13, marginBottom: 8 },
  scheduleItem: { fontSize: 15, marginBottom: 4 },
  adherenceStats: { flexDirection: 'row', justifyContent: 'space-between' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { fontSize: 11, marginTop: 4 },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginTop: 24,
  },
  barWrapper: { alignItems: 'center', flex: 1 },
  bar: { width: 20, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barLabel: { fontSize: 11, marginTop: 4 },
  labRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  labLabel: { fontSize: 14 },
  labValue: { fontSize: 14, fontWeight: '600' },
});
