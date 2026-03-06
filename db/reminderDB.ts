import { getDatabase, generateId, now } from './database';
import type { Reminder, ReminderCreateInput } from '@/types/reminder';

function mapRow(row: any): Reminder {
  return {
    id: row.id,
    patientId: row.patient_id,
    appointmentId: row.appointment_id || undefined,
    phone: row.phone,
    message: row.message,
    type: row.type,
    status: row.status,
    scheduledAt: row.scheduled_at,
    sentAt: row.sent_at || undefined,
    createdAt: row.created_at,
  };
}

export const reminderDB = {
  // ==================
  // CREATE
  // ==================
  async create(input: ReminderCreateInput): Promise<Reminder> {
    const db = await getDatabase();
    const id = generateId();
    const timestamp = now();

    await db.runAsync(
      `INSERT INTO reminders (
        id, patient_id, appointment_id, phone, message,
        type, status, scheduled_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [
        id,
        input.patientId,
        input.appointmentId || null,
        input.phone,
        input.message,
        input.type,
        input.scheduledAt,
        timestamp,
      ]
    );

    return {
      id,
      patientId: input.patientId,
      appointmentId: input.appointmentId,
      phone: input.phone,
      message: input.message,
      type: input.type,
      status: 'pending',
      scheduledAt: input.scheduledAt,
      createdAt: timestamp,
    };
  },

  // ==================
  // READ ALL
  // ==================
  async getAll(options?: {
    status?: string;
    type?: string;
    patientId?: string;
    limit?: number;
  }): Promise<Reminder[]> {
    const db = await getDatabase();
    let query = 'SELECT * FROM reminders WHERE 1=1';
    const params: any[] = [];

    if (options?.status) {
      query += ' AND status = ?';
      params.push(options.status);
    }

    if (options?.type) {
      query += ' AND type = ?';
      params.push(options.type);
    }

    if (options?.patientId) {
      query += ' AND patient_id = ?';
      params.push(options.patientId);
    }

    query += ' ORDER BY scheduled_at DESC';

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
  async getById(id: string): Promise<Reminder | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT * FROM reminders WHERE id = ?', [id]);
    return row ? mapRow(row) : null;
  },

  // ==================
  // GET PENDING
  // ==================
  async getPending(): Promise<Reminder[]> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      `SELECT * FROM reminders
       WHERE status = 'pending' AND scheduled_at <= datetime('now')
       ORDER BY scheduled_at ASC`
    );
    return results.map(mapRow);
  },

  // ==================
  // UPDATE STATUS
  // ==================
  async updateStatus(
    id: string,
    status: 'pending' | 'sent' | 'delivered' | 'failed'
  ): Promise<void> {
    const db = await getDatabase();
    // set sent_at timestamp only when reminder transitions to a sent/delivered state
    const sentAt = ['sent', 'delivered'].includes(status) ? now() : null;
    await db.runAsync('UPDATE reminders SET status = ?, sent_at = ? WHERE id = ?', [
      status,
      sentAt,
      id,
    ]);
  },

  // ==================
  // DELETE
  // ==================
  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM reminders WHERE id = ?', [id]);
  },

  // ==================
  // COUNTS
  // ==================
  async getCountByStatus(): Promise<Record<string, number>> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      'SELECT status, COUNT(*) as count FROM reminders GROUP BY status'
    );
    const counts: Record<string, number> = {
      pending: 0,
      sent: 0,
      delivered: 0,
      failed: 0,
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

  async getPendingCount(): Promise<number> {
    const db = await getDatabase();
    const result = await db.getFirstAsync(
      "SELECT COUNT(*) as count FROM reminders WHERE status = 'pending'"
    );
    return (result as any)?.count || 0;
  },

  // ==================
  // GET RECENT
  // ==================
  async getRecent(limit: number = 10): Promise<Reminder[]> {
    return this.getAll({ limit });
  },

  // ==================
  // GET BY APPOINTMENT
  // ==================
  async getByAppointment(appointmentId: string): Promise<Reminder[]> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      'SELECT * FROM reminders WHERE appointment_id = ? ORDER BY created_at DESC',
      [appointmentId]
    );
    return results.map(mapRow);
  },
};
