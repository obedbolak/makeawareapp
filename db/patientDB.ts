// db/patientDB.ts
import { getDatabase, generateId, now } from './database';
import type { Patient, PatientCreateInput } from '@/types/patient';

// Lock to prevent concurrent upserts for the same patient
const upsertLocks = new Map<string, Promise<Patient>>();

function generateUniqueCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 99999)
    .toString()
    .padStart(5, '0');
  return `PT-${year}-${random}`;
}

// Normalize patient data from server (handles case differences)
function normalizePatient(patient: Patient): Patient {
  return {
    ...patient,
    gender: (patient.gender?.toLowerCase() || 'male') as 'male' | 'female',
    artStatus: (patient.artStatus?.toLowerCase().replace(/ /g, '_') ||
      'active') as Patient['artStatus'],
  };
}

// Normalize input data for create
function normalizeInput(input: PatientCreateInput): PatientCreateInput {
  return {
    ...input,
    gender: (input.gender?.toLowerCase() || 'male') as 'male' | 'female',
  };
}

function mapRow(row: any): Patient {
  return {
    id: row.id,
    uniqueCode: row.unique_code,
    fullName: row.full_name,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    phone: row.phone,
    alternatePhone: row.alternate_phone || undefined,
    address: row.address || undefined,
    artStartDate: row.art_start_date,
    currentRegimen: row.current_regimen,
    artStatus: row.art_status,
    lastViralLoad: row.last_viral_load_date
      ? {
          date: row.last_viral_load_date,
          result: row.last_viral_load_result,
          status: row.last_viral_load_status,
        }
      : undefined,
    nextAppointmentDate: row.next_appointment_date || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const patientDB = {
  // ==================
  // CREATE
  // ==================
  async create(input: PatientCreateInput): Promise<Patient> {
    const db = await getDatabase();
    const id = generateId();
    const uniqueCode = generateUniqueCode();
    const timestamp = now();

    const normalized = normalizeInput(input);

    await db.runAsync(
      `INSERT INTO patients (
        id, unique_code, full_name, date_of_birth, gender,
        phone, alternate_phone, address, art_start_date,
        current_regimen, art_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [
        id,
        uniqueCode,
        normalized.fullName,
        normalized.dateOfBirth,
        normalized.gender,
        normalized.phone,
        normalized.alternatePhone || null,
        normalized.address || null,
        normalized.artStartDate,
        normalized.currentRegimen,
        timestamp,
        timestamp,
      ]
    );

    return (await this.getById(id))!;
  },

  // ==================
  // UPSERT (for real-time sync) - WITH LOCK
  // ==================
  async upsert(patient: Patient): Promise<Patient> {
    // Use patient ID as lock key
    const lockKey = patient.id;

    // If there's already an upsert in progress for this patient, wait for it
    if (upsertLocks.has(lockKey)) {
      console.log('⏳ Waiting for existing upsert to complete:', lockKey);
      try {
        return await upsertLocks.get(lockKey)!;
      } catch {
        // Previous upsert failed, continue with new one
      }
    }

    // Create the upsert promise
    const upsertPromise = this._doUpsert(patient);
    upsertLocks.set(lockKey, upsertPromise);

    try {
      const result = await upsertPromise;
      return result;
    } finally {
      // Clean up lock after completion
      upsertLocks.delete(lockKey);
    }
  },

  // Internal upsert implementation
  async _doUpsert(patient: Patient): Promise<Patient> {
    const db = await getDatabase();
    const timestamp = now();

    // Validate required fields
    if (!patient.id || !patient.uniqueCode) {
      console.error('❌ Invalid patient data - missing id or uniqueCode:', patient);
      throw new Error('Invalid patient data: missing id or uniqueCode');
    }

    // Normalize patient data from server
    const normalized = normalizePatient(patient);

    console.log('🔄 Upserting patient:', {
      id: normalized.id,
      uniqueCode: normalized.uniqueCode,
      fullName: normalized.fullName,
      gender: normalized.gender,
      artStatus: normalized.artStatus,
    });

    try {
      // Delete existing record if it exists
      await db.runAsync('DELETE FROM patients WHERE id = ? OR unique_code = ?', [
        normalized.id,
        normalized.uniqueCode,
      ]);

      // Insert the new record
      await db.runAsync(
        `INSERT INTO patients (
          id, unique_code, full_name, date_of_birth, gender,
          phone, alternate_phone, address, art_start_date,
          current_regimen, art_status, next_appointment_date,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          normalized.id,
          normalized.uniqueCode,
          normalized.fullName,
          normalized.dateOfBirth,
          normalized.gender,
          normalized.phone,
          normalized.alternatePhone || null,
          normalized.address || null,
          normalized.artStartDate,
          normalized.currentRegimen,
          normalized.artStatus,
          normalized.nextAppointmentDate || null,
          normalized.createdAt || timestamp,
          timestamp,
        ]
      );

      console.log('✅ Patient upserted successfully');
      return normalized;
    } catch (error: any) {
      console.error('❌ SQLite error during upsert:', error.message);
      throw error;
    }
  },

  // ==================
  // BULK UPSERT (for sync)
  // ==================
  async bulkUpsert(patients: Patient[]): Promise<number> {
    let count = 0;
    for (const patient of patients) {
      try {
        await this.upsert(patient);
        count++;
      } catch (error) {
        console.error('Failed to upsert patient:', patient.id, error);
      }
    }
    return count;
  },

  // ==================
  // READ ALL
  // ==================
  async getAll(options?: {
    search?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<Patient[]> {
    const db = await getDatabase();
    let query = 'SELECT * FROM patients WHERE 1=1';
    const params: any[] = [];

    if (options?.search) {
      query += ' AND (full_name LIKE ? OR unique_code LIKE ? OR phone LIKE ?)';
      const s = `%${options.search}%`;
      params.push(s, s, s);
    }

    if (options?.status) {
      query += ' AND art_status = ?';
      params.push(options.status.toLowerCase());
    }

    query += ' ORDER BY created_at DESC';

    if (options?.limit) {
      query += ' LIMIT ?';
      params.push(options.limit);
    }

    if (options?.offset) {
      query += ' OFFSET ?';
      params.push(options.offset);
    }

    const results = await db.getAllAsync(query, params);
    return results.map(mapRow);
  },

  // ==================
  // READ ONE
  // ==================
  async getById(id: string): Promise<Patient | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT * FROM patients WHERE id = ?', [id]);
    return row ? mapRow(row) : null;
  },

  // ==================
  // GET BY UNIQUE CODE
  // ==================
  async getByUniqueCode(uniqueCode: string): Promise<Patient | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync('SELECT * FROM patients WHERE unique_code = ?', [
      uniqueCode,
    ]);
    return row ? mapRow(row) : null;
  },

  // ==================
  // UPDATE
  // ==================
  async update(id: string, updates: Partial<PatientCreateInput>): Promise<Patient | null> {
    const db = await getDatabase();
    const fields: string[] = [];
    const values: any[] = [];

    const fieldMap: Record<string, string> = {
      fullName: 'full_name',
      dateOfBirth: 'date_of_birth',
      gender: 'gender',
      phone: 'phone',
      alternatePhone: 'alternate_phone',
      address: 'address',
      currentRegimen: 'current_regimen',
      artStartDate: 'art_start_date',
    };

    for (const [key, column] of Object.entries(fieldMap)) {
      if ((updates as any)[key] !== undefined) {
        let value = (updates as any)[key];
        if (key === 'gender' && value) {
          value = value.toLowerCase();
        }
        fields.push(`${column} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return this.getById(id);

    fields.push('updated_at = ?');
    values.push(now());
    values.push(id);

    await db.runAsync(`UPDATE patients SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.getById(id);
  },

  // ==================
  // UPDATE STATUS
  // ==================
  async updateStatus(id: string, status: Patient['artStatus']): Promise<void> {
    const db = await getDatabase();
    const normalizedStatus = status.toLowerCase().replace(/ /g, '_');
    await db.runAsync('UPDATE patients SET art_status = ?, updated_at = ? WHERE id = ?', [
      normalizedStatus,
      now(),
      id,
    ]);
  },

  // ==================
  // UPDATE NEXT APPOINTMENT
  // ==================
  async updateNextAppointment(id: string, date: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE patients SET next_appointment_date = ?, updated_at = ? WHERE id = ?',
      [date, now(), id]
    );
  },

  // ==================
  // DELETE
  // ==================
  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM patients WHERE id = ?', [id]);
  },

  // ==================
  // COUNTS
  // ==================
  async getCountByStatus(): Promise<Record<string, number>> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      'SELECT art_status, COUNT(*) as count FROM patients GROUP BY art_status'
    );
    const counts: Record<string, number> = {
      active: 0,
      defaulter: 0,
      lost_to_follow_up: 0,
      transferred: 0,
      deceased: 0,
      total: 0,
    };
    let total = 0;
    results.forEach((row: any) => {
      counts[row.art_status] = row.count;
      total += row.count;
    });
    counts.total = total;
    return counts;
  },

  async getTotalCount(): Promise<number> {
    const db = await getDatabase();
    const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM patients');
    return (result as any)?.count || 0;
  },

  // ==================
  // SEARCH
  // ==================
  async search(query: string): Promise<Patient[]> {
    return this.getAll({ search: query });
  },

  // ==================
  // GET BY STATUS
  // ==================
  async getByStatus(status: Patient['artStatus']): Promise<Patient[]> {
    return this.getAll({ status });
  },

  // ==================
  // UPCOMING APPOINTMENTS
  // ==================
  async getWithUpcomingAppointments(days: number = 7): Promise<Patient[]> {
    const db = await getDatabase();
    const future = new Date();
    future.setDate(future.getDate() + days);

    const results = await db.getAllAsync(
      `SELECT * FROM patients
       WHERE next_appointment_date IS NOT NULL
       AND next_appointment_date <= ?
       AND next_appointment_date >= date('now')
       ORDER BY next_appointment_date ASC`,
      [future.toISOString()]
    );
    return results.map(mapRow);
  },

  // ==================
  // DEFAULTERS (missed appointments)
  // ==================
  async getDefaulters(): Promise<Patient[]> {
    const db = await getDatabase();
    const results = await db.getAllAsync(
      `SELECT * FROM patients
       WHERE next_appointment_date IS NOT NULL
       AND next_appointment_date < date('now')
       AND art_status = 'active'
       ORDER BY next_appointment_date ASC`
    );
    return results.map(mapRow);
  },
};
