// ==================
// Email
// ==================
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// ==================
// Phone (Ghana: 0XX XXX XXXX or +233 XX XXX XXXX)
// ==================
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return (
    (cleaned.length === 10 && cleaned.startsWith('0')) ||
    (cleaned.length === 12 && cleaned.startsWith('233'))
  );
}

// ==================
// Email OR Phone (for login identifier)
// ==================
export function isValidEmailOrPhone(value: string): boolean {
  return isValidEmail(value) || isValidPhone(value);
}

// ==================
// Password (min 6 chars)
// ==================
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

// ==================
// Name (min 2 chars)
// ==================
export function isValidName(name: string): boolean {
  return name.trim().length >= 2;
}

// ==================
// Date of Birth (not future, not before 1900)
// ==================
export function isValidDOB(date: string): boolean {
  const d = new Date(date);
  return !isNaN(d.getTime()) && d < new Date() && d > new Date('1900-01-01');
}

// ==================
// Date (not in past for appointments)
// ==================
export function isValidFutureDate(date: string): boolean {
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !isNaN(d.getTime()) && d >= today;
}

// ==================
// Generic required
// ==================
export function isRequired(value: string): boolean {
  return value.trim().length > 0;
}

// ==================
// Error Messages
// ==================
export const errorMessages = {
  required: 'This field is required',
  invalidEmail: 'Please enter a valid email address',
  invalidPhone: 'Please enter a valid Ghana phone number (e.g. 024 XXX XXXX)',
  invalidEmailOrPhone: 'Please enter a valid email or phone number',
  invalidPassword: 'Password must be at least 6 characters',
  passwordMismatch: 'Passwords do not match',
  invalidName: 'Name must be at least 2 characters',
  invalidDOB: 'Please enter a valid date of birth',
  invalidFutureDate: 'Date must be today or in the future',
};

// ==================
// Form Validator Helper
// ==================
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

/**
 * Login form - accepts email OR phone as identifier
 */
export function validateLoginForm(identifier: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isRequired(identifier)) {
    errors.identifier = errorMessages.required;
  } else if (!isValidEmailOrPhone(identifier)) {
    errors.identifier = errorMessages.invalidEmailOrPhone;
  }

  if (!isRequired(password)) {
    errors.password = errorMessages.required;
  } else if (!isValidPassword(password)) {
    errors.password = errorMessages.invalidPassword;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

/**
 * Register form - requires email or phone
 */
export function validateRegisterForm(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
  phone?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isRequired(fullName)) {
    errors.fullName = errorMessages.required;
  } else if (!isValidName(fullName)) {
    errors.fullName = errorMessages.invalidName;
  }

  // Require at least email OR phone
  const hasEmail = isRequired(email);
  const hasPhone = phone && isRequired(phone);

  if (!hasEmail && !hasPhone) {
    errors.email = 'Email or phone number is required';
  } else {
    if (hasEmail && !isValidEmail(email)) {
      errors.email = errorMessages.invalidEmail;
    }
    if (hasPhone && !isValidPhone(phone!)) {
      errors.phone = errorMessages.invalidPhone;
    }
  }

  if (!isRequired(password)) {
    errors.password = errorMessages.required;
  } else if (!isValidPassword(password)) {
    errors.password = errorMessages.invalidPassword;
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = errorMessages.passwordMismatch;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

/**
 * Patient form - with optional credentials
 */
export function validatePatientForm(data: {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  artStartDate: string;
  currentRegimen: string;
  email?: string;
  password?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  // Required fields
  if (!isRequired(data.fullName)) {
    errors.fullName = errorMessages.required;
  } else if (!isValidName(data.fullName)) {
    errors.fullName = errorMessages.invalidName;
  }

  if (!isRequired(data.dateOfBirth)) {
    errors.dateOfBirth = errorMessages.required;
  } else if (!isValidDOB(data.dateOfBirth)) {
    errors.dateOfBirth = errorMessages.invalidDOB;
  }

  if (!isRequired(data.phone)) {
    errors.phone = errorMessages.required;
  } else if (!isValidPhone(data.phone)) {
    errors.phone = errorMessages.invalidPhone;
  }

  if (!isRequired(data.artStartDate)) {
    errors.artStartDate = errorMessages.required;
  }

  if (!isRequired(data.currentRegimen)) {
    errors.currentRegimen = errorMessages.required;
  }

  // Optional credentials - only validate if provided
  if (data.email && data.email.trim() !== '' && !isValidEmail(data.email)) {
    errors.email = errorMessages.invalidEmail;
  }

  if (data.password && data.password.trim() !== '' && !isValidPassword(data.password)) {
    errors.password = errorMessages.invalidPassword;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

/**
 * Appointment form
 */
export function validateAppointmentForm(data: {
  patientId: string;
  type: string;
  scheduledDate: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isRequired(data.patientId)) {
    errors.patientId = 'Please select a patient';
  }

  if (!isRequired(data.type)) {
    errors.type = 'Please select appointment type';
  }

  if (!isRequired(data.scheduledDate)) {
    errors.scheduledDate = errorMessages.required;
  } else if (!isValidFutureDate(data.scheduledDate)) {
    errors.scheduledDate = errorMessages.invalidFutureDate;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
