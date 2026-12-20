import type { SQLiteBindParams, SQLiteRunResult } from 'expo-sqlite';
import {
  createGoalService,
  migrateDatabase,
  type DatabaseAdapter,
} from '@/data';
import { FakeClock } from '@/domain';
import {
  DomainValidationError,
  type ReminderAdapter,
  type ReminderScheduleInput,
} from '@/domain/types';

interface NodeStatementSync {
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Record<string, unknown>[];
}

interface NodeDatabaseSync {
  exec(sql: string): void;
  prepare(sql: string): NodeStatementSync;
  close(): void;
}

interface NodeSqliteModule {
  DatabaseSync: new (path: string) => NodeDatabaseSync;
}

interface TestDatabaseAdapter extends DatabaseAdapter {
  close(): void;
}

function normalizeParams(params: SQLiteBindParams): unknown[] {
  return Array.isArray(params) ? params : [params];
}

function cloneRow<T>(row: Record<string, unknown>): T {
  return { ...row } as T;
}

/**
 * Node yerleşik `node:sqlite` (`:memory:`) tabanlı gerçek SQLite adaptörü.
 * FOREIGN KEY, UNIQUE ve BEGIN/COMMIT/ROLLBACK davranışlarını birebir doğrular.
 */
function createTestSqliteAdapter(): TestDatabaseAdapter {
  const { DatabaseSync } = jest.requireActual<NodeSqliteModule>('node:sqlite');
  const db = new DatabaseSync(':memory:');

  return {
    async execAsync(source: string): Promise<void> {
      db.exec(source);
    },

    async runAsync(
      source: string,
      params: SQLiteBindParams
    ): Promise<SQLiteRunResult> {
      const result = db.prepare(source).run(...normalizeParams(params));
      return {
        changes: Number(result.changes),
        lastInsertRowId: Number(result.lastInsertRowid),
      };
    },

    async getFirstAsync<T>(
      source: string,
      params: SQLiteBindParams
    ): Promise<T | null> {
      const row = db.prepare(source).get(...normalizeParams(params));
      return row ? cloneRow<T>(row) : null;
    },

    async getAllAsync<T>(
      source: string,
      params: SQLiteBindParams
    ): Promise<T[]> {
      const rows = db.prepare(source).all(...normalizeParams(params));
      return rows.map((row) => cloneRow<T>(row));
    },

    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      db.exec('BEGIN TRANSACTION;');
      try {
        await task();
        db.exec('COMMIT;');
      } catch (error) {
        db.exec('ROLLBACK;');
        throw error;
      }
    },

    close(): void {
      db.close();
    },
  };
}

class RecordingReminderAdapter implements ReminderAdapter {
  readonly scheduled: ReminderScheduleInput[] = [];
  readonly cancelled: string[] = [];

  isSupported(): boolean {
    return true;
  }

  async scheduleDailyReminder(input: ReminderScheduleInput): Promise<void> {
    this.scheduled.push(input);
  }

  async cancelGoalReminder(goalId: string): Promise<void> {
    this.cancelled.push(goalId);
  }
}

describe('GoalService and SQLite schema', () => {
  let db: TestDatabaseAdapter;
  let clock: FakeClock;
  let reminders: RecordingReminderAdapter;

  beforeEach(async () => {
    db = createTestSqliteAdapter();
    await migrateDatabase(db);
    clock = new FakeClock('2026-12-20');
    reminders = new RecordingReminderAdapter();
  });

  afterEach(() => {
    db.close();
  });

  it('runs migrations idempotently and enforces UNIQUE(goal_id, day_key) and foreign keys', async () => {
    await migrateDatabase(db);

    const versionRow = await db.getFirstAsync<{ user_version: number }>(
      'PRAGMA user_version;',
      []
    );
    expect(versionRow?.user_version).toBe(1);

    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const topic = await service.createTopic('Okuma');
    const goal = await service.createGoal({
      title: 'Kitap okuma',
      topicId: topic.id,
      targetDays: 30,
    });

    await db.runAsync(
      'INSERT INTO goal_checkins (id, goal_id, day_key, created_at_utc_ms) VALUES (?, ?, ?, ?)',
      ['c-1', goal.id, '2026-12-20', clock.nowUtcMs()]
    );

    await expect(
      db.runAsync(
        'INSERT INTO goal_checkins (id, goal_id, day_key, created_at_utc_ms) VALUES (?, ?, ?, ?)',
        ['c-2', goal.id, '2026-12-20', clock.nowUtcMs()]
      )
    ).rejects.toThrow();

    // ON DELETE SET NULL for topic deletion keeps goal intact.
    await db.runAsync('DELETE FROM topics WHERE id = ?', [topic.id]);
    const afterTopicDelete = await service.getGoalById(goal.id);
    expect(afterTopicDelete?.topicId).toBeNull();
    expect(afterTopicDelete?.topicName).toBeNull();

    // ON DELETE CASCADE removes checkins when goal is deleted.
    await service.deleteGoal(goal.id);
    const remainingCheckins = await db.getAllAsync<{ id: string }>(
      'SELECT id FROM goal_checkins WHERE goal_id = ?',
      [goal.id]
    );
    expect(remainingCheckins).toHaveLength(0);
  });

  it('tracks 3 consecutive days and persists across service reload', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({
      title: 'Kitap okuma',
      targetDays: 30,
    });

    await service.toggleCheckin(goal.id, '2026-12-18');
    await service.toggleCheckin(goal.id, '2026-12-19');
    await service.toggleCheckin(goal.id, '2026-12-20');

    // Simulate app restart with a fresh service instance over the same SQLite database.
    const reloadedService = createGoalService({
      db,
      clock,
      reminderAdapter: reminders,
    });
    const reloaded = await reloadedService.getGoalById(goal.id);

    expect(reloaded).not.toBeNull();
    expect(reloaded!.currentStreak).toBe(3);
    expect(reloaded!.longestStreak).toBe(3);
    expect(reloaded!.completedDaysCount).toBe(3);
    expect(reloaded!.completedToday).toBe(true);
    expect(reloaded!.last7Days.map((entry) => entry.completed)).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it('preserves streak on +1 day transition and resets to 0 on +2 days', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({
      title: 'Eskiz',
      targetDays: 21,
    });

    await service.toggleCheckin(goal.id, '2026-12-18');
    await service.toggleCheckin(goal.id, '2026-12-19');
    await service.toggleCheckin(goal.id, '2026-12-20');

    clock.advanceDays(1); // 2026-12-21: today empty, yesterday done
    const nextDay = await service.getGoalById(goal.id);
    expect(nextDay!.completedToday).toBe(false);
    expect(nextDay!.currentStreak).toBe(3);
    expect(nextDay!.longestStreak).toBe(3);

    clock.advanceDays(1); // 2026-12-22: 2026-12-21 skipped
    const twoDaysLater = await service.getGoalById(goal.id);
    expect(twoDaysLater!.completedToday).toBe(false);
    expect(twoDaysLater!.currentStreak).toBe(0);
    expect(twoDaysLater!.longestStreak).toBe(3);
  });

  it('breaks chain when removing a middle day and merges when adding it back', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({
      title: 'Koşu',
      targetDays: 30,
    });

    await service.toggleCheckin(goal.id, '2026-12-18');
    await service.toggleCheckin(goal.id, '2026-12-19');
    await service.toggleCheckin(goal.id, '2026-12-20');

    const broken = await service.toggleCheckin(goal.id, '2026-12-19');
    expect(broken.currentStreak).toBe(1);
    expect(broken.longestStreak).toBe(1);
    expect(broken.completedDaysCount).toBe(2);

    const merged = await service.toggleCheckin(goal.id, '2026-12-19');
    expect(merged.currentStreak).toBe(3);
    expect(merged.longestStreak).toBe(3);
    expect(merged.completedDaysCount).toBe(3);
  });

  it('rejects future day checkins with FUTURE_DAY_KEY', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({ title: 'Yürüyüş' });

    await expect(
      service.toggleCheckin(goal.id, '2026-12-21')
    ).rejects.toMatchObject({
      name: 'DomainValidationError',
      code: 'FUTURE_DAY_KEY',
    });

    const loaded = await service.getGoalById(goal.id);
    expect(loaded!.checkinDayKeys).toEqual([]);
  });

  it('validates createGoal inputs and computes endDayKey for 7/21/30/90 presets', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });

    await expect(service.createGoal({ title: '   ' })).rejects.toMatchObject({
      code: 'INVALID_TITLE',
    });
    await expect(
      service.createGoal({ title: 'Test', targetDays: 0 })
    ).rejects.toMatchObject({
      code: 'INVALID_TARGET_DAYS',
    });
    await expect(
      service.createGoal({ title: 'Test', targetDays: -10 })
    ).rejects.toMatchObject({
      code: 'INVALID_TARGET_DAYS',
    });
    await expect(
      service.createGoal({
        title: 'Test',
        reminderEnabled: true,
        reminderTimeHhmm: '25:00',
      })
    ).rejects.toMatchObject({
      code: 'INVALID_REMINDER_TIME',
    });
    await expect(
      service.createGoal({
        title: 'Test',
        reminderEnabled: true,
      })
    ).rejects.toMatchObject({
      code: 'INVALID_REMINDER_TIME',
    });

    const g7 = await service.createGoal({ title: 'G7', targetDays: 7 });
    const g21 = await service.createGoal({ title: 'G21', targetDays: 21 });
    const g30 = await service.createGoal({ title: 'G30', targetDays: 30 });
    const g90 = await service.createGoal({ title: 'G90', targetDays: 90 });

    expect(g7.endDayKey).toBe('2026-12-27');
    expect(g21.endDayKey).toBe('2027-01-10');
    expect(g30.endDayKey).toBe('2027-01-19');
    expect(g90.endDayKey).toBe('2027-03-20');
  });

  it('schedules, updates, cancels, and reschedules reminders on goal lifecycle changes', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({
      title: 'Meditasyon',
      reminderEnabled: true,
      reminderTimeHhmm: '21:00',
    });

    expect(reminders.scheduled).toEqual([
      { goalId: goal.id, title: 'Meditasyon', timeHhmm: '21:00' },
    ]);

    const updated = await service.updateGoal(goal.id, {
      title: 'Akşam meditasyonu',
      targetDays: 21,
      reminderTimeHhmm: '20:30',
    });
    expect(updated.title).toBe('Akşam meditasyonu');
    expect(updated.endDayKey).toBe('2027-01-10');
    expect(reminders.scheduled).toHaveLength(2);
    expect(reminders.scheduled[1]).toEqual({
      goalId: goal.id,
      title: 'Akşam meditasyonu',
      timeHhmm: '20:30',
    });

    await service.completeGoal(goal.id);
    expect(reminders.cancelled).toContain(goal.id);

    await service.reopenGoal(goal.id);
    expect(reminders.scheduled).toHaveLength(3);

    await service.updateGoal(goal.id, { reminderEnabled: false });
    expect(reminders.cancelled).toHaveLength(2);

    await service.deleteGoal(goal.id);
    expect(reminders.cancelled).toHaveLength(3);
  });

  it('restarts a completed goal while preserving the original completed record', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const topic = await service.createTopic('Sağlık');
    const original = await service.createGoal({
      title: 'Su içme',
      topicId: topic.id,
      startDayKey: '2026-11-19',
      targetDays: 21,
      reminderEnabled: true,
      reminderTimeHhmm: '09:30',
    });

    await service.toggleCheckin(original.id, '2026-12-08');
    await service.toggleCheckin(original.id, '2026-12-09');

    await expect(service.restartGoal(original.id)).rejects.toMatchObject({
      code: 'GOAL_NOT_COMPLETED',
    });

    const completed = await service.completeGoal(original.id);
    expect(completed.isCompleted).toBe(true);

    clock.advanceDays(5); // 2026-12-25
    const restarted = await service.restartGoal(original.id);

    expect(restarted.id).not.toBe(original.id);
    expect(restarted.isCompleted).toBe(false);
    expect(restarted.title).toBe('Su içme');
    expect(restarted.topicId).toBe(topic.id);
    expect(restarted.topicName).toBe('Sağlık');
    expect(restarted.targetDays).toBe(21);
    expect(restarted.startDayKey).toBe('2026-12-25');
    expect(restarted.endDayKey).toBe('2027-01-15');
    expect(restarted.reminderEnabled).toBe(true);
    expect(restarted.reminderTimeHhmm).toBe('09:30');
    expect(restarted.checkinDayKeys).toEqual([]);
    expect(restarted.currentStreak).toBe(0);

    const activeList = await service.listActiveGoals();
    const completedList = await service.listCompletedGoals();
    expect(activeList.map((item) => item.id)).toEqual([restarted.id]);
    expect(completedList.map((item) => item.id)).toEqual([original.id]);
    expect(completedList[0].startDayKey).toBe('2026-11-19');
    expect(completedList[0].checkinDayKeys).toEqual([
      '2026-12-08',
      '2026-12-09',
    ]);
    expect(reminders.scheduled[reminders.scheduled.length - 1]).toEqual({
      goalId: restarted.id,
      title: 'Su içme',
      timeHhmm: '09:30',
    });
  });

  it('normalizes Turkish topic names and deduplicates case-insensitively', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });

    const english = await service.createTopic('  İngilizce  ');
    const duplicate = await service.createTopic('ingilizce');
    expect(duplicate.id).toBe(english.id);

    const light = await service.createTopic('Işık');
    const lightDuplicate = await service.createTopic('ışık');
    expect(lightDuplicate.id).toBe(light.id);

    const topics = await service.listTopics();
    expect(topics).toHaveLength(2);

    await expect(service.createTopic('   ')).rejects.toMatchObject({
      code: 'INVALID_TOPIC_NAME',
    });
  });

  it('persists theme_mode and defaults to system', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    expect(await service.getThemeMode()).toBe('system');

    await service.setThemeMode('dark');
    const reloaded = createGoalService({ db, clock, reminderAdapter: reminders });
    expect(await reloaded.getThemeMode()).toBe('dark');

    await reloaded.setThemeMode('light');
    expect(await service.getThemeMode()).toBe('light');
  });

  it('rolls back failed transactions and leaves previous state intact', async () => {
    const seedService = createGoalService({
      db,
      clock,
      reminderAdapter: reminders,
    });
    const goal = await seedService.createGoal({
      title: 'Günlük yazma',
      targetDays: 30,
      reminderEnabled: true,
      reminderTimeHhmm: '21:00',
    });
    await seedService.toggleCheckin(goal.id, '2026-12-19');
    reminders.scheduled.length = 0;

    let failOnWrite = true;
    const flakyDb: DatabaseAdapter = {
      execAsync: (source) => db.execAsync(source),
      getFirstAsync: (source, params) => db.getFirstAsync(source, params),
      getAllAsync: (source, params) => db.getAllAsync(source, params),
      async runAsync(
        source: string,
        params: SQLiteBindParams
      ): Promise<SQLiteRunResult> {
        const result = await db.runAsync(source, params);
        if (failOnWrite && source.trimStart().startsWith('INSERT INTO goal')) {
          throw new Error('Simulated SQLite write failure');
        }
        return result;
      },
      withTransactionAsync: (task) => db.withTransactionAsync(task),
    };

    const flakyService = createGoalService({
      db: flakyDb,
      clock,
      reminderAdapter: reminders,
    });

    // Write succeeds inside SQLite, then throws before COMMIT -> ROLLBACK must undo it.
    await expect(
      flakyService.createGoal({
        title: 'Geri alınacak hedef',
        reminderEnabled: true,
        reminderTimeHhmm: '18:00',
      })
    ).rejects.toThrow('Simulated SQLite write failure');

    await expect(
      flakyService.toggleCheckin(goal.id, '2026-12-20')
    ).rejects.toThrow('Simulated SQLite write failure');

    expect(reminders.scheduled).toEqual([]);

    const activeGoals = await seedService.listActiveGoals();
    expect(activeGoals).toHaveLength(1);
    expect(activeGoals[0].id).toBe(goal.id);
    expect(activeGoals[0].checkinDayKeys).toEqual(['2026-12-19']);

    // Serial queue must recover cleanly after a rolled-back operation.
    failOnWrite = false;
    const recovered = await flakyService.toggleCheckin(goal.id, '2026-12-20');
    expect(recovered.checkinDayKeys).toEqual(['2026-12-19', '2026-12-20']);
    expect(recovered.currentStreak).toBe(2);
  });

  it('serializes concurrent writes without transaction conflicts', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });
    const goal = await service.createGoal({ title: 'Seri test' });

    await Promise.all([
      service.toggleCheckin(goal.id, '2026-12-20'),
      service.toggleCheckin(goal.id, '2026-12-20'),
      service.toggleCheckin(goal.id, '2026-12-19'),
    ]);

    const finalState = await service.getGoalById(goal.id);
    expect(finalState?.checkinDayKeys).toEqual(['2026-12-19']);
    expect(finalState?.currentStreak).toBe(1);
  });

  it('throws GOAL_NOT_FOUND for missing goal IDs', async () => {
    const service = createGoalService({ db, clock, reminderAdapter: reminders });

    await expect(
      service.toggleCheckin('missing-id', '2026-12-20')
    ).rejects.toBeInstanceOf(DomainValidationError);
    await expect(
      service.updateGoal('missing-id', { title: 'Yeni' })
    ).rejects.toMatchObject({ code: 'GOAL_NOT_FOUND' });
    await expect(service.completeGoal('missing-id')).rejects.toMatchObject({
      code: 'GOAL_NOT_FOUND',
    });
    await expect(service.reopenGoal('missing-id')).rejects.toMatchObject({
      code: 'GOAL_NOT_FOUND',
    });
    await expect(service.deleteGoal('missing-id')).rejects.toMatchObject({
      code: 'GOAL_NOT_FOUND',
    });
  });
});
