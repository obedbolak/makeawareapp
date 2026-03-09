// hooks/usePatients.ts
import { useEffect, useCallback } from 'react';
import { usePatientStore } from '@/stores/patientStore';
import { socketService } from '@/services/socketService';
import { patientDB } from '@/db/patientDB';
import { patientService } from '@/services/patientService';
import type { Patient, PatientCreateInput } from '@/types/patient';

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
    handlePatientCreated,
    handlePatientUpdated,
    handlePatientDeleted,
  } = usePatientStore();

  // ============ SYNC FROM SERVER ON MOUNT ============
  useEffect(() => {
    const syncFromServer = async () => {
      console.log('🔄 Syncing patients from server...');

      try {
        const response = await patientService.getAll({ limit: 100 });
        console.log('📥 Got', response.patients?.length || 0, 'patients from server');

        if (response.patients && response.patients.length > 0) {
          for (const patient of response.patients) {
            try {
              await patientDB.upsert(patient);
            } catch (err) {
              console.error('Failed to upsert patient:', err);
            }
          }
          console.log('💾 Saved to local SQLite');

          await loadPatients();
          await loadCounts();
          console.log('✅ Sync complete');
        }
      } catch (error: any) {
        console.error('❌ Sync failed:', error.message);
        await loadPatients();
        await loadCounts();
      }
    };

    syncFromServer();
  }, [loadPatients, loadCounts]);

  // ============ SOCKET.IO LISTENERS ============
  useEffect(() => {
    const unsubCreate = socketService.on('patient:created', async (patient: Patient) => {
      console.log('👤 Socket: patient:created', patient.fullName);
      try {
        // Check if already exists (to avoid duplicate insert)
        const existing = await patientDB.getById(patient.id);
        if (existing) {
          console.log('⏭️ Patient already exists locally, skipping');
          return;
        }

        await patientDB.upsert(patient);
        handlePatientCreated(patient);
      } catch (error) {
        console.error('Failed to handle patient:created:', error);
      }
    });

    const unsubUpdate = socketService.on('patient:updated', async (patient: Patient) => {
      console.log('👤 Socket: patient:updated', patient.fullName);
      try {
        await patientDB.upsert(patient);
        handlePatientUpdated(patient);
      } catch (error) {
        console.error('Failed to handle patient:updated:', error);
      }
    });

    const unsubDelete = socketService.on('patient:deleted', async (patientId: string) => {
      console.log('👤 Socket: patient:deleted', patientId);
      try {
        await patientDB.delete(patientId);
        handlePatientDeleted(patientId);
      } catch (error) {
        console.error('Failed to handle patient:deleted:', error);
      }
    });

    return () => {
      unsubCreate();
      unsubUpdate();
      unsubDelete();
    };
  }, [handlePatientCreated, handlePatientUpdated, handlePatientDeleted]);

  // Search
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery]
  );

  // Filter
  const handleFilter = useCallback(
    (status: string | null) => {
      setStatusFilter(status);
    },
    [setStatusFilter]
  );

  // Add - API creates, socket handles local DB
  const handleAdd = useCallback(
    async (input: PatientCreateInput) => {
      try {
        const patient = await patientService.create(input);

        // Save to local DB immediately (socket might be delayed)
        try {
          await patientDB.upsert(patient);
        } catch (dbError) {
          // Ignore if already exists (socket might have been faster)
          console.log('Local DB update handled by socket or already exists');
        }

        handlePatientCreated(patient);
        return patient;
      } catch (error: any) {
        console.warn('API failed, creating locally:', error.message);
        return await addPatient(input);
      }
    },
    [addPatient, handlePatientCreated]
  );

  // Update
  const handleUpdate = useCallback(
    async (id: string, updates: Partial<PatientCreateInput>) => {
      try {
        const patient = await patientService.update(id, updates);

        try {
          await patientDB.upsert(patient);
        } catch (dbError) {
          console.log('Local DB update handled by socket');
        }

        handlePatientUpdated(patient);
        return patient;
      } catch (error: any) {
        console.warn('API failed, updating locally:', error.message);
        await updatePatient(id, updates);
      }
    },
    [updatePatient, handlePatientUpdated]
  );

  // Update status
  const handleUpdateStatus = useCallback(
    async (id: string, status: Patient['artStatus']) => {
      try {
        const patient = await patientService.updateStatus(id, status);

        try {
          await patientDB.upsert(patient);
        } catch (dbError) {
          console.log('Local DB update handled by socket');
        }

        handlePatientUpdated(patient);
      } catch (error: any) {
        console.warn('API failed, updating locally:', error.message);
        await updatePatientStatus(id, status);
      }
    },
    [updatePatientStatus, handlePatientUpdated]
  );

  // Delete
  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await patientService.delete(id);
        await patientDB.delete(id);
        handlePatientDeleted(id);
        return true;
      } catch (error: any) {
        console.warn('API failed, deleting locally:', error.message);
        await deletePatient(id);
        return true;
      }
    },
    [deletePatient, handlePatientDeleted]
  );

  // Refresh
  const handleRefresh = useCallback(async () => {
    console.log('🔄 Manual refresh...');
    try {
      const response = await patientService.getAll({ limit: 100 });
      if (response.patients) {
        for (const patient of response.patients) {
          try {
            await patientDB.upsert(patient);
          } catch (err) {
            // Ignore individual upsert errors
          }
        }
      }
    } catch (error: any) {
      console.error('Refresh failed:', error.message);
    }
    await refreshAll();
  }, [refreshAll]);

  return {
    patients,
    selectedPatient,
    counts,
    isLoading,
    searchQuery,
    statusFilter,
    search: handleSearch,
    filter: handleFilter,
    add: handleAdd,
    update: handleUpdate,
    updateStatus: handleUpdateStatus,
    remove: handleDelete,
    select: selectPatient,
    clearSelection,
    refresh: handleRefresh,
  };
}
