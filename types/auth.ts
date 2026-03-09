// Roles returned from API (lowercase)
export type UserRole = 'patient' | 'data_clerk' | 'clinician' | 'admin';

// Roles sent for registration (uppercase - what backend expects)
export type RegisterRole = 'PATIENT' | 'DATA_CLERK' | 'CLINICIAN' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone?: string | null;
  artNumber?: string | null;
  dateOfBirth?: string | null;
  createdAt?: string;
  lastLoginAt?: string | null;
}

// Updated: Login with email OR phone
export interface LoginRequest {
  identifier: string; // Can be email or phone number
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    refreshToken: string;
    user: User;
  };
}

export interface RegisterRequest {
  fullName: string;
  email?: string; // Optional - can register with phone instead
  phone?: string; // Optional - can register with email instead
  password: string;
  role: RegisterRole;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: User;
}
