import { useEffect, useCallback } from 'react';
import { usePatientStore } from '@/stores/patientStore';
import type { PatientCreateInput } from '@/types/patient';

export function usePatients() {
  const {
    patients,
    selectedPatient,
    counts,
    isLoading,
    searchQuery,
    statusFilter,
    setSearchQuery,
    setStatusFilter,
    loadPatients,
    loadCounts,
    addPatient,
    updatePatient,
    updatePatientStatus,
    deletePatient,
    selectPatient,
    clearSelection,
    refreshAll,
  } = usePatientStore();

  // Load patients on mount
  useEffect(() => {
    loadPatients();
    loadCounts();
  }, []);

  // Search with debounce-friendly setter
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery]
  );

  // Filter by status
  const handleFilter = useCallback(
    (status: string | null) => {
      setStatusFilter(status);
    },
    [setStatusFilter]
  );

  // Add patient
  const handleAdd = useCallback(
    async (input: PatientCreateInput) => {
      try {
        const patient = await addPatient(input);
        return patient;
      } catch (error) {
        throw error;
      }
    },
    [addPatient]
  );

  // Delete with confirmation handled by caller
  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deletePatient(id);
        return true;
      } catch (error) {
        throw error;
      }
    },
    [deletePatient]
  );

  // Refresh
  const handleRefresh = useCallback(async () => {
    await refreshAll();
  }, [refreshAll]);

  return {
    // Data
    patients,
    selectedPatient,
    counts,

    // UI state
    isLoading,
    searchQuery,
    statusFilter,

    // Actions
    search: handleSearch,
    filter: handleFilter,
    add: handleAdd,
    update: updatePatient,
    updateStatus: updatePatientStatus,
    remove: handleDelete,
    select: selectPatient,
    clearSelection,
    refresh: handleRefresh,
  };
}
