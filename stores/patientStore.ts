// stores/patientStore.ts
import { create } from 'zustand';
import { patientDB } from '@/db/patientDB';
import type { Patient, PatientCreateInput } from '@/types/patient';

interface PatientState {
  // Data
  patients: Patient[];
  selectedPatient: Patient | null;
  counts: Record<string, number>;

  // UI state
  isLoading: boolean;
  searchQuery: string;
  statusFilter: string | null;

  // Search & filter
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string | null) => void;

  // CRUD operations
  loadPatients: () => Promise<void>;
  loadCounts: () => Promise<void>;
  addPatient: (input: PatientCreateInput) => Promise<Patient>;
  updatePatient: (id: string, updates: Partial<PatientCreateInput>) => Promise<void>;
  updatePatientStatus: (id: string, status: Patient['artStatus']) => Promise<void>;
  deletePatient: (id: string) => Promise<void>;

  // Selection
  selectPatient: (id: string) => Promise<void>;
  clearSelection: () => void;

  // Refresh
  refreshAll: () => Promise<void>;

  // Real-time handlers (for socket updates)
  handlePatientCreated: (patient: Patient) => void;
  handlePatientUpdated: (patient: Patient) => void;
  handlePatientDeleted: (patientId: string) => void;
}

export const usePatientStore = create<PatientState>((set, get) => ({
  // Initial state
  patients: [],
  selectedPatient: null,
  counts: {
    active: 0,
    defaulter: 0,
    lost_to_follow_up: 0,
    transferred: 0,
    deceased: 0,
    total: 0,
  },
  isLoading: false,
  searchQuery: '',
  statusFilter: null,

  // Search & filter setters
  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().loadPatients();
  },

  setStatusFilter: (status) => {
    set({ statusFilter: status });
    get().loadPatients();
  },

  // Load patients with current filters
  loadPatients: async () => {
    set({ isLoading: true });
    try {
      const { searchQuery, statusFilter } = get();
      const patients = await patientDB.getAll({
        search: searchQuery || undefined,
        status: statusFilter || undefined,
      });
      set({ patients, isLoading: false });
    } catch (error) {
      console.error('Failed to load patients:', error);
      set({ isLoading: false });
    }
  },

  // Load status counts for dashboard
  loadCounts: async () => {
    try {
      const counts = await patientDB.getCountByStatus();
      set({ counts });
    } catch (error) {
      console.error('Failed to load counts:', error);
    }
  },

  // Add new patient (local only - used as fallback)
  addPatient: async (input) => {
    set({ isLoading: true });
    try {
      const patient = await patientDB.create(input);
      const { patients } = get();
      set({
        patients: [patient, ...patients],
        isLoading: false,
      });
      get().loadCounts();
      return patient;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update existing patient (local only - used as fallback)
  updatePatient: async (id, updates) => {
    set({ isLoading: true });
    try {
      const updated = await patientDB.update(id, updates);
      if (updated) {
        const { patients, selectedPatient } = get();
        set({
          patients: patients.map((p) => (p.id === id ? updated : p)),
          selectedPatient: selectedPatient?.id === id ? updated : selectedPatient,
          isLoading: false,
        });
      }
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  // Update patient ART status (local only - used as fallback)
  updatePatientStatus: async (id, status) => {
    try {
      await patientDB.updateStatus(id, status);
      const { patients, selectedPatient } = get();
      set({
        patients: patients.map((p) => (p.id === id ? { ...p, artStatus: status } : p)),
        selectedPatient:
          selectedPatient?.id === id ? { ...selectedPatient, artStatus: status } : selectedPatient,
      });
      get().loadCounts();
    } catch (error) {
      throw error;
    }
  },

  // Delete patient (local only - used as fallback)
  deletePatient: async (id) => {
    try {
      await patientDB.delete(id);
      const { patients, selectedPatient } = get();
      set({
        patients: patients.filter((p) => p.id !== id),
        selectedPatient: selectedPatient?.id === id ? null : selectedPatient,
      });
      get().loadCounts();
    } catch (error) {
      throw error;
    }
  },

  // Select a patient (for detail view)
  selectPatient: async (id) => {
    try {
      const patient = await patientDB.getById(id);
      set({ selectedPatient: patient });
    } catch (error) {
      console.error('Failed to select patient:', error);
    }
  },

  // Clear selection
  clearSelection: () => set({ selectedPatient: null }),

  // Refresh everything
  refreshAll: async () => {
    await Promise.all([get().loadPatients(), get().loadCounts()]);
  },

  // ============ REAL-TIME HANDLERS ============

  // Handle patient created (from socket)
  handlePatientCreated: (patient: Patient) => {
    const { patients, statusFilter, searchQuery } = get();

    // Check if patient matches current filters
    const matchesStatus = !statusFilter || patient.artStatus === statusFilter;
    const matchesSearch =
      !searchQuery ||
      patient.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.uniqueCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery);

    if (matchesStatus && matchesSearch) {
      // Check if already exists (avoid duplicates)
      const exists = patients.some((p) => p.id === patient.id);
      if (!exists) {
        set({ patients: [patient, ...patients] });
      }
    }

    // Always update counts
    get().loadCounts();
  },

  // Handle patient updated (from socket)
  handlePatientUpdated: (patient: Patient) => {
    const { patients, selectedPatient, statusFilter, searchQuery } = get();

    // Check if patient matches current filters
    const matchesStatus = !statusFilter || patient.artStatus === statusFilter;
    const matchesSearch =
      !searchQuery ||
      patient.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.uniqueCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery);

    let updatedPatients = patients;

    if (matchesStatus && matchesSearch) {
      // Update or add
      const exists = patients.some((p) => p.id === patient.id);
      if (exists) {
        updatedPatients = patients.map((p) => (p.id === patient.id ? patient : p));
      } else {
        updatedPatients = [patient, ...patients];
      }
    } else {
      // Remove if no longer matches filters
      updatedPatients = patients.filter((p) => p.id !== patient.id);
    }

    set({
      patients: updatedPatients,
      selectedPatient: selectedPatient?.id === patient.id ? patient : selectedPatient,
    });

    // Update counts (status may have changed)
    get().loadCounts();
  },

  // Handle patient deleted (from socket)
  handlePatientDeleted: (patientId: string) => {
    const { patients, selectedPatient } = get();

    set({
      patients: patients.filter((p) => p.id !== patientId),
      selectedPatient: selectedPatient?.id === patientId ? null : selectedPatient,
    });

    get().loadCounts();
  },
}));
