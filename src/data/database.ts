import type {
  SQLiteBindParams,
  SQLiteDatabase,
  SQLiteRunResult,
} from 'expo-sqlite';

export const DATABASE_NAME = 'jkeeping.db';
export const SCHEMA_VERSION = 1;

export interface DatabaseAdapter {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params: SQLiteBindParams): Promise<SQLiteRunResult>;
  getFirstAsync<T>(source: string, params: SQLiteBindParams): Promise<T | null>;
  getAllAsync<T>(source: string, params: SQLiteBindParams): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export interface Migration {
  version: number;
  sql: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        normalized_name TEXT NOT NULL UNIQUE,
        created_at_utc_ms INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS goals (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        topic_id TEXT NULL REFERENCES topics(id) ON DELETE SET NULL,
        start_day_key TEXT NOT NULL,
        target_days INTEGER NOT NULL DEFAULT 30,
        end_day_key TEXT NOT NULL,
        reminder_enabled INTEGER NOT NULL DEFAULT 0,
        reminder_time_hhmm TEXT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        completed_at_utc_ms INTEGER NULL,
        created_at_utc_ms INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS goal_checkins (
        id TEXT PRIMARY KEY,
        goal_id TEXT NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
        day_key TEXT NOT NULL,
        created_at_utc_ms INTEGER NOT NULL,
        UNIQUE(goal_id, day_key)
      );

      CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_goals_is_completed_created
        ON goals(is_completed, created_at_utc_ms);

      CREATE INDEX IF NOT EXISTS idx_goal_checkins_goal_day
        ON goal_checkins(goal_id, day_key);
    `,
  },
];

interface UserVersionRow {
  user_version: number;
}

export async function migrateDatabase(db: DatabaseAdapter): Promise<void> {
  // Foreign key enforcement must be configured outside a transaction in SQLite.
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<UserVersionRow>(
    'PRAGMA user_version;',
    []
  );
  const currentVersion = versionRow?.user_version ?? 0;

  const pendingMigrations = MIGRATIONS.filter(
    (migration) => migration.version > currentVersion
  ).sort((a, b) => a.version - b.version);

  if (pendingMigrations.length === 0) {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const migration of pendingMigrations) {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${migration.version};`);
    }
  });
}

let databasePromise: Promise<SQLiteDatabase> | null = null;

export function openJKeepingDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const { openDatabaseAsync } = await import('expo-sqlite');
      const db = await openDatabaseAsync(DATABASE_NAME);
      await migrateDatabase(db);
      return db;
    })().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}
