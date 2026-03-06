import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/hooks/useAuth';

export default function PatientProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout, isLoading } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          console.log('Profile: User confirmed logout');
          await logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.success + '20' }]}>
          <Text style={styles.avatarEmoji}>🧑</Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{user?.fullName ?? 'Patient'}</Text>
        <Text style={[styles.artNumber, { color: colors.textTertiary }]}>
          ART #: {user?.artNumber ?? 'N/A'}
        </Text>
      </View>

      {/* Personal Info */}
      <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>
        PERSONAL INFORMATION
      </Text>
      <View
        style={[styles.infoCard, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
        {[
          { label: 'Full Name', value: user?.fullName ?? '—' },
          { label: 'Phone', value: user?.phone ?? '—' },
          { label: 'Date of Birth', value: user?.dateOfBirth ?? '—' },
          { label: 'Email', value: user?.email ?? '—' },
        ].map((item, i, arr) => (
          <View key={i}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{item.label}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{item.value}</Text>
            </View>
            {i < arr.length - 1 && (
              <View style={[styles.divider, { borderTopColor: colors.divider }]} />
            )}
          </View>
        ))}
      </View>

      {/* Treatment */}
      <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>TREATMENT</Text>
      <View
        style={[styles.infoCard, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
        {[
          { label: 'ART Start Date', value: 'Jan 10, 2022', color: colors.text },
          { label: 'Current Regimen', value: 'TDF/3TC/DTG', color: colors.text },
          { label: 'Status', value: 'Active', color: colors.success },
        ].map((item, i, arr) => (
          <View key={i}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{item.label}</Text>
              <Text style={[styles.infoValue, { color: item.color, fontWeight: '600' }]}>
                {item.value}
              </Text>
            </View>
            {i < arr.length - 1 && (
              <View style={[styles.divider, { borderTopColor: colors.divider }]} />
            )}
          </View>
        ))}
      </View>

      {/* Settings */}
      <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>SETTINGS</Text>
      <View style={styles.settingsGroup}>
        {[
          { icon: '🔒', label: 'Change Password', onPress: () => {} },
          { icon: '🔔', label: 'Notifications', onPress: () => {} },
          {
            icon: isDark ? '☀️' : '🌙',
            label: isDark ? 'Light Mode' : 'Dark Mode',
            onPress: toggleTheme,
          },
          { icon: '🌐', label: 'Language', right: 'English' },
        ].map((item, i) => (
          <TouchableOpacity
            key={i}
            onPress={item.onPress}
            style={[
              styles.settingItem,
              { backgroundColor: colors.card, shadowColor: colors.cardShadow },
            ]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <Text style={[styles.settingLabel, { color: colors.text }]}>{item.label}</Text>
            </View>
            <Text style={[styles.settingRight, { color: colors.textTertiary }]}>
              {item.right ?? '›'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity
        onPress={handleLogout}
        disabled={isLoading}
        style={[
          styles.logoutButton,
          { backgroundColor: colors.error + '15', opacity: isLoading ? 0.6 : 1 },
        ]}>
        <Text style={[styles.logoutText, { color: colors.error }]}>
          {isLoading ? 'Logging out...' : 'Logout'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  avatarSection: { alignItems: 'center', paddingTop: 24, paddingBottom: 16 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarEmoji: { fontSize: 40 },
  name: { fontSize: 22, fontWeight: 'bold' },
  artNumber: { fontSize: 14, marginTop: 4 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
    paddingHorizontal: 20,
  },
  infoCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  infoLabel: { fontSize: 14 },
  infoValue: { fontSize: 14, fontWeight: '500' },
  divider: { borderTopWidth: 1, marginHorizontal: 16 },
  settingsGroup: { paddingHorizontal: 16, gap: 10 },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { fontSize: 18 },
  settingLabel: { fontSize: 15, fontWeight: '500' },
  settingRight: { fontSize: 16 },
  logoutButton: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 16,
    marginTop: 24,
    marginBottom: 40,
  },
  logoutText: { textAlign: 'center', fontWeight: '600', fontSize: 16 },
});
