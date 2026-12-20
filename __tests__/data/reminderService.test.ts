import type { SchedulableTriggerInputTypes } from 'expo-notifications';
import {
  ExpoReminderAdapter,
  NoopReminderAdapter,
  getGoalReminderIdentifier,
  type NotificationsClient,
} from '@/services/reminderService';

const DAILY_TRIGGER = 'daily' as SchedulableTriggerInputTypes.DAILY;

function createMockNotificationsClient(options?: {
  initiallyGranted?: boolean;
  grantedAfterRequest?: boolean;
}): {
  client: NotificationsClient;
  scheduleMock: jest.Mock;
  cancelMock: jest.Mock;
  requestPermissionsMock: jest.Mock;
} {
  const scheduleMock = jest.fn().mockResolvedValue('mock-id');
  const cancelMock = jest.fn().mockResolvedValue(undefined);
  const requestPermissionsMock = jest.fn().mockResolvedValue({
    granted: options?.grantedAfterRequest ?? true,
  });

  const client: NotificationsClient = {
    SchedulableTriggerInputTypes: {
      DAILY: DAILY_TRIGGER,
    },
    getPermissionsAsync: jest.fn().mockResolvedValue({
      granted: options?.initiallyGranted ?? true,
    }),
    requestPermissionsAsync: requestPermissionsMock,
    scheduleNotificationAsync: scheduleMock,
    cancelScheduledNotificationAsync: cancelMock,
  };

  return { client, scheduleMock, cancelMock, requestPermissionsMock };
}

describe('reminderService', () => {
  it('NoopReminderAdapter reports unsupported and safely no-ops', async () => {
    const adapter = new NoopReminderAdapter();
    expect(adapter.isSupported()).toBe(false);
    await expect(
      adapter.scheduleDailyReminder({
        goalId: 'g-1',
        title: 'Okuma',
        timeHhmm: '21:00',
      })
    ).resolves.toBeUndefined();
    await expect(adapter.cancelGoalReminder('g-1')).resolves.toBeUndefined();
  });

  it('gracefully falls back to no-op on web without loading expo-notifications', async () => {
    const loadNotifications = jest.fn();
    const adapter = new ExpoReminderAdapter({
      platformOS: 'web',
      loadNotifications,
    });

    expect(adapter.isSupported()).toBe(false);
    await expect(
      adapter.scheduleDailyReminder({
        goalId: 'g-web',
        title: 'Günlük',
        timeHhmm: '21:00',
      })
    ).resolves.toBeUndefined();
    await expect(adapter.cancelGoalReminder('g-web')).resolves.toBeUndefined();
    expect(loadNotifications).not.toHaveBeenCalled();
  });

  it('schedules and cancels deterministic daily reminders on iOS', async () => {
    const { client, scheduleMock, cancelMock, requestPermissionsMock } =
      createMockNotificationsClient({ initiallyGranted: true });
    const adapter = new ExpoReminderAdapter({
      platformOS: 'ios',
      loadNotifications: async () => client,
    });

    expect(adapter.isSupported()).toBe(true);
    await adapter.scheduleDailyReminder({
      goalId: 'goal-42',
      title: 'Kitap okuma',
      timeHhmm: '21:15',
    });

    expect(requestPermissionsMock).not.toHaveBeenCalled();
    expect(cancelMock).toHaveBeenCalledWith(
      getGoalReminderIdentifier('goal-42')
    );
    expect(scheduleMock).toHaveBeenCalledWith({
      identifier: 'jkeeping-goal-goal-42',
      content: {
        title: 'JKeeping',
        body: 'Kitap okuma için bugünkü zincirini tamamla.',
        data: { goalId: 'goal-42' },
      },
      trigger: {
        type: DAILY_TRIGGER,
        hour: 21,
        minute: 15,
      },
    });

    await adapter.cancelGoalReminder('goal-42');
    expect(cancelMock).toHaveBeenCalledTimes(2);
  });

  it('requests permission on iOS and no-ops gracefully if denied', async () => {
    const denied = createMockNotificationsClient({
      initiallyGranted: false,
      grantedAfterRequest: false,
    });
    const deniedAdapter = new ExpoReminderAdapter({
      platformOS: 'ios',
      loadNotifications: async () => denied.client,
    });

    await expect(
      deniedAdapter.scheduleDailyReminder({
        goalId: 'goal-denied',
        title: 'Eskiz',
        timeHhmm: '08:30',
      })
    ).resolves.toBeUndefined();
    expect(denied.requestPermissionsMock).toHaveBeenCalledTimes(1);
    expect(denied.scheduleMock).not.toHaveBeenCalled();
  });
});
