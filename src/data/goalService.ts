import { SystemClock } from '@/domain/clock';
import { compareDayKeys, parseDayKey } from '@/domain/dayKey';
import {
  computeCurrentStreak,
  computeEndDayKey,
  computeLast7Days,
  computeLongestStreak,
} from '@/domain/streak';
import {
  DEFAULT_TARGET_DAYS,
  DomainValidationError,
  type Clock,
  type CreateGoalInput,
  type DayKey,
  type GoalService,
  type GoalWithStats,
  type ReminderAdapter,
  type ThemeMode,
  type Topic,
  type UpdateGoalInput,
} from '@/domain/types';
import { createDefaultReminderAdapter } from '@/services/reminderService';
import { openJKeepingDatabase, type DatabaseAdapter } from './database';

const THEME_MODE_SETTING_KEY = 'theme_mode';
const REMINDER_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

interface TopicRow {
  id: string;
  name: string;
  normalized_name: string;
  created_at_utc_ms: number;
}

interface GoalRow {
  id: string;
  title: string;
  topic_id: string | null;
  start_day_key: DayKey;
  target_days: number;
  end_day_key: DayKey;
  reminder_enabled: number;
  reminder_time_hhmm: string | null;
  is_completed: number;
  completed_at_utc_ms: number | null;
  created_at_utc_ms: number;
}

interface GoalWithTopicRow extends GoalRow {
  topic_name: string | null;
}

interface CheckinRow {
  goal_id: string;
  day_key: DayKey;
}

interface SettingRow {
  value: string;
}

interface IdRow {
  id: string;
}

let fallbackIdCounter = 0;

function generateId(): string {
  const cryptoRef = (
    globalThis as { crypto?: { randomUUID?: () => string } }
  ).crypto;
  if (typeof cryptoRef?.randomUUID === 'function') {
    return cryptoRef.randomUUID();
  }

  fallbackIdCounter += 1;
  const timePart = Date.now().toString(36);
  const counterPart = fallbackIdCounter.toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${timePart}-${counterPart}-${randomPart}`;
}

function validateTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (trimmed.length === 0) {
    throw new DomainValidationError(
      'INVALID_TITLE',
      'Hedef adı boş olamaz.'
    );
  }
  return trimmed;
}

function validateTargetDays(targetDays: number): number {
  if (!Number.isInteger(targetDays) || targetDays <= 0) {
    throw new DomainValidationError(
      'INVALID_TARGET_DAYS',
      `Hedef süresi pozitif bir tam sayı olmalıdır: ${targetDays}.`
    );
  }
  return targetDays;
}

function validateReminderTime(rawTime: string): string {
  const trimmed = rawTime.trim();
  if (!REMINDER_TIME_PATTERN.test(trimmed)) {
    throw new DomainValidationError(
      'INVALID_REMINDER_TIME',
      `Hatırlatıcı saati SS:DD biçiminde olmalıdır: "${rawTime}".`
    );
  }
  return trimmed;
}

function normalizeTopicName(rawName: string): {
  name: string;
  normalizedName: string;
} {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (name.length === 0) {
    throw new DomainValidationError(
      'INVALID_TOPIC_NAME',
      'Konu adı boş olamaz.'
    );
  }

  const normalizedName = name
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFC');

  return { name, normalizedName };
}

function parseThemeMode(value: string | undefined): ThemeMode {
  if (value === 'light' || value === 'dark' || value === 'system') {
    return value;
  }
  return 'system';
}

function mapTopicRow(row: TopicRow): Topic {
  return {
    id: row.id,
    name: row.name,
    normalizedName: row.normalized_name,
    createdAtUtcMs: row.created_at_utc_ms,
  };
}

function buildGoalWithStats(
  row: GoalWithTopicRow,
  checkinDayKeys: DayKey[],
  todayKey: DayKey
): GoalWithStats {
  const uniqueSorted = Array.from(new Set(checkinDayKeys)).sort();
  return {
    id: row.id,
    title: row.title,
    topicId: row.topic_id,
    topicName: row.topic_name,
    startDayKey: row.start_day_key,
    targetDays: row.target_days,
    endDayKey: row.end_day_key,
    reminderEnabled: row.reminder_enabled === 1,
    reminderTimeHhmm: row.reminder_time_hhmm,
    isCompleted: row.is_completed === 1,
    completedAtUtcMs: row.completed_at_utc_ms,
    createdAtUtcMs: row.created_at_utc_ms,
    currentStreak: computeCurrentStreak(uniqueSorted, todayKey),
    longestStreak: computeLongestStreak(uniqueSorted),
    completedDaysCount: uniqueSorted.length,
    completedToday: uniqueSorted.includes(todayKey),
    last7Days: computeLast7Days(uniqueSorted, todayKey),
    checkinDayKeys: uniqueSorted,
  };
}

const GOAL_SELECT_PREFIX = `
  SELECT
    g.id,
    g.title,
    g.topic_id,
    g.start_day_key,
    g.target_days,
    g.end_day_key,
    g.reminder_enabled,
    g.reminder_time_hhmm,
    g.is_completed,
    g.completed_at_utc_ms,
    g.created_at_utc_ms,
    t.name AS topic_name
  FROM goals g
  LEFT JOIN topics t ON t.id = g.topic_id
`;

export interface CreateGoalServiceOptions {
  db: DatabaseAdapter;
  clock?: Clock;
  reminderAdapter?: ReminderAdapter;
}

export function createGoalService(
  options: CreateGoalServiceOptions
): GoalService {
  const { db } = options;
  const clock = options.clock ?? new SystemClock();
  const reminderAdapter =
    options.reminderAdapter ?? createDefaultReminderAdapter();

  let operationQueue: Promise<void> = Promise.resolve();

  function runExclusive<T>(task: () => Promise<T>): Promise<T> {
    const result = operationQueue.then(task, task);
    operationQueue = result.then(
      () => undefined,
      () => undefined
    );
    return result;
  }

  async function hydrateGoals(
    rows: GoalWithTopicRow[],
    todayKey: DayKey
  ): Promise<GoalWithStats[]> {
    if (rows.length === 0) {
      return [];
    }

    const placeholders = rows.map(() => '?').join(', ');
    const goalIds = rows.map((row) => row.id);
    const checkinRows = await db.getAllAsync<CheckinRow>(
      `SELECT goal_id, day_key FROM goal_checkins WHERE goal_id IN (${placeholders}) ORDER BY day_key ASC`,
      goalIds
    );

    const checkinsByGoal = new Map<string, DayKey[]>();
    for (const checkin of checkinRows) {
      const existing = checkinsByGoal.get(checkin.goal_id);
      if (existing) {
        existing.push(checkin.day_key);
      } else {
        checkinsByGoal.set(checkin.goal_id, [checkin.day_key]);
      }
    }

    return rows.map((row) =>
      buildGoalWithStats(row, checkinsByGoal.get(row.id) ?? [], todayKey)
    );
  }

  async function loadGoalWithStats(
    goalId: string,
    todayKey: DayKey
  ): Promise<GoalWithStats | null> {
    const row = await db.getFirstAsync<GoalWithTopicRow>(
      `${GOAL_SELECT_PREFIX} WHERE g.id = ?`,
      [goalId]
    );
    if (!row) {
      return null;
    }

    const checkins = await db.getAllAsync<CheckinRow>(
      'SELECT goal_id, day_key FROM goal_checkins WHERE goal_id = ? ORDER BY day_key ASC',
      [goalId]
    );
    return buildGoalWithStats(
      row,
      checkins.map((entry) => entry.day_key),
      todayKey
    );
  }

  async function safeScheduleReminder(goal: GoalWithStats): Promise<void> {
    if (goal.isCompleted || !goal.reminderEnabled || !goal.reminderTimeHhmm) {
      return;
    }

    try {
      await reminderAdapter.scheduleDailyReminder({
        goalId: goal.id,
        title: goal.title,
        timeHhmm: goal.reminderTimeHhmm,
      });
    } catch {
      // OS notification errors must not roll back or hide persisted goal changes.
    }
  }

  async function safeCancelReminder(goalId: string): Promise<void> {
    try {
      await reminderAdapter.cancelGoalReminder(goalId);
    } catch {
      // OS notification cancellation errors must not fail persisted goal changes.
    }
  }

  return {
    async listActiveGoals(): Promise<GoalWithStats[]> {
      return runExclusive(async () => {
        const rows = await db.getAllAsync<GoalWithTopicRow>(
          `${GOAL_SELECT_PREFIX} WHERE g.is_completed = 0 ORDER BY g.created_at_utc_ms DESC, g.id ASC`,
          []
        );
        return hydrateGoals(rows, clock.todayKey());
      });
    },

    async listCompletedGoals(): Promise<GoalWithStats[]> {
      return runExclusive(async () => {
        const rows = await db.getAllAsync<GoalWithTopicRow>(
          `${GOAL_SELECT_PREFIX} WHERE g.is_completed = 1 ORDER BY COALESCE(g.completed_at_utc_ms, g.created_at_utc_ms) DESC, g.id ASC`,
          []
        );
        return hydrateGoals(rows, clock.todayKey());
      });
    },

    async getGoalById(goalId: string): Promise<GoalWithStats | null> {
      return runExclusive(async () =>
        loadGoalWithStats(goalId, clock.todayKey())
      );
    },

    async createGoal(input: CreateGoalInput): Promise<GoalWithStats> {
      return runExclusive(async () => {
        const title = validateTitle(input.title);
        const startDayKey = input.startDayKey ?? clock.todayKey();
        parseDayKey(startDayKey);
        const targetDays = validateTargetDays(
          input.targetDays ?? DEFAULT_TARGET_DAYS
        );
        const endDayKey = computeEndDayKey(startDayKey, targetDays);
        const reminderEnabled = input.reminderEnabled ?? false;

        let reminderTimeHhmm: string | null = null;
        if (reminderEnabled) {
          if (
            input.reminderTimeHhmm == null ||
            input.reminderTimeHhmm.trim().length === 0
          ) {
            throw new DomainValidationError(
              'INVALID_REMINDER_TIME',
              'Hatırlatıcı etkinleştirildiğinde saat girilmelidir.'
            );
          }
          reminderTimeHhmm = validateReminderTime(input.reminderTimeHhmm);
        } else if (
          input.reminderTimeHhmm != null &&
          input.reminderTimeHhmm.trim().length > 0
        ) {
          reminderTimeHhmm = validateReminderTime(input.reminderTimeHhmm);
        }

        const goalId = generateId();
        const topicId = input.topicId ?? null;
        const createdAtUtcMs = clock.nowUtcMs();

        await db.withTransactionAsync(async () => {
          await db.runAsync(
            `INSERT INTO goals (
              id, title, topic_id, start_day_key, target_days, end_day_key,
              reminder_enabled, reminder_time_hhmm, is_completed,
              completed_at_utc_ms, created_at_utc_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?)`,
            [
              goalId,
              title,
              topicId,
              startDayKey,
              targetDays,
              endDayKey,
              reminderEnabled ? 1 : 0,
              reminderTimeHhmm,
              createdAtUtcMs,
            ]
          );
        });

        const created = await loadGoalWithStats(goalId, clock.todayKey());
        if (!created) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Oluşturulan hedef okunamadı.'
          );
        }

        if (created.reminderEnabled && created.reminderTimeHhmm) {
          await safeScheduleReminder(created);
        }

        return created;
      });
    },

    async updateGoal(
      goalId: string,
      input: UpdateGoalInput
    ): Promise<GoalWithStats> {
      return runExclusive(async () => {
        const existing = await db.getFirstAsync<GoalRow>(
          'SELECT * FROM goals WHERE id = ?',
          [goalId]
        );
        if (!existing) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Güncellenecek hedef bulunamadı.'
          );
        }

        const title =
          input.title !== undefined ? validateTitle(input.title) : existing.title;
        const topicId =
          input.topicId !== undefined ? input.topicId : existing.topic_id;
        const startDayKey =
          input.startDayKey !== undefined
            ? input.startDayKey
            : existing.start_day_key;
        parseDayKey(startDayKey);
        const targetDays =
          input.targetDays !== undefined
            ? validateTargetDays(input.targetDays)
            : existing.target_days;
        const endDayKey = computeEndDayKey(startDayKey, targetDays);
        const reminderEnabled =
          input.reminderEnabled !== undefined
            ? input.reminderEnabled
            : existing.reminder_enabled === 1;

        let reminderTimeHhmm: string | null;
        if (input.reminderTimeHhmm !== undefined) {
          if (
            input.reminderTimeHhmm === null ||
            input.reminderTimeHhmm.trim().length === 0
          ) {
            if (reminderEnabled) {
              throw new DomainValidationError(
                'INVALID_REMINDER_TIME',
                'Hatırlatıcı etkinleştirildiğinde saat girilmelidir.'
              );
            }
            reminderTimeHhmm = null;
          } else {
            reminderTimeHhmm = validateReminderTime(input.reminderTimeHhmm);
          }
        } else {
          if (reminderEnabled && existing.reminder_time_hhmm == null) {
            throw new DomainValidationError(
              'INVALID_REMINDER_TIME',
              'Hatırlatıcı etkinleştirildiğinde saat girilmelidir.'
            );
          }
          reminderTimeHhmm = existing.reminder_time_hhmm;
        }

        await db.withTransactionAsync(async () => {
          await db.runAsync(
            `UPDATE goals SET
              title = ?,
              topic_id = ?,
              start_day_key = ?,
              target_days = ?,
              end_day_key = ?,
              reminder_enabled = ?,
              reminder_time_hhmm = ?
            WHERE id = ?`,
            [
              title,
              topicId,
              startDayKey,
              targetDays,
              endDayKey,
              reminderEnabled ? 1 : 0,
              reminderTimeHhmm,
              goalId,
            ]
          );
        });

        const updated = await loadGoalWithStats(goalId, clock.todayKey());
        if (!updated) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Güncellenen hedef okunamadı.'
          );
        }

        if (!updated.isCompleted && updated.reminderEnabled && updated.reminderTimeHhmm) {
          await safeScheduleReminder(updated);
        } else {
          await safeCancelReminder(goalId);
        }

        return updated;
      });
    },

    async toggleCheckin(goalId: string, dayKey: DayKey): Promise<GoalWithStats> {
      return runExclusive(async () => {
        parseDayKey(dayKey);
        const todayKey = clock.todayKey();
        if (compareDayKeys(dayKey, todayKey) > 0) {
          throw new DomainValidationError(
            'FUTURE_DAY_KEY',
            'Gelecek tarihlere tamamlama işareti eklenemez.'
          );
        }

        await db.withTransactionAsync(async () => {
          const goalRow = await db.getFirstAsync<IdRow>(
            'SELECT id FROM goals WHERE id = ?',
            [goalId]
          );
          if (!goalRow) {
            throw new DomainValidationError(
              'GOAL_NOT_FOUND',
              'Hedef bulunamadı.'
            );
          }

          const existingCheckin = await db.getFirstAsync<IdRow>(
            'SELECT id FROM goal_checkins WHERE goal_id = ? AND day_key = ?',
            [goalId, dayKey]
          );

          if (existingCheckin) {
            await db.runAsync(
              'DELETE FROM goal_checkins WHERE goal_id = ? AND day_key = ?',
              [goalId, dayKey]
            );
          } else {
            await db.runAsync(
              'INSERT INTO goal_checkins (id, goal_id, day_key, created_at_utc_ms) VALUES (?, ?, ?, ?)',
              [generateId(), goalId, dayKey, clock.nowUtcMs()]
            );
          }
        });

        const updated = await loadGoalWithStats(goalId, todayKey);
        if (!updated) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Hedef okunamadı.'
          );
        }
        return updated;
      });
    },

    async completeGoal(goalId: string): Promise<GoalWithStats> {
      return runExclusive(async () => {
        await db.withTransactionAsync(async () => {
          const existing = await db.getFirstAsync<GoalRow>(
            'SELECT * FROM goals WHERE id = ?',
            [goalId]
          );
          if (!existing) {
            throw new DomainValidationError(
              'GOAL_NOT_FOUND',
              'Tamamlanacak hedef bulunamadı.'
            );
          }

          if (existing.is_completed !== 1) {
            await db.runAsync(
              'UPDATE goals SET is_completed = 1, completed_at_utc_ms = ? WHERE id = ?',
              [clock.nowUtcMs(), goalId]
            );
          }
        });

        const updated = await loadGoalWithStats(goalId, clock.todayKey());
        if (!updated) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Tamamlanan hedef okunamadı.'
          );
        }

        await safeCancelReminder(goalId);
        return updated;
      });
    },

    async reopenGoal(goalId: string): Promise<GoalWithStats> {
      return runExclusive(async () => {
        await db.withTransactionAsync(async () => {
          const existing = await db.getFirstAsync<IdRow>(
            'SELECT id FROM goals WHERE id = ?',
            [goalId]
          );
          if (!existing) {
            throw new DomainValidationError(
              'GOAL_NOT_FOUND',
              'Yeniden açılacak hedef bulunamadı.'
            );
          }

          await db.runAsync(
            'UPDATE goals SET is_completed = 0, completed_at_utc_ms = NULL WHERE id = ?',
            [goalId]
          );
        });

        const updated = await loadGoalWithStats(goalId, clock.todayKey());
        if (!updated) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Yeniden açılan hedef okunamadı.'
          );
        }

        if (updated.reminderEnabled && updated.reminderTimeHhmm) {
          await safeScheduleReminder(updated);
        }

        return updated;
      });
    },

    async restartGoal(completedGoalId: string): Promise<GoalWithStats> {
      return runExclusive(async () => {
        const newGoalId = generateId();
        const todayKey = clock.todayKey();
        const createdAtUtcMs = clock.nowUtcMs();

        await db.withTransactionAsync(async () => {
          const existing = await db.getFirstAsync<GoalRow>(
            'SELECT * FROM goals WHERE id = ?',
            [completedGoalId]
          );
          if (!existing) {
            throw new DomainValidationError(
              'GOAL_NOT_FOUND',
              'Tekrar başlatılacak hedef bulunamadı.'
            );
          }

          if (existing.is_completed !== 1) {
            throw new DomainValidationError(
              'GOAL_NOT_COMPLETED',
              'Yalnızca tamamlanmış hedefler tekrar başlatılabilir.'
            );
          }

          const endDayKey = computeEndDayKey(todayKey, existing.target_days);

          await db.runAsync(
            `INSERT INTO goals (
              id, title, topic_id, start_day_key, target_days, end_day_key,
              reminder_enabled, reminder_time_hhmm, is_completed,
              completed_at_utc_ms, created_at_utc_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?)`,
            [
              newGoalId,
              existing.title,
              existing.topic_id,
              todayKey,
              existing.target_days,
              endDayKey,
              existing.reminder_enabled,
              existing.reminder_time_hhmm,
              createdAtUtcMs,
            ]
          );
        });

        const created = await loadGoalWithStats(newGoalId, todayKey);
        if (!created) {
          throw new DomainValidationError(
            'GOAL_NOT_FOUND',
            'Yeni oluşturulan hedef okunamadı.'
          );
        }

        if (created.reminderEnabled && created.reminderTimeHhmm) {
          await safeScheduleReminder(created);
        }

        return created;
      });
    },

    async deleteGoal(goalId: string): Promise<void> {
      return runExclusive(async () => {
        await db.withTransactionAsync(async () => {
          const result = await db.runAsync('DELETE FROM goals WHERE id = ?', [
            goalId,
          ]);
          if (result.changes === 0) {
            throw new DomainValidationError(
              'GOAL_NOT_FOUND',
              'Silinecek hedef bulunamadı.'
            );
          }
        });

        await safeCancelReminder(goalId);
      });
    },

    async listTopics(): Promise<Topic[]> {
      return runExclusive(async () => {
        const rows = await db.getAllAsync<TopicRow>(
          'SELECT id, name, normalized_name, created_at_utc_ms FROM topics ORDER BY normalized_name ASC',
          []
        );
        return rows.map(mapTopicRow);
      });
    },

    async createTopic(rawName: string): Promise<Topic> {
      return runExclusive(async () => {
        const { name, normalizedName } = normalizeTopicName(rawName);
        let resultTopic: Topic | null = null;

        await db.withTransactionAsync(async () => {
          const existing = await db.getFirstAsync<TopicRow>(
            'SELECT id, name, normalized_name, created_at_utc_ms FROM topics WHERE normalized_name = ?',
            [normalizedName]
          );
          if (existing) {
            resultTopic = mapTopicRow(existing);
            return;
          }

          const id = generateId();
          const createdAtUtcMs = clock.nowUtcMs();
          await db.runAsync(
            'INSERT INTO topics (id, name, normalized_name, created_at_utc_ms) VALUES (?, ?, ?, ?)',
            [id, name, normalizedName, createdAtUtcMs]
          );
          resultTopic = {
            id,
            name,
            normalizedName,
            createdAtUtcMs,
          };
        });

        if (!resultTopic) {
          throw new DomainValidationError(
            'INVALID_TOPIC_NAME',
            'Konu oluşturulamadı.'
          );
        }

        return resultTopic;
      });
    },

    async getThemeMode(): Promise<ThemeMode> {
      return runExclusive(async () => {
        const row = await db.getFirstAsync<SettingRow>(
          'SELECT value FROM app_settings WHERE key = ?',
          [THEME_MODE_SETTING_KEY]
        );
        return parseThemeMode(row?.value);
      });
    },

    async setThemeMode(mode: ThemeMode): Promise<void> {
      return runExclusive(async () => {
        await db.withTransactionAsync(async () => {
          await db.runAsync(
            'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
            [THEME_MODE_SETTING_KEY, mode]
          );
        });
      });
    },
  };
}

let defaultServicePromise: Promise<GoalService> | null = null;
let defaultGoalServiceFacade: GoalService | null = null;

function resolveDefaultGoalService(): Promise<GoalService> {
  if (!defaultServicePromise) {
    defaultServicePromise = openJKeepingDatabase()
      .then((db) =>
        createGoalService({
          db,
          clock: new SystemClock(),
          reminderAdapter: createDefaultReminderAdapter(),
        })
      )
      .catch((error: unknown) => {
        defaultServicePromise = null;
        throw error;
      });
  }

  return defaultServicePromise;
}

export function getDefaultGoalService(): GoalService {
  if (!defaultGoalServiceFacade) {
    defaultGoalServiceFacade = {
      listActiveGoals: async () =>
        (await resolveDefaultGoalService()).listActiveGoals(),
      listCompletedGoals: async () =>
        (await resolveDefaultGoalService()).listCompletedGoals(),
      getGoalById: async (goalId) =>
        (await resolveDefaultGoalService()).getGoalById(goalId),
      createGoal: async (input) =>
        (await resolveDefaultGoalService()).createGoal(input),
      updateGoal: async (goalId, input) =>
        (await resolveDefaultGoalService()).updateGoal(goalId, input),
      toggleCheckin: async (goalId, dayKey) =>
        (await resolveDefaultGoalService()).toggleCheckin(goalId, dayKey),
      completeGoal: async (goalId) =>
        (await resolveDefaultGoalService()).completeGoal(goalId),
      reopenGoal: async (goalId) =>
        (await resolveDefaultGoalService()).reopenGoal(goalId),
      restartGoal: async (completedGoalId) =>
        (await resolveDefaultGoalService()).restartGoal(completedGoalId),
      deleteGoal: async (goalId) =>
        (await resolveDefaultGoalService()).deleteGoal(goalId),
      listTopics: async () =>
        (await resolveDefaultGoalService()).listTopics(),
      createTopic: async (name) =>
        (await resolveDefaultGoalService()).createTopic(name),
      getThemeMode: async () =>
        (await resolveDefaultGoalService()).getThemeMode(),
      setThemeMode: async (mode) =>
        (await resolveDefaultGoalService()).setThemeMode(mode),
    };
  }

  return defaultGoalServiceFacade;
}
