export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  type: 'drug_pickup' | 'viral_load' | 'clinical_review' | 'counseling';
  scheduledDate: string;
  status: 'scheduled' | 'completed' | 'missed' | 'cancelled';
  reminderSent: boolean;
  notes?: string;
  createdAt: string;
}

export interface AppointmentCreateInput {
  patientId: string;
  patientName: string;
  type: Appointment['type'];
  scheduledDate: string;
  notes?: string;
}
