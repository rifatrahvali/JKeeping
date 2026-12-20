import { Platform } from 'react-native';
import type * as ExpoNotifications from 'expo-notifications';
import type { ReminderAdapter, ReminderScheduleInput } from '@/domain/types';

const REMINDER_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function getGoalReminderIdentifier(goalId: string): string {
  return `jkeeping-goal-${goalId}`;
}

export class NoopReminderAdapter implements ReminderAdapter {
  isSupported(): boolean {
    return false;
  }

  async scheduleDailyReminder(_input: ReminderScheduleInput): Promise<void> {
    // Web and unsupported environments gracefully no-op while settings remain persisted in SQLite.
  }

  async cancelGoalReminder(_goalId: string): Promise<void> {
    // Web and unsupported environments gracefully no-op.
  }
}

export interface NotificationsClient {
  SchedulableTriggerInputTypes: Pick<
    typeof ExpoNotifications.SchedulableTriggerInputTypes,
    'DAILY'
  >;
  getPermissionsAsync(): Promise<{ granted: boolean }>;
  requestPermissionsAsync(): Promise<{ granted: boolean }>;
  scheduleNotificationAsync: typeof ExpoNotifications.scheduleNotificationAsync;
  cancelScheduledNotificationAsync: typeof ExpoNotifications.cancelScheduledNotificationAsync;
}

export interface ExpoReminderAdapterOptions {
  platformOS?: string;
  loadNotifications?: () => Promise<NotificationsClient>;
}

async function defaultLoadNotifications(): Promise<NotificationsClient> {
  return import('expo-notifications');
}

function parseReminderTime(
  timeHhmm: string
): { hour: number; minute: number } | null {
  const match = REMINDER_TIME_PATTERN.exec(timeHhmm.trim());
  if (!match) {
    return null;
  }

  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
  };
}

export class ExpoReminderAdapter implements ReminderAdapter {
  private readonly platformOS: string;
  private readonly loadNotifications: () => Promise<NotificationsClient>;

  constructor(options: ExpoReminderAdapterOptions = {}) {
    this.platformOS = options.platformOS ?? Platform.OS;
    this.loadNotifications =
      options.loadNotifications ?? defaultLoadNotifications;
  }

  isSupported(): boolean {
    return this.platformOS === 'ios';
  }

  async scheduleDailyReminder(input: ReminderScheduleInput): Promise<void> {
    if (!this.isSupported()) {
      return;
    }

    const parsedTime = parseReminderTime(input.timeHhmm);
    if (!parsedTime) {
      return;
    }

    const notifications = await this.loadNotifications();
    const currentPermissions = await notifications.getPermissionsAsync();
    if (!currentPermissions.granted) {
      const requestedPermissions = await notifications.requestPermissionsAsync();
      if (!requestedPermissions.granted) {
        return;
      }
    }

    const identifier = getGoalReminderIdentifier(input.goalId);
    try {
      await notifications.cancelScheduledNotificationAsync(identifier);
    } catch {
      // Ignore missing prior notification errors when replacing a schedule.
    }

    await notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'JKeeping',
        body: `${input.title} için bugünkü zincirini tamamla.`,
        data: { goalId: input.goalId },
      },
      trigger: {
        type: notifications.SchedulableTriggerInputTypes.DAILY,
        hour: parsedTime.hour,
        minute: parsedTime.minute,
      },
    });
  }

  async cancelGoalReminder(goalId: string): Promise<void> {
    if (!this.isSupported()) {
      return;
    }

    const notifications = await this.loadNotifications();
    try {
      await notifications.cancelScheduledNotificationAsync(
        getGoalReminderIdentifier(goalId)
      );
    } catch {
      // Ignore if the notification was not previously scheduled.
    }
  }
}

export function createDefaultReminderAdapter(): ReminderAdapter {
  if (Platform.OS === 'ios') {
    return new ExpoReminderAdapter();
  }
  return new NoopReminderAdapter();
}
