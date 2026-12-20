import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import type { SQLiteBindParams, SQLiteRunResult } from 'expo-sqlite';
import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import GoalDetailScreen from '@/app/goal/[id]';
import NewGoalScreen from '@/app/new-goal';
import TodayScreen from '@/app/today';
import {
  createGoalService,
  migrateDatabase,
  type DatabaseAdapter,
} from '@/data';
import { FakeClock } from '@/domain';
import type { GoalService, ReminderAdapter } from '@/domain/types';
import { GoalsProvider } from '@/state';
import { ThemeProvider } from '@/theme';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockBack = jest.fn();
const mockCanGoBack = jest.fn(() => true);
let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    replace: (...args: unknown[]) => mockReplace(...args),
    back: (...args: unknown[]) => mockBack(...args),
    canGoBack: () => mockCanGoBack(),
  },
  useLocalSearchParams: () => mockParams,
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

function mockWindowWidth(width: number, height = 844) {
  const spy = jest.spyOn(
    require('react-native'),
    'useWindowDimensions'
  ) as jest.MockedFunction<typeof useWindowDimensions>;
  spy.mockReturnValue({ width, height, scale: 2, fontScale: 1 });
  return spy;
}

describe('Goal detail, chain calendar, new goal, and master-detail', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
    mockBack.mockClear();
    mockCanGoBack.mockReturnValue(true);
    mockParams = {};
    mockWindowWidth(390, 844);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('GoalDetailScreen renders connected calendar days, toggles past days, and protects future days', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      const goal = await env.service.createGoal({
        title: 'Kitap okuma',
        startDayKey: '2026-12-01',
        targetDays: 30,
      });
      await env.service.toggleCheckin(goal.id, '2026-12-17');
      await env.service.toggleCheckin(goal.id, '2026-12-18');
      await env.service.toggleCheckin(goal.id, '2026-12-19');

      mockParams = { id: goal.id };
      await renderWithProviders(<GoalDetailScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByText('Kitap okuma')).toBeTruthy();
      });

      expect(screen.getByText('3 gün')).toBeTruthy();
      expect(screen.getByText('En uzun seri · 3 gün')).toBeTruthy();
      expect(screen.getByText('Aralık')).toBeTruthy();

      // Ardışık günlerde yatay bağlantı çizgileri mevcut
      expect(screen.getByTestId('connector-right-2026-12-17')).toBeTruthy();
      expect(screen.getByTestId('connector-left-2026-12-18')).toBeTruthy();
      expect(screen.getByTestId('connector-right-2026-12-18')).toBeTruthy();
      expect(screen.getByTestId('connector-left-2026-12-19')).toBeTruthy();

      // Gelecek gün devre dışı
      const futureDay = screen.getByTestId('calendar-day-2026-12-25');
      expect(futureDay.props.accessibilityState).toEqual({
        selected: false,
        disabled: true,
      });

      // Ortadaki günü kaldırınca seri bölünür
      await act(async () => {
        await fireEvent.press(screen.getByTestId('calendar-day-2026-12-18'));
      });
      await waitFor(() => {
        expect(screen.getByText('1 gün')).toBeTruthy();
      });
      expect(screen.queryByTestId('connector-right-2026-12-17')).toBeNull();

      // Geri ekleyince zincir yeniden birleşir
      await act(async () => {
        await fireEvent.press(screen.getByTestId('calendar-day-2026-12-18'));
      });
      await waitFor(() => {
        expect(screen.getByText('3 gün')).toBeTruthy();
      });

      // Bugünü tamamla düğmesi
      await act(async () => {
        await fireEvent.press(
          screen.getByRole('button', { name: 'Bugünü tamamla' })
        );
      });
      await waitFor(() => {
        expect(screen.getByText('4 gün')).toBeTruthy();
      });
      expect(screen.getByText('En uzun seri · 4 gün')).toBeTruthy();
      expect(screen.getByText('Tamamlandı')).toBeTruthy();

      // Ay gezintisi: önceki aya geç ve geri dön
      await fireEvent.press(screen.getByRole('button', { name: 'Önceki ay' }));
      expect(screen.getByText('Kasım')).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Sonraki ay' }));
      expect(screen.getByText('Aralık')).toBeTruthy();
    } finally {
      env.db.close();
    }
  });

  it('GoalDetailScreen menu supports rename, complete, and delete with confirmation', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      const goal = await env.service.createGoal({
        title: 'Koşu',
        startDayKey: '2026-12-20',
        targetDays: 30,
      });

      mockParams = { id: goal.id };
      await renderWithProviders(<GoalDetailScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByText('Koşu')).toBeTruthy();
      });

      // Ad değiştir
      await fireEvent.press(
        screen.getByRole('button', { name: 'Hedef seçenekleri' })
      );
      await fireEvent.press(
        screen.getByRole('button', { name: 'Ad değiştir' })
      );
      const input = screen.getByLabelText('Yeni hedef adı');
      await fireEvent.changeText(input, 'Sabah koşusu');
      await act(async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
      });

      await waitFor(() => {
        expect(screen.getByText('Sabah koşusu')).toBeTruthy();
      });

      // Bitir
      await fireEvent.press(
        screen.getByRole('button', { name: 'Hedef seçenekleri' })
      );
      await act(async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Bitir' }));
      });

      await waitFor(() => {
        expect(screen.getByText('Yeniden aç')).toBeTruthy();
      });

      // Sil (onaylı)
      await fireEvent.press(
        screen.getByRole('button', { name: 'Hedef seçenekleri' })
      );
      await fireEvent.press(screen.getByRole('button', { name: 'Sil' }));
      expect(screen.getByText('Hedef silinsin mi?')).toBeTruthy();

      await act(async () => {
        await fireEvent.press(
          screen.getByRole('button', { name: 'Hedefi kalıcı olarak sil' })
        );
      });

      await waitFor(() => {
        expect(mockBack).toHaveBeenCalledTimes(1);
      });
      expect(await env.service.getGoalById(goal.id)).toBeNull();
    } finally {
      env.db.close();
    }
  });

  it('NewGoalScreen validates empty title, computes duration end dates, creates topic, and saves goal', async () => {
    const env = await createTestEnv('2026-12-20');
    try {
      await renderWithProviders(<NewGoalScreen />, env.service, env.clock);

      expect(screen.getByText('Yeni hedef')).toBeTruthy();
      expect(screen.getByText('20 Aralık')).toBeTruthy();
      expect(screen.getByText('19 Ocak')).toBeTruthy();

      // Boş ad doğrulaması
      await fireEvent.press(
        screen.getByRole('button', { name: 'Hedefi kaydet' })
      );
      expect(screen.getByText('Lütfen bir hedef adı girin.')).toBeTruthy();

      // Hızlı fikir seçimi
      await fireEvent.press(
        screen.getByRole('button', { name: 'Eskiz defteri' })
      );
      expect(screen.getByLabelText('Hedef adı').props.value).toBe(
        'Eskiz defteri'
      );

      // Süre değişimi: 7 gün -> 27 Aralık
      await fireEvent.press(screen.getByRole('button', { name: '7 gün' }));
      expect(screen.getByText('27 Aralık')).toBeTruthy();

      // Yeni konu ekleme
      await fireEvent.press(
        screen.getByRole('button', { name: 'Yeni konu ekle' })
      );
      await fireEvent.changeText(
        screen.getByLabelText('Yeni konu adı'),
        'Sanat'
      );
      await act(async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Ekle' }));
      });
      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Sanat' })).toBeTruthy();
      });

      // Saat seçimi
      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Hatırlatıcı saati 21:00, değiştirmek için dokun',
        })
      );
      await fireEvent.press(screen.getByRole('button', { name: '08:00' }));
      await fireEvent.press(screen.getByRole('button', { name: 'Tamam' }));
      expect(screen.getByText('08:00')).toBeTruthy();

      // Kaydet
      await act(async () => {
        await fireEvent.press(
          screen.getByRole('button', { name: 'Hedefi kaydet' })
        );
      });

      await waitFor(() => {
        expect(mockBack).toHaveBeenCalledTimes(1);
      });

      const activeGoals = await env.service.listActiveGoals();
      expect(activeGoals).toHaveLength(1);
      expect(activeGoals[0].title).toBe('Eskiz defteri');
      expect(activeGoals[0].targetDays).toBe(7);
      expect(activeGoals[0].endDayKey).toBe('2026-12-27');
      expect(activeGoals[0].topicName).toBe('Sanat');
      expect(activeGoals[0].reminderEnabled).toBe(true);
      expect(activeGoals[0].reminderTimeHhmm).toBe('08:00');
    } finally {
      env.db.close();
    }
  });

  it('TodayScreen renders master-detail split layout on wide screens (>= 720px)', async () => {
    mockWindowWidth(1024, 768);

    const env = await createTestEnv('2026-12-20');
    try {
      const g1 = await env.service.createGoal({
        title: 'Kitap okuma',
        startDayKey: '2026-12-10',
        targetDays: 30,
      });
      await env.service.toggleCheckin(g1.id, '2026-12-19');

      const g2 = await env.service.createGoal({
        title: 'İngilizce',
        startDayKey: '2026-12-10',
        targetDays: 30,
      });
      await env.service.toggleCheckin(g2.id, '2026-12-18');
      await env.service.toggleCheckin(g2.id, '2026-12-19');
      await env.service.toggleCheckin(g2.id, '2026-12-20');

      await renderWithProviders(<TodayScreen />, env.service, env.clock);

      await waitFor(() => {
        expect(screen.getByTestId('master-pane')).toBeTruthy();
        expect(screen.getByTestId('detail-pane')).toBeTruthy();
      });

      // Varsayılan seçili hedefin takvimi sağ panelde
      expect(screen.getByTestId('chain-calendar')).toBeTruthy();
      expect(screen.getByText('Zincir takvimi')).toBeTruthy();

      // Soldan diğer hedefi seç -> push yerine sağ panel güncellenir
      await fireEvent.press(
        screen.getByRole('button', { name: /Kitap okuma, .* detayları aç/ })
      );
      expect(mockPush).not.toHaveBeenCalled();

      await waitFor(() => {
        expect(screen.getByText('1 gün')).toBeTruthy();
      });
    } finally {
      env.db.close();
    }
  });
});
