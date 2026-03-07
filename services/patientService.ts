// services/patientService.ts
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

    // Handle both: { data: { patients } } or { patients }
    const data = response.data.data || response.data;

    return {
      patients: data.patients || [],
      total: data.total || 0,
    };
  },

  // Get single patient
  async getById(id: string): Promise<Patient> {
    const response = await api.get(API_ENDPOINTS.PATIENTS.DETAIL(id));
    return response.data.data || response.data;
  },

  // Create patient
  async create(data: PatientCreateInput): Promise<Patient> {
    const response = await api.post(API_ENDPOINTS.PATIENTS.CREATE, data);
    return response.data.data || response.data;
  },

  // Update patient
  async update(id: string, data: Partial<PatientCreateInput>): Promise<Patient> {
    const response = await api.put(API_ENDPOINTS.PATIENTS.UPDATE(id), data);
    return response.data.data || response.data;
  },

  // Update status
  async updateStatus(id: string, status: Patient['artStatus']): Promise<Patient> {
    const response = await api.put(API_ENDPOINTS.PATIENTS.UPDATE(id), {
      artStatus: status,
    });
    return response.data.data || response.data;
  },

  // Delete patient
  async delete(id: string): Promise<{ message: string }> {
    const response = await api.delete(API_ENDPOINTS.PATIENTS.DELETE(id));
    return response.data.data || response.data;
  },

  // Search patients
  async search(query: string): Promise<Patient[]> {
    const response = await api.get(API_ENDPOINTS.PATIENTS.LIST, {
      params: { search: query },
    });
    const data = response.data.data || response.data;
    return data.patients || [];
  },

  // Get patients by status
  async getByStatus(status: Patient['artStatus']): Promise<Patient[]> {
    const response = await api.get(API_ENDPOINTS.PATIENTS.LIST, {
      params: { status },
    });
    const data = response.data.data || response.data;
    return data.patients || [];
  },

  // Get defaulters
  async getDefaulters(): Promise<Patient[]> {
    const response = await api.get(`${API_ENDPOINTS.PATIENTS.LIST}/defaulters`);
    const data = response.data.data || response.data;
    return data.patients || data || [];
  },

  // Get stats
  async getStats(): Promise<{
    total: number;
    active: number;
    defaulters: number;
    newThisMonth: number;
  }> {
    const response = await api.get(`${API_ENDPOINTS.PATIENTS.LIST}/stats`);
    return response.data.data || response.data;
  },
};
