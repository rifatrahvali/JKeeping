import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import WelcomeScreen from '@/app/index';
import type { ThemeMode, ThemeStorage } from '@/domain/types';
import { ThemeProvider } from '@/theme';

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
    push: jest.fn(),
    back: jest.fn(),
    canGoBack: () => false,
  },
}));

const INITIAL_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 44, left: 0, right: 0, bottom: 34 },
};

describe('WelcomeScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockReplace.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits for theme loading before auto-navigating to /today', async () => {
    let resolveTheme!: (mode: ThemeMode) => void;
    const storage: ThemeStorage = {
      getThemeMode: () =>
        new Promise<ThemeMode>((resolve) => {
          resolveTheme = resolve;
        }),
      setThemeMode: jest.fn().mockResolvedValue(undefined),
    };

    await render(
      <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
        <ThemeProvider storage={storage}>
          <WelcomeScreen />
        </ThemeProvider>
      </SafeAreaProvider>
    );

    expect(screen.getByText('JKeeping')).toBeTruthy();
    expect(screen.getByRole('button', { name: /temaya geç/i })).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(mockReplace).not.toHaveBeenCalled();

    await act(async () => {
      resolveTheme('dark');
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(
      screen.getByRole('button', { name: 'Açık temaya geç' })
    ).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(649);
    });
    expect(mockReplace).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/today');
  });

  it('navigates immediately when the user taps the welcome screen', async () => {
    await render(
      <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
        <ThemeProvider initialMode="light">
          <WelcomeScreen />
        </ThemeProvider>
      </SafeAreaProvider>
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'JKeeping uygulamasına devam et' })
    );

    expect(mockReplace).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/today');

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(mockReplace).toHaveBeenCalledTimes(1);
  });
});
