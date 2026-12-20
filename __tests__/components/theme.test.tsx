import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Pressable, Text, useColorScheme } from 'react-native';

import type { ThemeMode, ThemeStorage } from '@/domain/types';
import {
  DARK_COLORS,
  FONT_FAMILIES,
  LIGHT_COLORS,
  MIN_TOUCH_TARGET,
  MOTION_STATE_CHANGE_MS,
  radii,
  spacing,
  ThemeProvider,
  typography,
  useTheme,
  WIDE_BREAKPOINT_PX,
} from '@/theme';

function ThemeConsumer() {
  const {
    themeMode,
    resolvedTheme,
    isDark,
    colors,
    isLoaded,
    setThemeMode,
    toggleTheme,
  } = useTheme();

  return (
    <>
      <Text testID="theme-mode">{themeMode}</Text>
      <Text testID="resolved-theme">{resolvedTheme}</Text>
      <Text testID="is-dark">{String(isDark)}</Text>
      <Text testID="is-loaded">{String(isLoaded)}</Text>
      <Text testID="surface-color">{colors.surface}</Text>
      <Text testID="accent-color">{colors.accent}</Text>
      <Pressable testID="toggle" onPress={() => void toggleTheme()} />
      <Pressable testID="set-dark" onPress={() => void setThemeMode('dark')} />
      <Pressable testID="set-system" onPress={() => void setThemeMode('system')} />
    </>
  );
}

describe('theme tokens', () => {
  it('matches Stitch light and dark color tokens exactly', () => {
    expect(LIGHT_COLORS).toEqual({
      surface: '#FAF9F6',
      elevated: '#FFFFFF',
      onSurface: '#111111',
      muted: '#61605C',
      subtle: '#C7C5BF',
      divider: '#E6E4DF',
      stone: '#EFECE8',
      accent: '#B84A0E',
      peach: '#FFE4D1',
      onPeach: '#111111',
    });

    expect(DARK_COLORS).toEqual({
      surface: '#141413',
      elevated: '#1F1E1C',
      onSurface: '#F5F4F0',
      muted: '#9E9C96',
      subtle: '#5C5A55',
      divider: '#2A2926',
      stone: '#242320',
      accent: '#E06B2B',
      peach: '#3B2418',
      onPeach: '#F5F4F0',
    });
  });

  it('defines Inter typography scale, spacing, radii, and layout constants', () => {
    expect(FONT_FAMILIES).toEqual({
      light: 'Inter_300Light',
      regular: 'Inter_400Regular',
      medium: 'Inter_500Medium',
      semiBold: 'Inter_600SemiBold',
    });

    expect(typography.displayStreak).toEqual({
      fontFamily: 'Inter_300Light',
      fontSize: 44,
      lineHeight: 50,
      letterSpacing: -1,
    });
    expect(typography.headlineLg).toEqual({
      fontFamily: 'Inter_600SemiBold',
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.4,
    });
    expect(typography.headlineMd).toEqual({
      fontFamily: 'Inter_600SemiBold',
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: -0.3,
    });
    expect(typography.titleMd).toEqual({
      fontFamily: 'Inter_500Medium',
      fontSize: 17,
      lineHeight: 22,
      letterSpacing: -0.2,
    });
    expect(typography.sectionTitle).toEqual({
      fontFamily: 'Inter_600SemiBold',
      fontSize: 16,
      lineHeight: 22,
      letterSpacing: -0.2,
    });
    expect(typography.bodyMd).toEqual({
      fontFamily: 'Inter_400Regular',
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0,
    });
    expect(typography.labelMd).toEqual({
      fontFamily: 'Inter_500Medium',
      fontSize: 13,
      lineHeight: 18,
      letterSpacing: 0,
    });
    expect(typography.labelSm).toEqual({
      fontFamily: 'Inter_500Medium',
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.1,
    });

    expect(spacing).toEqual({
      gutterXs: 4,
      gutterSm: 8,
      gutterMd: 16,
      gutterLg: 24,
      gutterXl: 32,
      section: 40,
      pageMargin: 24,
    });
    expect(radii).toEqual({
      none: 0,
      sm: 4,
      default: 8,
      md: 14,
      lg: 24,
      full: 9999,
    });
    expect(MOTION_STATE_CHANGE_MS).toBe(120);
    expect(WIDE_BREAKPOINT_PX).toBe(720);
    expect(MIN_TOUCH_TARGET).toBe(48);
  });
});

describe('ThemeProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('loads stored theme mode and persists toggleTheme updates', async () => {
    let savedMode: ThemeMode = 'dark';
    const storage: ThemeStorage = {
      getThemeMode: jest.fn(async () => savedMode),
      setThemeMode: jest.fn(async (mode: ThemeMode) => {
        savedMode = mode;
      }),
    };

    await render(
      <ThemeProvider storage={storage}>
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('is-loaded').props.children).toBe('true');
    });

    expect(storage.getThemeMode).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('theme-mode').props.children).toBe('dark');
    expect(screen.getByTestId('resolved-theme').props.children).toBe('dark');
    expect(screen.getByTestId('surface-color').props.children).toBe('#141413');
    expect(screen.getByTestId('accent-color').props.children).toBe('#E06B2B');

    await fireEvent.press(screen.getByTestId('toggle'));

    expect(storage.setThemeMode).toHaveBeenCalledWith('light');
    expect(savedMode).toBe('light');
    expect(screen.getByTestId('theme-mode').props.children).toBe('light');
    expect(screen.getByTestId('resolved-theme').props.children).toBe('light');
    expect(screen.getByTestId('surface-color').props.children).toBe('#FAF9F6');
    expect(screen.getByTestId('accent-color').props.children).toBe('#B84A0E');
  });

  it('follows system color scheme when themeMode is system', async () => {
    const schemeSpy = jest.spyOn(
      require('react-native'),
      'useColorScheme'
    ) as jest.MockedFunction<typeof useColorScheme>;
    schemeSpy.mockReturnValue('dark');

    await render(
      <ThemeProvider initialMode="system">
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('is-loaded').props.children).toBe('true');
    expect(screen.getByTestId('theme-mode').props.children).toBe('system');
    expect(screen.getByTestId('resolved-theme').props.children).toBe('dark');
    expect(screen.getByTestId('is-dark').props.children).toBe('true');

    await fireEvent.press(screen.getByTestId('toggle'));

    expect(screen.getByTestId('theme-mode').props.children).toBe('light');
    expect(screen.getByTestId('resolved-theme').props.children).toBe('light');
  });

  it('keeps user selection if initial storage load resolves later', async () => {
    let resolveLoad!: (mode: ThemeMode) => void;
    const storage: ThemeStorage = {
      getThemeMode: jest.fn(
        () =>
          new Promise<ThemeMode>((resolve) => {
            resolveLoad = resolve;
          })
      ),
      setThemeMode: jest.fn(async () => undefined),
    };

    await render(
      <ThemeProvider storage={storage} initialMode="light">
        <ThemeConsumer />
      </ThemeProvider>
    );

    await fireEvent.press(screen.getByTestId('set-dark'));

    await act(async () => {
      resolveLoad('light');
    });

    await waitFor(() => {
      expect(screen.getByTestId('is-loaded').props.children).toBe('true');
    });
    expect(screen.getByTestId('theme-mode').props.children).toBe('dark');
  });

  it('recovers gracefully when storage.getThemeMode rejects', async () => {
    const storage: ThemeStorage = {
      getThemeMode: jest.fn(async () => {
        throw new Error('SQLite read failed');
      }),
      setThemeMode: jest.fn(async () => undefined),
    };

    await render(
      <ThemeProvider storage={storage} initialMode="light">
        <ThemeConsumer />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('is-loaded').props.children).toBe('true');
    });
    expect(screen.getByTestId('resolved-theme').props.children).toBe('light');
  });
});
