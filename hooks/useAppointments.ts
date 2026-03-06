import { useEffect, useState, useCallback } from 'react';
import { appointmentDB } from '@/db/appointmentDB';
import type { Appointment, AppointmentCreateInput } from '@/types/appointment';

export function useAppointments(options?: { patientId?: string }) {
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

  // Load all appointments
  const loadAppointments = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await appointmentDB.getAll({
        patientId: options?.patientId,
      });
      setAppointments(data);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    } finally {
      setIsLoading(false);
    }
  }, [options?.patientId]);

  // Load upcoming appointments
  const loadUpcoming = useCallback(async (days: number = 7) => {
    try {
      const data = await appointmentDB.getUpcoming(days);
      setUpcoming(data);
    } catch (error) {
      console.error('Failed to load upcoming:', error);
    }
  }, []);

  // Load today's appointments
  const loadToday = useCallback(async () => {
    try {
      const data = await appointmentDB.getToday();
      setToday(data);
    } catch (error) {
      console.error('Failed to load today:', error);
    }
  }, []);

  // Load counts
  const loadCounts = useCallback(async () => {
    try {
      const data = await appointmentDB.getCountByStatus();
      setCounts(data);
    } catch (error) {
      console.error('Failed to load counts:', error);
    }
  }, []);

  // Load on mount
  useEffect(() => {
    loadAppointments();
    loadUpcoming();
    loadToday();
    loadCounts();
  }, [loadAppointments, loadUpcoming, loadToday, loadCounts]);

  // Add appointment
  const add = useCallback(
    async (input: AppointmentCreateInput) => {
      try {
        const appointment = await appointmentDB.create(input);
        setAppointments((prev) => [appointment, ...prev]);
        await loadUpcoming();
        await loadToday();
        await loadCounts();
        return appointment;
      } catch (error) {
        throw error;
      }
    },
    [loadUpcoming, loadToday, loadCounts]
  );

  // Update status
  const updateStatus = useCallback(
    async (id: string, status: Appointment['status']) => {
      try {
        await appointmentDB.updateStatus(id, status);
        setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
        await loadCounts();
      } catch (error) {
        throw error;
      }
    },
    [loadCounts]
  );

  // Delete appointment
  const remove = useCallback(
    async (id: string) => {
      try {
        await appointmentDB.delete(id);
        setAppointments((prev) => prev.filter((a) => a.id !== id));
        await loadCounts();
      } catch (error) {
        throw error;
      }
    },
    [loadCounts]
  );

  // Refresh all
  const refresh = useCallback(async () => {
    await Promise.all([loadAppointments(), loadUpcoming(), loadToday(), loadCounts()]);
  }, [loadAppointments, loadUpcoming, loadToday, loadCounts]);

  return {
    appointments,
    upcoming,
    today,
    counts,
    isLoading,

    add,
    updateStatus,
    remove,
    refresh,
  };
}
