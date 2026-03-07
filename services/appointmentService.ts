import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';
import type { Appointment, AppointmentCreateInput } from '@/types/appointment';

const normalize = (a: any): Appointment => ({
  ...a,
  type: a.type?.toLowerCase() as Appointment['type'],
  status: a.status?.toLowerCase() as Appointment['status'],
});

const serialize = (data: Partial<AppointmentCreateInput>) => ({
  ...data,
  ...(data.type && { type: data.type.toUpperCase() }),
});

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
    const payload = response.data.data; // ← unwrap here
    return {
      appointments: (payload.appointments ?? payload).map(normalize),
      total: payload.total ?? payload.appointments?.length ?? 0,
    };
  },

  // Get single appointment
  async getById(id: string): Promise<Appointment> {
    const response = await api.get(API_ENDPOINTS.APPOINTMENTS.DETAIL(id));
    return response.data;
  },

  // Create appointment
  async create(data: AppointmentCreateInput): Promise<Appointment> {
    const payload = {
      ...data,
      type: data.type.toUpperCase(), // 'viral_load' → 'VIRAL_LOAD'
    };
    const response = await api.post(API_ENDPOINTS.APPOINTMENTS.CREATE, payload);
    return response.data;
  },

  async update(id: string, data: Partial<AppointmentCreateInput>): Promise<Appointment> {
    const response = await api.put(API_ENDPOINTS.APPOINTMENTS.UPDATE(id), serialize(data));
    return normalize(response.data.data); // ← unwrap here
  },

  async updateStatus(id: string, status: Appointment['status']): Promise<Appointment> {
    const response = await api.put(API_ENDPOINTS.APPOINTMENTS.UPDATE(id), {
      status: status.toUpperCase(),
    });
    return normalize(response.data.data); // ← unwrap here
  },

  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(API_ENDPOINTS.APPOINTMENTS.DELETE(id));
    return response.data.data; // ← unwrap here
  },

  async getUpcoming(days: number = 7): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/upcoming`, {
      params: { days },
    });
    const payload = response.data.data; // ← unwrap here
    const raw = Array.isArray(payload) ? payload : (payload.appointments ?? []);
    return raw.map(normalize);
  },

  async getToday(): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/today`);
    const payload = response.data.data; // ← unwrap here
    const raw = Array.isArray(payload) ? payload : (payload.appointments ?? []);
    return raw.map(normalize);
  },

  async getNeedingReminder(): Promise<Appointment[]> {
    const response = await api.get(`${API_ENDPOINTS.APPOINTMENTS.LIST}/needs-reminder`);
    const payload = response.data.data; // ← unwrap here
    const raw = Array.isArray(payload) ? payload : (payload.appointments ?? []);
    return raw.map(normalize);
  },
};
