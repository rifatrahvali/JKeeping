import type { TextStyle, ViewStyle } from 'react-native';
import { Platform } from 'react-native';

import type { ResolvedTheme } from '@/domain/types';

export interface ThemeColors {
  surface: string;
  elevated: string;
  onSurface: string;
  muted: string;
  subtle: string;
  divider: string;
  stone: string;
  accent: string;
  peach: string;
  onPeach: string;
}

export const LIGHT_COLORS: ThemeColors = {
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
};

export const DARK_COLORS: ThemeColors = {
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
};

export const THEME_COLORS: Record<ResolvedTheme, ThemeColors> = {
  light: LIGHT_COLORS,
  dark: DARK_COLORS,
};

export const FONT_FAMILIES = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
} as const;

export const typography = {
  displayStreak: {
    fontFamily: FONT_FAMILIES.light,
    fontSize: 44,
    lineHeight: 50,
    letterSpacing: -1,
  },
  headlineLg: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  headlineMd: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  titleMd: {
    fontFamily: FONT_FAMILIES.medium,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILIES.semiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  bodyMd: {
    fontFamily: FONT_FAMILIES.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelMd: {
    fontFamily: FONT_FAMILIES.medium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  labelSm: {
    fontFamily: FONT_FAMILIES.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
} as const satisfies Record<string, TextStyle>;

export const spacing = {
  gutterXs: 4,
  gutterSm: 8,
  gutterMd: 16,
  gutterLg: 24,
  gutterXl: 32,
  section: 40,
  pageMargin: 24,
} as const;

export const radii = {
  none: 0,
  sm: 4,
  default: 8,
  md: 14,
  lg: 24,
  full: 9999,
} as const;

export const MOTION_STATE_CHANGE_MS = 120;

export const WIDE_BREAKPOINT_PX = 720;

export const MIN_TOUCH_TARGET = 48;

export const dockContainerShadow: ViewStyle =
  Platform.select<ViewStyle>({
    web: {
      boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.06)',
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
      elevation: 2,
    },
  }) ?? {};

export const dockActivePillShadow: ViewStyle =
  Platform.select<ViewStyle>({
    web: {
      boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.08)',
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 2,
      elevation: 1,
    },
  }) ?? {};
