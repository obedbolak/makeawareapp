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
}
