/**
 * Yerel takvim günü anahtarı (`YYYY-MM-DD`).
 * DST ve saat dilimi kaymalarından etkilenmemesi için daima yerel takvim günü kullanılır.
 */
export type DayKey = string;

export type ThemeMode = 'light' | 'dark' | 'system';

export type ResolvedTheme = 'light' | 'dark';

export const TARGET_DAYS_PRESETS = [7, 21, 30, 90] as const;

export type TargetDaysPreset = (typeof TARGET_DAYS_PRESETS)[number];

export const DEFAULT_TARGET_DAYS: TargetDaysPreset = 30;

export type ActiveGoalsFilter = 'all' | 'remaining' | 'completed_today';

export interface Clock {
  nowUtcMs(): number;
  todayKey(): DayKey;
}

export interface Topic {
  id: string;
  name: string;
  normalizedName: string;
  createdAtUtcMs: number;
}

export interface Goal {
  id: string;
  title: string;
  topicId: string | null;
  startDayKey: DayKey;
  targetDays: number;
  endDayKey: DayKey;
  reminderEnabled: boolean;
  reminderTimeHhmm: string | null;
  isCompleted: boolean;
  completedAtUtcMs: number | null;
  createdAtUtcMs: number;
}

export interface GoalCheckin {
  id: string;
  goalId: string;
  dayKey: DayKey;
  createdAtUtcMs: number;
}

export interface Last7DayEntry {
  dayKey: DayKey;
  completed: boolean;
  isToday: boolean;
}

export interface GoalWithStats extends Goal {
  topicName: string | null;
  currentStreak: number;
  longestStreak: number;
  completedDaysCount: number;
  completedToday: boolean;
  last7Days: Last7DayEntry[];
  checkinDayKeys: DayKey[];
}

export interface CreateGoalInput {
  title: string;
  topicId?: string | null;
  startDayKey?: DayKey;
  targetDays?: number;
  reminderEnabled?: boolean;
  reminderTimeHhmm?: string | null;
}

export interface UpdateGoalInput {
  title?: string;
  topicId?: string | null;
  startDayKey?: DayKey;
  targetDays?: number;
  reminderEnabled?: boolean;
  reminderTimeHhmm?: string | null;
}

export interface ReminderScheduleInput {
  goalId: string;
  title: string;
  timeHhmm: string;
}

export interface ReminderAdapter {
  isSupported(): boolean;
  scheduleDailyReminder(input: ReminderScheduleInput): Promise<void>;
  cancelGoalReminder(goalId: string): Promise<void>;
}

export interface ThemeStorage {
  getThemeMode(): Promise<ThemeMode>;
  setThemeMode(mode: ThemeMode): Promise<void>;
}

export interface GoalService extends ThemeStorage {
  listActiveGoals(): Promise<GoalWithStats[]>;
  listCompletedGoals(): Promise<GoalWithStats[]>;
  getGoalById(goalId: string): Promise<GoalWithStats | null>;
  createGoal(input: CreateGoalInput): Promise<GoalWithStats>;
  updateGoal(goalId: string, input: UpdateGoalInput): Promise<GoalWithStats>;
  toggleCheckin(goalId: string, dayKey: DayKey): Promise<GoalWithStats>;
  completeGoal(goalId: string): Promise<GoalWithStats>;
  reopenGoal(goalId: string): Promise<GoalWithStats>;
  restartGoal(completedGoalId: string): Promise<GoalWithStats>;
  deleteGoal(goalId: string): Promise<void>;
  listTopics(): Promise<Topic[]>;
  createTopic(name: string): Promise<Topic>;
}

export class DomainValidationError extends Error {
  readonly code:
    | 'INVALID_TITLE'
    | 'INVALID_DAY_KEY'
    | 'FUTURE_DAY_KEY'
    | 'INVALID_TARGET_DAYS'
    | 'INVALID_REMINDER_TIME'
    | 'INVALID_TOPIC_NAME'
    | 'GOAL_NOT_FOUND'
    | 'GOAL_NOT_COMPLETED';

  constructor(
    code: DomainValidationError['code'],
    message: string
  ) {
    super(message);
    this.name = 'DomainValidationError';
    this.code = code;
  }
}
