//./db/database.ts
import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('hiv_management.db');

  // Performance optimizations
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  // Create tables
  await db.execAsync(CREATE_TABLES_SQL);

  console.log('✅ Database initialized');
  return db;
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
    console.log('🔒 Database closed');
  }
}

export async function resetDatabase(): Promise<void> {
  const database = await getDatabase();
  await database.execAsync(`
    DROP TABLE IF EXISTS viral_loads;
    DROP TABLE IF EXISTS reminders;
    DROP TABLE IF EXISTS appointments;
    DROP TABLE IF EXISTS patients;
  `);
  await database.execAsync(CREATE_TABLES_SQL);
  console.log('🔄 Database reset');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

export function now(): string {
  return new Date().toISOString();
}
