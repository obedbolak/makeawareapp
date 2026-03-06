//./db/schema.ts
export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY NOT NULL,
    unique_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    phone TEXT NOT NULL,
    alternate_phone TEXT,
    address TEXT,
    art_start_date TEXT NOT NULL,
    current_regimen TEXT NOT NULL,
    art_status TEXT NOT NULL DEFAULT 'active' 
      CHECK (art_status IN ('active', 'defaulter', 'lost_to_follow_up', 'transferred', 'deceased')),
    last_viral_load_date TEXT,
    last_viral_load_result REAL,
    last_viral_load_status TEXT CHECK (last_viral_load_status IN ('suppressed', 'unsuppressed')),
    next_appointment_date TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY NOT NULL,
    patient_id TEXT NOT NULL,
    type TEXT NOT NULL 
      CHECK (type IN ('drug_pickup', 'viral_load', 'clinical_review', 'counseling')),
    scheduled_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' 
      CHECK (status IN ('scheduled', 'completed', 'missed', 'cancelled')),
    reminder_sent INTEGER DEFAULT 0,
    notes TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY NOT NULL,
    patient_id TEXT NOT NULL,
    appointment_id TEXT,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'appointment' 
      CHECK (type IN ('appointment', 'drug_pickup', 'adherence', 'custom')),
    status TEXT NOT NULL DEFAULT 'pending' 
      CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    scheduled_at TEXT NOT NULL,
    sent_at TEXT,
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS viral_loads (
    id TEXT PRIMARY KEY NOT NULL,
    patient_id TEXT NOT NULL,
    test_date TEXT NOT NULL,
    result REAL NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('suppressed', 'unsuppressed')),
    synced INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_patients_art_status ON patients(art_status);
  CREATE INDEX IF NOT EXISTS idx_patients_next_appt ON patients(next_appointment_date);
  CREATE INDEX IF NOT EXISTS idx_patients_unique_code ON patients(unique_code);
  CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(scheduled_date);
  CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
  CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
  CREATE INDEX IF NOT EXISTS idx_reminders_status ON reminders(status);
  CREATE INDEX IF NOT EXISTS idx_reminders_scheduled ON reminders(scheduled_at);
  CREATE INDEX IF NOT EXISTS idx_viral_loads_patient ON viral_loads(patient_id);
`;
