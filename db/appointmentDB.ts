import { getDatabase, generateId, now } from './database';
import type { Appointment, AppointmentCreateInput } from '@/types/appointment';

function mapRow(row: any): Appointment {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name || row.full_name || 'Unknown',
    type: row.type,
    scheduledDate: row.scheduled_date,
    status: row.status,
    reminderSent: row.reminder_sent === 1,
    notes: row.notes || undefined,
    createdAt: row.created_at,
  };
}

export const appointmentDB = {
  // ==================
  // CREATE
  // ==================
  async create(input: AppointmentCreateInput): Promise<Appointment> {
    const db = await getDatabase();
    const id = generateId();
    const timestamp = now();

    await db.runAsync(
      `INSERT INTO appointments (
        id, patient_id, type, scheduled_date, status,
        reminder_sent, notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'scheduled', 0, ?, ?, ?)`,
      [
        id,
        input.patientId,
        input.type,
        input.scheduledDate,
        input.notes || null,
        timestamp,
        timestamp,
      ]
    );

    // Update patient's next appointment date
    await db.runAsync(
      'UPDATE patients SET next_appointment_date = ?, updated_at = ? WHERE id = ?',
      [input.scheduledDate, timestamp, input.patientId]
    );

    return {
      id,
      patientId: input.patientId,
      patientName: input.patientName,
      type: input.type,
      scheduledDate: input.scheduledDate,
      status: 'scheduled',
      reminderSent: false,
      notes: input.notes,
      createdAt: timestamp,
    };
  },

  // ==================
  // READ ALL
  // ==================
  async getAll(options?: {
    status?: string;
    date?: string;
    patientId?: string;
    limit?: number;
  }): Promise<Appointment[]> {
    const db = await getDatabase();
    let query = `
      SELECT a.*, p.full_name as patient_name
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (options?.status) {
      query += ' AND a.status = ?';
      params.push(options.status);
    }

    if (options?.date) {
      query += ' AND date(a.scheduled_date) = date(?)';
      params.push(options.date);
    }

    if (options?.patientId) {
      query += ' AND a.patient_id = ?';
      params.push(options.patientId);
    }

    query += ' ORDER BY a.scheduled_date ASC';

    if (options?.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    const results = await db.getAllAsync(query, params);
    return results.map(mapRow);
  },

  // ==================
  // READ ONE
  // ==================
  async getById(id: string): Promise<Appointment | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync(
      `SELECT a.*, p.full_name as patient_name
       FROM appointments a
       LEFT JOIN patients p ON a.patient_id = p.id
       WHERE a.id = ?`,
      [id]
    );
    return row ? mapRow(row) : null;
  },

  // ==================
  // UPCOMING
  // ==================
  async getUpcoming(days: number = 7): Promise<Appointment[]> {
    const db = await getDatabase();
    const future = new Date();
    future.setDate(future.getDate() + days);

    const results = await db.getAllAsync(
      `SELECT a.*, p.full_name as patient_name
       FROM appointments a
       LEFT JOIN patients p ON a.patient_id = p.id
       WHERE a.status = 'scheduled'
       AND a.scheduled_date >= datetime('now')
       AND a.scheduled_date <= ?
       ORDER BY a.scheduled_date ASC`,
      [future.toISOString()]
    );
    return results.map(mapRow);
  },

  // ==================
  // TODAY
  // ==================
  async getToday(): Promise<Appointment[]> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      `SELECT a.*, p.full_name as patient_name
       FROM appointments a
       LEFT JOIN patients p ON a.patient_id = p.id
       WHERE date(a.scheduled_date) = date('now')
       ORDER BY a.scheduled_date ASC`
    );
    return results.map(mapRow);
  },

  // ==================
  // UPDATE STATUS
  // ==================
  async updateStatus(id: string, status: Appointment['status']): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE appointments SET status = ?, updated_at = ? WHERE id = ?', [
      status,
      now(),
      id,
    ]);
  },

  // ==================
  // MARK REMINDER SENT
  // ==================
  async markReminderSent(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('UPDATE appointments SET reminder_sent = 1, updated_at = ? WHERE id = ?', [
      now(),
      id,
    ]);
  },

  // ==================
  // DELETE
  // ==================
  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM appointments WHERE id = ?', [id]);
  },

  // ==================
  // COUNTS
  // ==================
  async getTodayCount(): Promise<number> {
    const db = await getDatabase();
    const result = await db.getFirstAsync(
      `SELECT COUNT(*) as count FROM appointments
       WHERE date(scheduled_date) = date('now') AND status = 'scheduled'`
    );
    return (result as any)?.count || 0;
  },

  async getMissedCount(): Promise<number> {
    const db = await getDatabase();
    const result = await db.getFirstAsync(
      `SELECT COUNT(*) as count FROM appointments
       WHERE scheduled_date < datetime('now') AND status = 'scheduled'`
    );
    return (result as any)?.count || 0;
  },

  async getCountByStatus(): Promise<Record<string, number>> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      'SELECT status, COUNT(*) as count FROM appointments GROUP BY status'
    );
    const counts: Record<string, number> = {
      scheduled: 0,
      completed: 0,
      missed: 0,
      cancelled: 0,
      total: 0,
    };
    let total = 0;
    results.forEach((row: any) => {
      counts[row.status] = row.count;
      total += row.count;
    });
    counts.total = total;
    return counts;
  },

  // ==================
  // UPSERT (for real-time sync)
  // ==================
  async upsert(appointment: Appointment): Promise<Appointment> {
    const db = await getDatabase();
    const timestamp = now();

    // Check if exists
    const existing = await db.getFirstAsync('SELECT id FROM appointments WHERE id = ?', [
      appointment.id,
    ]);

    if (existing) {
      // Update existing
      await db.runAsync(
        `UPDATE appointments SET
          patient_id = ?,
          type = ?,
          scheduled_date = ?,
          status = ?,
          reminder_sent = ?,
          notes = ?,
          updated_at = ?
        WHERE id = ?`,
        [
          appointment.patientId,
          appointment.type,
          appointment.scheduledDate,
          appointment.status,
          appointment.reminderSent ? 1 : 0,
          appointment.notes || null,
          timestamp,
          appointment.id,
        ]
      );
    } else {
      // Insert new
      await db.runAsync(
        `INSERT INTO appointments (
          id, patient_id, type, scheduled_date, status,
          reminder_sent, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          appointment.id,
          appointment.patientId,
          appointment.type,
          appointment.scheduledDate,
          appointment.status,
          appointment.reminderSent ? 1 : 0,
          appointment.notes || null,
          appointment.createdAt || timestamp,
          timestamp,
        ]
      );
    }

    return appointment;
  },

  // ==================
  // NEEDS REMINDER (not yet sent, within reminder window)
  // ==================
  async getNeedingReminder(hoursBeforeAppointment: number = 24): Promise<Appointment[]> {
    const db = await getDatabase();
    const reminderWindow = new Date();
    reminderWindow.setHours(reminderWindow.getHours() + hoursBeforeAppointment);

    const results = await db.getAllAsync(
      `SELECT a.*, p.full_name as patient_name
       FROM appointments a
       LEFT JOIN patients p ON a.patient_id = p.id
       WHERE a.status = 'scheduled'
       AND a.reminder_sent = 0
       AND a.scheduled_date >= datetime('now')
       AND a.scheduled_date <= ?
       ORDER BY a.scheduled_date ASC`,
      [reminderWindow.toISOString()]
    );
    return results.map(mapRow);
  },

  // ==================
  // BULK UPSERT (for sync)
  // ==================
  async bulkUpsert(appointments: Appointment[]): Promise<number> {
    let count = 0;
    for (const appointment of appointments) {
      await this.upsert(appointment);
      count++;
    }
    return count;
  },
};
