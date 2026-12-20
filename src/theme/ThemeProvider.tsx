import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import type { ResolvedTheme, ThemeMode, ThemeStorage } from '@/domain/types';

import { THEME_COLORS, type ThemeColors } from './tokens';

export interface ThemeProviderProps {
  children: ReactNode;
  storage?: ThemeStorage;
  initialMode?: ThemeMode;
}

export interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  colors: ThemeColors;
  isLoaded: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function resolveTheme(
  mode: ThemeMode,
  systemScheme: 'light' | 'dark' | 'unspecified' | null | undefined
): ResolvedTheme {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
}

export function ThemeProvider({
  children,
  storage,
  initialMode = 'system',
}: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>(initialMode);
  const [loadedStorage, setLoadedStorage] = useState<ThemeStorage | null>(null);
  const mutationSeqRef = useRef(0);

  const resolvedTheme = resolveTheme(themeMode, systemColorScheme);
  const isLoaded = !storage || loadedStorage === storage;
  const resolvedThemeRef = useRef<ResolvedTheme>(resolvedTheme);
  const systemSchemeRef = useRef(systemColorScheme);

  useEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    systemSchemeRef.current = systemColorScheme;
  }, [resolvedTheme, systemColorScheme]);

  useEffect(() => {
    if (!storage) {
      return;
    }

    let cancelled = false;
    const seqAtStart = mutationSeqRef.current;

    const load = async () => {
      try {
        const storedMode = await storage.getThemeMode();
        if (
          !cancelled &&
          mutationSeqRef.current === seqAtStart &&
          isThemeMode(storedMode)
        ) {
          setThemeModeState(storedMode);
          resolvedThemeRef.current = resolveTheme(
            storedMode,
            systemSchemeRef.current
          );
        }
      } catch {
        // Kalıcılık okuma hatasında mevcut/varsayılan tema ile devam et.
      } finally {
        if (!cancelled) {
          setLoadedStorage(storage);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [storage]);

  const setThemeMode = useCallback(
    async (mode: ThemeMode) => {
      mutationSeqRef.current += 1;
      setThemeModeState(mode);
      resolvedThemeRef.current = resolveTheme(mode, systemSchemeRef.current);
      if (storage) {
        await storage.setThemeMode(mode);
      }
    },
    [storage]
  );

  const toggleTheme = useCallback(async () => {
    const nextMode: ResolvedTheme =
      resolvedThemeRef.current === 'dark' ? 'light' : 'dark';
    await setThemeMode(nextMode);
  }, [setThemeMode]);

  const isDark = resolvedTheme === 'dark';
  const colors = THEME_COLORS[resolvedTheme];

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeMode,
      resolvedTheme,
      isDark,
      colors,
      isLoaded,
      setThemeMode,
      toggleTheme,
    }),
    [themeMode, resolvedTheme, isDark, colors, isLoaded, setThemeMode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
