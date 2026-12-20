import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import type { SQLiteBindParams, SQLiteRunResult } from 'expo-sqlite';
import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ActiveGoalsScreen from '@/app/active-goals';
import CompletedScreen from '@/app/completed';
import TodayScreen from '@/app/today';
import {
  createGoalService,
  migrateDatabase,
  type DatabaseAdapter,
} from '@/data';
import { FakeClock } from '@/domain';
import type { GoalService, ReminderAdapter } from '@/domain/types';
import { GoalsProvider } from '@/state';
import { DARK_COLORS, LIGHT_COLORS, ThemeProvider } from '@/theme';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn(() => true);

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    replace: (...args: unknown[]) => mockReplace(...args),
    back: (...args: unknown[]) => mockBack(...args),
    canGoBack: () => mockCanGoBack(),
  },
}));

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

function createMemorySqliteAdapter(): DatabaseAdapter & { close(): void } {
  const { DatabaseSync } = jest.requireActual<NodeSqliteModule>('node:sqlite');
  const db = new DatabaseSync(':memory:');
  const normalize = (params: SQLiteBindParams) =>
    Array.isArray(params) ? params : [params];

  return {
    async execAsync(source: string): Promise<void> {
      db.exec(source);
    },
    async runAsync(
      source: string,
      params: SQLiteBindParams
    ): Promise<SQLiteRunResult> {
      const result = db.prepare(source).run(...normalize(params));
      return {
        changes: Number(result.changes),
        lastInsertRowId: Number(result.lastInsertRowid),
      };
    },
    async getFirstAsync<T>(
      source: string,
      params: SQLiteBindParams
    ): Promise<T | null> {
      const row = db.prepare(source).get(...normalize(params));
      return row ? ({ ...row } as T) : null;
    },
    async getAllAsync<T>(
      source: string,
      params: SQLiteBindParams
    ): Promise<T[]> {
      const rows = db.prepare(source).all(...normalize(params));
      return rows.map((row) => ({ ...row }) as T);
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

const NOOP_REMINDERS: ReminderAdapter = {
  isSupported: () => false,
  scheduleDailyReminder: async () => undefined,
  cancelGoalReminder: async () => undefined,
};

const MOBILE_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

async function createTestEnv(initialDayKey = '2026-12-20') {
  const db = createMemorySqliteAdapter();
  await migrateDatabase(db);
  const clock = new FakeClock(initialDayKey);
  const service = createGoalService({
    db,
    clock,
    reminderAdapter: NOOP_REMINDERS,
  });
  return { db, clock, service };
}

function renderWithProviders(
  ui: ReactNode,
  service: GoalService,
  clock: FakeClock,
  initialMode: 'light' | 'dark' = 'light'
) {
  return render(
    <SafeAreaProvider initialMetrics={MOBILE_METRICS}>
      <ThemeProvider initialMode={initialMode}>
        <GoalsProvider service={service} clock={clock}>
          {ui}
        </GoalsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

describe('Core screens (Today, Active Goals, Completed)', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
    mockBack.mockClear();
    mockCanGoBack.mockReturnValue(true);
    const spy = jest.spyOn(
      require('react-native'),
      'useWindowDimensions'
    ) as jest.MockedFunction<typeof useWindowDimensions>;
    spy.mockReturnValue({
      width: 390,
      height: 844,
      scale: 3,
      fontScale: 1,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('TodayScreen shows empty state when there are no active goals', async () => {
    const env = await createTestEnv();
    try {
      await renderWithProviders(<TodayScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByText('Henüz aktif hedef yok')).toBeTruthy();
      });
      expect(screen.getByText('0/0 tamam')).toBeTruthy();
      expect(screen.getByText('0 gün en uzun')).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Aktif' })).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Biten' })).toBeTruthy();

      await fireEvent.press(
        screen.getByRole('button', { name: 'Yeni hedef ekle' })
      );
      expect(mockPush).toHaveBeenCalledWith('/new-goal');

      await fireEvent.press(screen.getByRole('tab', { name: 'Biten' }));
      expect(mockReplace).toHaveBeenCalledWith('/completed');
    } finally {
      env.db.close();
    }
  });

  it('TodayScreen renders subtitles, toggles check-in live, and navigates', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      const reading = await env.service.createGoal({
        title: 'Kitap okuma',
        startDayKey: '2026-12-10',
        targetDays: 30,
      });
      // Dün ve önceki gün işaretli -> 2 gün seri, bugün tamamlanmadı.
      await env.service.toggleCheckin(reading.id, '2026-12-18');
      await env.service.toggleCheckin(reading.id, '2026-12-19');

      await env.service.createGoal({
        title: 'Eskiz defteri',
        startDayKey: '2026-12-20',
        targetDays: 21,
      });

      await renderWithProviders(<TodayScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByText('Kitap okuma')).toBeTruthy();
      });

      expect(screen.getByText("2 gün seri · 9 Oca'a kadar")).toBeTruthy();
      expect(screen.getByText("0/21 gün · 10 Oca'a kadar")).toBeTruthy();
      expect(screen.getByText('0/2 tamam')).toBeTruthy();
      expect(screen.getByText('2 gün en uzun')).toBeTruthy();

      // Bugün tamamla
      const completeBtn = screen.getByRole('button', {
        name: 'Kitap okuma hedefini bugün tamamla',
      });
      expect(StyleSheet.flatten(completeBtn.props.style).backgroundColor).toBe(
        LIGHT_COLORS.stone
      );

      await fireEvent.press(completeBtn);

      await waitFor(() => {
        expect(screen.getByText('3 gün seri · Bugün tamam')).toBeTruthy();
      });
      expect(screen.getByText('1/2 tamam')).toBeTruthy();
      expect(screen.getByText('3 gün en uzun')).toBeTruthy();

      const doneBtn = screen.getByRole('button', {
        name: 'Kitap okuma hedefi bugün yapıldı, geri al',
      });
      expect(StyleSheet.flatten(doneBtn.props.style).backgroundColor).toBe(
        LIGHT_COLORS.peach
      );

      // Tüm aktif hedefler linki
      await fireEvent.press(
        screen.getByRole('button', { name: 'Tüm aktif hedefler (2)' })
      );
      expect(mockPush).toHaveBeenCalledWith('/active-goals');

      // Detay sayfasına geçiş
      await fireEvent.press(
        screen.getByRole('button', { name: /Kitap okuma, .* detayları aç/ })
      );
      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/goal/[id]',
        params: { id: reading.id },
      });
    } finally {
      env.db.close();
    }
  });

  it('ActiveGoalsScreen filters goals and displays 7-day mini dots', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      const english = await env.service.createGoal({
        title: 'İngilizce',
        startDayKey: '2026-12-08',
        targetDays: 30,
      });
      await env.service.toggleCheckin(english.id, '2026-12-19');
      await env.service.toggleCheckin(english.id, '2026-12-20');

      const sketch = await env.service.createGoal({
        title: 'Eskiz defteri',
        startDayKey: '2026-12-20',
        targetDays: 21,
      });

      await renderWithProviders(
        <ActiveGoalsScreen />,
        env.service,
        env.clock,
        'dark'
      );

      await waitFor(() => {
        expect(screen.getByText('İngilizce')).toBeTruthy();
        expect(screen.getByText('Eskiz defteri')).toBeTruthy();
      });

      expect(screen.getByRole('tab', { name: 'Tümü (2)' })).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Kalan (1)' })).toBeTruthy();
      expect(screen.getByRole('tab', { name: 'Bugün tamam (1)' })).toBeTruthy();

      // Kalan filtresi: tamamlanmamış bugünkü halka koyu temada şeffaf + muted çerçeveli
      await fireEvent.press(screen.getByRole('tab', { name: 'Kalan (1)' }));
      expect(screen.getByText('Eskiz defteri')).toBeTruthy();
      expect(screen.queryByText('İngilizce')).toBeNull();
      const pendingDot = screen.getByTestId('mini-dot-2026-12-20');
      expect(StyleSheet.flatten(pendingDot.props.style).backgroundColor).toBe(
        'transparent'
      );
      expect(StyleSheet.flatten(pendingDot.props.style).borderColor).toBe(
        DARK_COLORS.muted
      );

      // Bugün tamam filtresi: tamamlanan nokta koyu tema accent renginde
      await fireEvent.press(
        screen.getByRole('tab', { name: 'Bugün tamam (1)' })
      );
      expect(screen.getByText('İngilizce')).toBeTruthy();
      expect(screen.queryByText('Eskiz defteri')).toBeNull();
      const doneDot = screen.getByTestId('mini-dot-2026-12-20');
      expect(StyleSheet.flatten(doneDot.props.style).backgroundColor).toBe(
        DARK_COLORS.accent
      );

      // Geri düğmesi
      await fireEvent.press(screen.getByRole('button', { name: 'Geri' }));
      expect(mockBack).toHaveBeenCalledTimes(1);

      // Tümü'ye dön ve Eskiz defteri aç
      await fireEvent.press(screen.getByRole('tab', { name: 'Tümü (2)' }));
      await fireEvent.press(
        screen.getByRole('button', { name: /Eskiz defteri,/ })
      );
      expect(mockPush).toHaveBeenCalledWith({
        pathname: '/goal/[id]',
        params: { id: sketch.id },
      });
    } finally {
      env.db.close();
    }
  });

  it('CompletedScreen displays empty state and supports Tekrar preserving archive', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      const { unmount } = await renderWithProviders(
        <CompletedScreen />,
        env.service,
        env.clock
      );

      await waitFor(() => {
        expect(screen.getByText('Biten hedef yok')).toBeTruthy();
      });
      await unmount();

      const walk = await env.service.createGoal({
        title: 'Sabah yürüyüşü',
        startDayKey: '2026-11-19',
        targetDays: 21,
      });
      await env.service.toggleCheckin(walk.id, '2026-12-08');
      await env.service.toggleCheckin(walk.id, '2026-12-09');
      await env.service.completeGoal(walk.id);

      await renderWithProviders(<CompletedScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByText('Sabah yürüyüşü')).toBeTruthy();
      });

      expect(screen.getByText('1 hedef')).toBeTruthy();
      expect(screen.getByText('Toplam 2 gün')).toBeTruthy();
      expect(screen.getByText('2/21 gün · 19 Kas – 10 Ara')).toBeTruthy();
      expect(
        screen.getByText('Tamamlanan zincirler burada saklanır.')
      ).toBeTruthy();

      await act(async () => {
        await fireEvent.press(
          screen.getByRole('button', {
            name: 'Sabah yürüyüşü hedefini tekrar başlat',
          })
        );
      });

      await waitFor(() => {
        expect(
          screen.getByText(
            '"Sabah yürüyüşü" bugünden itibaren tekrar başlatıldı.'
          )
        ).toBeTruthy();
      });

      const activeGoals = await env.service.listActiveGoals();
      const completedGoals = await env.service.listCompletedGoals();
      expect(activeGoals).toHaveLength(1);
      expect(activeGoals[0].title).toBe('Sabah yürüyüşü');
      expect(activeGoals[0].startDayKey).toBe('2026-12-20');
      expect(completedGoals).toHaveLength(1);
      expect(completedGoals[0].id).toBe(walk.id);

      await fireEvent.press(
        screen.getByRole('button', { name: 'Aktif listeye git' })
      );
      expect(mockReplace).toHaveBeenCalledWith('/today');
    } finally {
      env.db.close();
    }
  });
});
