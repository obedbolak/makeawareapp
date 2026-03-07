// hooks/useAppointments.ts
import { useEffect, useState, useCallback } from 'react';
import { appointmentDB } from '@/db/appointmentDB';
import { socketService } from '@/services/socketService';
import { useAuthStore } from '@/stores/authStore';
import type { Appointment, AppointmentCreateInput } from '@/types/appointment';

export function useAppointments(options?: { patientId?: string; autoSubscribe?: boolean }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [upcoming, setUpcoming] = useState<Appointment[]>([]);
  const [today, setToday] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({
    scheduled: 0,
    completed: 0,
    missed: 0,
    cancelled: 0,
    total: 0,
  });

  // Get patient ID from auth store if user is a patient
  const { patientId: authPatientId, user } = useAuthStore();
  const effectivePatientId =
    options?.patientId || (user?.role === 'patient' ? authPatientId : undefined);

  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Try to fetch from API first
      const { appointmentService } = await import('@/services/appointmentService');
      const { appointments: remote } = await appointmentService.getAll({
        patientId: effectivePatientId || undefined,
      });

      // 2. Save each to local SQLite (upsert)
      await Promise.all(remote.map((a) => appointmentDB.upsert(a)));

      // 3. Now read from local DB (or just use remote directly)
      setAppointments(remote);
    } catch (error) {
      console.error('API fetch failed, falling back to local DB:', error);
      // Fallback to local DB if offline
      const data = await appointmentDB.getAll({
        patientId: effectivePatientId || undefined,
      });
      setAppointments(data);
    } finally {
      setIsLoading(false);
    }
  }, [effectivePatientId]);

  const loadUpcoming = useCallback(
    async (days: number = 7) => {
      try {
        const { appointmentService } = await import('@/services/appointmentService');
        const remote = await appointmentService.getUpcoming(days);
        const filtered = effectivePatientId
          ? remote.filter((a) => a.patientId === effectivePatientId)
          : remote;
        setUpcoming(filtered);
      } catch (error) {
        console.error('Failed to load upcoming:', error);
      }
    },
    [effectivePatientId]
  );

  const loadToday = useCallback(async () => {
    try {
      const { appointmentService } = await import('@/services/appointmentService');
      const remote = await appointmentService.getToday();
      const filtered = effectivePatientId
        ? remote.filter((a) => a.patientId === effectivePatientId)
        : remote;
      setToday(filtered);
    } catch (error) {
      console.error('Failed to load today:', error);
    }
  }, [effectivePatientId]);

  // Load counts
  const loadCounts = useCallback(async () => {
    try {
      const data = await appointmentDB.getCountByStatus();
      setCounts(data);
    } catch (error) {
      console.error('Failed to load counts:', error);
    }
  }, []);

  // Refresh all data
  const refresh = useCallback(async () => {
    await Promise.all([loadAppointments(), loadUpcoming(), loadToday(), loadCounts()]);
  }, [loadAppointments, loadUpcoming, loadToday, loadCounts]);

  // ============ SOCKET.IO REAL-TIME LISTENERS ============
  useEffect(() => {
    // Handle new appointment
    const unsubCreate = socketService.on('appointment:created', async (appointment) => {
      console.log('📅 Real-time: New appointment received', appointment.id);

      // If filtering by patientId, only process if it matches
      if (effectivePatientId && appointment.patientId !== effectivePatientId) {
        return;
      }

      try {
        // Save to local SQLite
        await appointmentDB.upsert(appointment);

        // Update state
        setAppointments((prev) => {
          const exists = prev.some((a) => a.id === appointment.id);
          if (exists) return prev;
          return [appointment, ...prev].sort(
            (a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime()
          );
        });

        // Refresh counts and upcoming
        await loadCounts();
        await loadUpcoming();
        await loadToday();
      } catch (error) {
        console.error('Failed to save real-time appointment:', error);
      }
    });

    // Handle updated appointment
    const unsubUpdate = socketService.on('appointment:updated', async (appointment) => {
      console.log('📅 Real-time: Appointment updated', appointment.id);

      try {
        await appointmentDB.upsert(appointment);

        setAppointments((prev) => prev.map((a) => (a.id === appointment.id ? appointment : a)));

        await loadCounts();
        await loadUpcoming();
        await loadToday();
      } catch (error) {
        console.error('Failed to update real-time appointment:', error);
      }
    });

    // Handle deleted appointment
    const unsubDelete = socketService.on('appointment:deleted', async (appointmentId) => {
      console.log('📅 Real-time: Appointment deleted', appointmentId);

      try {
        await appointmentDB.delete(appointmentId);
        setAppointments((prev) => prev.filter((a) => a.id !== appointmentId));
        await loadCounts();
        await loadUpcoming();
        await loadToday();
      } catch (error) {
        console.error('Failed to delete real-time appointment:', error);
      }
    });

    // Handle appointment reminder notification
    const unsubReminder = socketService.on('appointment:reminder', (data) => {
      console.log('🔔 Appointment reminder:', data.message);
      // TODO: Show local notification
    });

    // Cleanup on unmount
    return () => {
      unsubCreate();
      unsubUpdate();
      unsubDelete();
      unsubReminder();
    };
  }, [effectivePatientId, loadCounts, loadUpcoming, loadToday]);

  // Subscribe to specific patient if autoSubscribe is enabled (for staff)
  useEffect(() => {
    if (options?.autoSubscribe && options?.patientId) {
      socketService.subscribeToPatient(options.patientId);

      return () => {
        socketService.unsubscribeFromPatient(options.patientId!);
      };
    }
  }, [options?.autoSubscribe, options?.patientId]);

  // Load on mount
  useEffect(() => {
    loadAppointments();
    loadUpcoming();
    loadToday();
    loadCounts();
  }, [loadAppointments, loadUpcoming, loadToday, loadCounts]);

  // Add appointment (via API)
  const add = useCallback(async (input: AppointmentCreateInput) => {
    const { appointmentService } = await import('@/services/appointmentService');
    const appointment = await appointmentService.create(input);
    return appointment;
  }, []);

  // Update status
  const updateStatus = useCallback(async (id: string, status: Appointment['status']) => {
    const { appointmentService } = await import('@/services/appointmentService');
    await appointmentService.updateStatus(id, status);
  }, []);

  // Delete appointment
  const remove = useCallback(async (id: string) => {
    const { appointmentService } = await import('@/services/appointmentService');
    await appointmentService.delete(id);
  }, []);

  return {
    appointments,
    upcoming,
    today,
    counts,
    isLoading,
    patientId: effectivePatientId,

    add,
    updateStatus,
    remove,
    refresh,
  };
}
