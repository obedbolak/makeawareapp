export const Config = {
  APP_NAME: 'HIV Management System',
  APP_VERSION: '1.0.0',
  APP_BUILD: '2024.1',

  // API
  // API - Update this to your server
  API_BASE_URL: __DEV__
    ? 'http://10.0.2.2:3000/api' // Android Emulator
    : // ? 'http://localhost:3000/api'  // iOS Simulator
      // ? 'http://YOUR_LOCAL_IP:3000/api'  // Physical device
      'https://your-production-url.com/api',

  // Reminders
  REMINDER_DAYS_BEFORE: 2,
  REMINDER_HOURS_BEFORE: 24,

  DEFAULT_PAGE_SIZE: 20,

  // ART Regimens (Ghana standard)
  ART_REGIMENS: [
    'TDF/3TC/DTG',
    'TDF/3TC/EFV',
    'AZT/3TC/NVP',
    'AZT/3TC/EFV',
    'ABC/3TC/DTG',
    'ABC/3TC/EFV',
    'TDF/FTC/DTG',
    'Other',
  ] as const,

  // Appointment types
  APPOINTMENT_TYPES: [
    { label: 'Drug Pickup', value: 'drug_pickup' },
    { label: 'Viral Load Test', value: 'viral_load' },
    { label: 'Clinical Review', value: 'clinical_review' },
    { label: 'Counseling', value: 'counseling' },
  ] as const,

  // ART Status options
  ART_STATUSES: [
    { label: 'Active', value: 'active' },
    { label: 'Defaulter', value: 'defaulter' },
    { label: 'Lost to Follow-up', value: 'lost_to_follow_up' },
    { label: 'Transferred Out', value: 'transferred' },
    { label: 'Deceased', value: 'deceased' },
  ] as const,

  // Gender options
  GENDERS: [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
  ] as const,

  // Viral load threshold (copies/ml)
  VIRAL_LOAD_SUPPRESSED_THRESHOLD: 1000,
};
