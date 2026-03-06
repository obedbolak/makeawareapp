// Roles returned from API (lowercase)
export type UserRole = 'patient' | 'data_clerk' | 'clinician' | 'admin';

// Roles sent for registration (uppercase - what backend expects)
export type RegisterRole = 'PATIENT' | 'DATA_CLERK' | 'CLINICIAN' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole; // lowercase from API
  phone?: string | null;
  artNumber?: string | null;
  dateOfBirth?: string | null;
  createdAt?: string;
  lastLoginAt?: string | null;
}

export interface LoginRequest {
  email: string;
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
  email: string;
  password: string;
  role: RegisterRole; // uppercase for API
  phone?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: User;
}
