import { format, formatDistanceToNow, isToday, isTomorrow, isPast } from 'date-fns';

// ==================
// Date Formatting
// ==================
export function formatDate(date: string | Date): string {
  return format(new Date(date), 'MMM dd, yyyy');
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'MMM dd, yyyy - hh:mm a');
}

export function formatTimeAgo(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatShortDate(date: string | Date): string {
  return format(new Date(date), 'dd MMM');
}

export function getAppointmentDateLabel(date: string): string {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  if (isPast(d)) return `Overdue - ${formatDate(date)}`;
  return formatDate(date);
}

// ==================
// Phone Formatting (Ghana)
// ==================
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('233')) {
    return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`;
  }
  if (cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
}

// ==================
// String Helpers
// ==================
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

// ==================
// ART Helpers
// ==================
export function getArtStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: 'Active',
    defaulter: 'Defaulter',
    lost_to_follow_up: 'Lost to Follow-up',
    transferred: 'Transferred Out',
    deceased: 'Deceased',
  };
  return labels[status] || status;
}

export function getArtStatusColor(status: string, colors: any): string {
  const map: Record<string, string> = {
    active: colors.artActive,
    defaulter: colors.artDefaulter,
    lost_to_follow_up: colors.artLost,
    transferred: colors.artTransferred,
    deceased: colors.textTertiary,
  };
  return map[status] || colors.textTertiary;
}

// ==================
// Appointment Helpers
// ==================
export function getAppointmentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    drug_pickup: 'Drug Pickup',
    viral_load: 'Viral Load Test',
    clinical_review: 'Clinical Review',
    counseling: 'Counseling',
  };
  return labels[type] || type;
}

export function getAppointmentTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    drug_pickup: 'medkit',
    viral_load: 'flask',
    clinical_review: 'clipboard',
    counseling: 'chatbubbles',
  };
  return icons[type] || 'calendar';
}

// ==================
// Reminder Helpers
// ==================
export function getReminderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Pending',
    sent: 'Sent',
    delivered: 'Delivered',
    failed: 'Failed',
  };
  return labels[status] || status;
}

// ==================
// Age Calculator
// ==================
export function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birth = new Date(dateOfBirth);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

// ==================
// Number Formatting
// ==================
export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}
