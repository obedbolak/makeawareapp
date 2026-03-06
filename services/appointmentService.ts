import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';
import type { Appointment, AppointmentCreateInput } from '@/types/appointment';

export const appointmentService = {
  // Get all appointments
  async getAll(params?: {
    status?: string;
    date?: string;
    patientId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ appointments: Appointment[]; total: number }> {
    const response = await api.get(API_ENDPOINTS.APPOINTMENTS.LIST, { params });
    return response.data;
  },

  // Get single appointment
  async getById(id: string): Promise<Appointment> {
    const response = await api.get(API_ENDPOINTS.APPOINTMENTS.DETAIL(id));
    return response.data;
  },

  // Create appointment
  async create(data: AppointmentCreateInput): Promise<Appointment> {
    const response = await api.post(API_ENDPOINTS.APPOINTMENTS.CREATE, data);
    return response.data;
  },

  // Update appointment
  async update(id: string, data: Partial<AppointmentCreateInput>): Promise<Appointment> {
    const response = await api.put(API_ENDPOINTS.APPOINTMENTS.UPDATE(id), data);
    return response.data;
  },

  // Update status
  async updateStatus(id: string, status: Appointment['status']): Promise<Appointment> {
    const response = await api.put(API_ENDPOINTS.APPOINTMENTS.UPDATE(id), {
      status,
    });
    return response.data;
  },

  // Delete appointment
  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(API_ENDPOINTS.APPOINTMENTS.DELETE(id));
    return response.data;
  },

  // Get upcoming appointments
  async getUpcoming(days: number = 7): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/upcoming`, {
      params: { days },
    });
    return response.data;
  },

  // Get today's appointments
  async getToday(): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/today`);
    return response.data;
  },

  // Get appointments needing reminders
  async getNeedingReminder(): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/needs-reminder`);
    return response.data;
  },
};
