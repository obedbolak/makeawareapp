import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';
import type { Reminder, ReminderCreateInput } from '@/types/reminder';

export const reminderService = {
  // Get all reminders
  async getAll(params?: {
    status?: string;
    type?: string;
    patientId?: string;
    page?: number;
    limit?: number;
  }): Promise<{ reminders: Reminder[]; total: number }> {
    const response = await api.get(API_ENDPOINTS.REMINDERS.LIST, { params });
    return response.data;
  },

  // Send a reminder (SMS)
  async send(data: ReminderCreateInput): Promise<Reminder> {
    const response = await api.post(API_ENDPOINTS.REMINDERS.SEND, data);
    return response.data;
  },

  // Send bulk reminders
  async sendBulk(reminders: ReminderCreateInput[]): Promise<{ sent: number; failed: number }> {
    const response = await api.post(`${API_ENDPOINTS.REMINDERS.SEND}/bulk`, {
      reminders,
    });
    return response.data;
  },

  // Get SMS history
  async getHistory(params?: {
    patientId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Reminder[]> {
    const response = await api.get(API_ENDPOINTS.REMINDERS.HISTORY, { params });
    return response.data;
  },

  // Retry a failed reminder
  async retry(id: string): Promise<Reminder> {
    const response = await api.post(`${API_ENDPOINTS.REMINDERS.SEND}/${id}/retry`);
    return response.data;
  },

  // Get reminder stats
  async getStats(): Promise<Record<string, number>> {
    const response = await api.get(`${API_ENDPOINTS.REMINDERS.LIST}/stats`);
    return response.data;
  },
};
