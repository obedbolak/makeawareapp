// db/patientDB.ts
import { getDatabase, generateId, now } from './database';
import type { Patient, PatientCreateInput } from '@/types/patient';

function generateUniqueCode(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 99999)
    .toString()
    .padStart(5, '0');
  return `PT-${year}-${random}`;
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

    await db.runAsync(
      `INSERT INTO patients (
        id, unique_code, full_name, date_of_birth, gender,
        phone, alternate_phone, address, art_start_date,
        current_regimen, art_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [
        id,
        uniqueCode,
        input.fullName,
        input.dateOfBirth,
        input.gender,
        input.phone,
        input.alternatePhone || null,
        input.address || null,
        input.artStartDate,
        input.currentRegimen,
        timestamp,
        timestamp,
      ]
    );

    return (await this.getById(id))!;
  },

  // ==================
  // UPSERT (for real-time sync)
  // ==================
  async upsert(patient: Patient): Promise<Patient> {
    const db = await getDatabase();
    const timestamp = now();

    // Check if exists
    const existing = await db.getFirstAsync('SELECT id FROM patients WHERE id = ?', [patient.id]);

    if (existing) {
      // Update existing
      await db.runAsync(
        `UPDATE patients SET
          unique_code = ?,
          full_name = ?,
          date_of_birth = ?,
          gender = ?,
          phone = ?,
          alternate_phone = ?,
          address = ?,
          art_start_date = ?,
          current_regimen = ?,
          art_status = ?,
          next_appointment_date = ?,
          updated_at = ?
        WHERE id = ?`,
        [
          patient.uniqueCode,
          patient.fullName,
          patient.dateOfBirth,
          patient.gender,
          patient.phone,
          patient.alternatePhone || null,
          patient.address || null,
          patient.artStartDate,
          patient.currentRegimen,
          patient.artStatus,
          patient.nextAppointmentDate || null,
          timestamp,
          patient.id,
        ]
      );
    } else {
      // Insert new
      await db.runAsync(
        `INSERT INTO patients (
          id, unique_code, full_name, date_of_birth, gender,
          phone, alternate_phone, address, art_start_date,
          current_regimen, art_status, next_appointment_date,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          patient.id,
          patient.uniqueCode,
          patient.fullName,
          patient.dateOfBirth,
          patient.gender,
          patient.phone,
          patient.alternatePhone || null,
          patient.address || null,
          patient.artStartDate,
          patient.currentRegimen,
          patient.artStatus,
          patient.nextAppointmentDate || null,
          patient.createdAt || timestamp,
          timestamp,
        ]
      );
    }

    return patient;
  },

  // ==================
  // BULK UPSERT (for sync)
  // ==================
  async bulkUpsert(patients: Patient[]): Promise<number> {
    let count = 0;
    for (const patient of patients) {
      await this.upsert(patient);
      count++;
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
      params.push(options.status);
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
        fields.push(`${column} = ?`);
        values.push((updates as any)[key]);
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
    await db.runAsync('UPDATE patients SET art_status = ?, updated_at = ? WHERE id = ?', [
      status,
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
