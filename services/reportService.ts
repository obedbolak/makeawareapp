import api from './api';
import { API_ENDPOINTS } from '@/utils/constants';

export interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  defaulters: number;
  lostToFollowUp: number;
  todayAppointments: number;
  missedAppointments: number;
  pendingReminders: number;
  smsSentThisMonth: number;
}

export interface PatientReport {
  totalRegistered: number;
  newThisMonth: number;
  byStatus: Record<string, number>;
  byGender: Record<string, number>;
  byRegimen: Record<string, number>;
}

export interface AdherenceReport {
  overallAdherence: number;
  suppressedCount: number;
  unsuppressedCount: number;
  noViralLoadCount: number;
  monthlyTrend: {
    month: string;
    adherenceRate: number;
  }[];
}

export const reportService = {
  // Get dashboard overview stats
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await api.get(API_ENDPOINTS.REPORTS.DASHBOARD);
    return response.data;
  },

  // Get patient report
  async getPatientReport(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<PatientReport> {
    const response = await api.get(API_ENDPOINTS.REPORTS.PATIENTS, { params });
    return response.data;
  },

  // Get adherence report
  async getAdherenceReport(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<AdherenceReport> {
    const response = await api.get(API_ENDPOINTS.REPORTS.ADHERENCE, { params });
    return response.data;
  },

  // Export report as CSV (returns download URL)
  async exportReport(
    type: 'patients' | 'appointments' | 'adherence',
    params?: { startDate?: string; endDate?: string }
  ): Promise<{ url: string }> {
    const response = await api.get(`/reports/export/${type}`, { params });
    return response.data;
  },
};
