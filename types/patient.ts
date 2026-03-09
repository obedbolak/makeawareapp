export interface Patient {
  id: string;
  uniqueCode: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  phone: string;
  alternatePhone?: string;
  address?: string;
  artStartDate: string;
  currentRegimen: string;
  artStatus: 'active' | 'defaulter' | 'lost_to_follow_up' | 'transferred' | 'deceased';
  lastViralLoad?: ViralLoadResult;
  nextAppointmentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ViralLoadResult {
  date: string;
  result: number;
  status: 'suppressed' | 'unsuppressed';
}

export interface PatientCreateInput {
  fullName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'MALE' | 'FEMALE';
  phone: string;
  alternatePhone?: string;
  address?: string;
  artStartDate: string;
  currentRegimen: string;
  // Optional credentials for patient login
  email?: string;
  password?: string;
}

// Response includes credentials when patient is created
export interface PatientCreateResponse extends Patient {
  credentials?: {
    userId: string;
    artNumber: string;
    loginIdentifier: string; // email or phone
    loginMethod: 'email' | 'phone';
    temporaryPassword?: string; // Only if auto-generated
  };
}
