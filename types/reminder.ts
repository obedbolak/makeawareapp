export interface Reminder {
  id: string;
  patientId: string;
  appointmentId?: string;
  phone: string;
  message: string;
  type: 'appointment' | 'drug_pickup' | 'adherence' | 'custom';
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  scheduledAt: string;
  sentAt?: string;
  createdAt: string;
}

export interface ReminderCreateInput {
  patientId: string;
  appointmentId?: string;
  phone: string;
  message: string;
  type: Reminder['type'];
  scheduledAt: string;
}
