// Storage keys used across the app
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_PIN: 'user_pin',
  THEME_MODE: 'app_theme_mode',
  ONBOARDING_COMPLETE: 'onboarding_complete',
  USER_PROFILE: 'user_profile',
  LAST_SYNC: 'last_sync_timestamp',
} as const;

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
  },
  PATIENTS: {
    LIST: '/patients',
    CREATE: '/patients',
    DETAIL: (id: string) => `/patients/${id}`,
    UPDATE: (id: string) => `/patients/${id}`,
    DELETE: (id: string) => `/patients/${id}`,
  },
  APPOINTMENTS: {
    LIST: '/appointments',
    CREATE: '/appointments',
    DETAIL: (id: string) => `/appointments/${id}`,
    UPDATE: (id: string) => `/appointments/${id}`,
    DELETE: (id: string) => `/appointments/${id}`,
  },
  REMINDERS: {
    LIST: '/reminders',
    SEND: '/reminders/send',
    HISTORY: '/reminders/history',
  },
  REPORTS: {
    DASHBOARD: '/reports/dashboard',
    PATIENTS: '/reports/patients',
    ADHERENCE: '/reports/adherence',
  },
} as const;

// SMS Templates
export const SMS_TEMPLATES = {
  APPOINTMENT_REMINDER: (name: string, date: string, type: string) =>
    `Dear ${name}, this is a reminder for your ${type} appointment on ${date}. Please visit the clinic on time. Thank you.`,

  DRUG_PICKUP: (name: string, date: string) =>
    `Dear ${name}, your drug pickup is scheduled for ${date}. Please visit the clinic to collect your medication. Thank you.`,

  MISSED_APPOINTMENT: (name: string) =>
    `Dear ${name}, you missed your recent appointment. Please contact the clinic to reschedule. Your health matters to us.`,

  ADHERENCE_REMINDER: (name: string) =>
    `Dear ${name}, please remember to take your medication as prescribed. Adherence is key to your health. Contact us if you need support.`,
} as const;
