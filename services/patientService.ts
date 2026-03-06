import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';
import type { Patient, PatientCreateInput } from '@/types/patient';

export const patientService = {
  // Get all patients
  async getAll(params?: {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ patients: Patient[]; total: number }> {
    const response = await api.get(API_ENDPOINTS.PATIENTS.LIST, { params });
    return response.data;
  },

  // Get single patient
  async getById(id: string): Promise<Patient> {
    const response = await api.get(API_ENDPOINTS.PATIENTS.DETAIL(id));
    return response.data;
  },

  // Create patient
  async create(data: PatientCreateInput): Promise<Patient> {
    const response = await api.post(API_ENDPOINTS.PATIENTS.CREATE, data);
    return response.data;
  },

  // Update patient
  async update(id: string, data: Partial<PatientCreateInput>): Promise<Patient> {
    const response = await api.put(API_ENDPOINTS.PATIENTS.UPDATE(id), data);
    return response.data;
  },

  // Delete patient
  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(API_ENDPOINTS.PATIENTS.DELETE(id));
    return response.data;
  },

  // Update ART status
  async updateStatus(id: string, status: Patient['artStatus']): Promise<Patient> {
    const response = await api.put(API_ENDPOINTS.PATIENTS.UPDATE(id), {
      artStatus: status,
    });
    return response.data;
  },

  // Get patient stats
  async getStats(): Promise<Record<string, number>> {
    const response = await api.get(`${API_ENDPOINTS.PATIENTS.LIST}/stats`);
    return response.data;
  },
};
