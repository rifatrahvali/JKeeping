import type { ReactNode } from 'react';
import {
  type AccessibilityRole,
  type AccessibilityState,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { DARK_COLORS, radii, spacing, typography, useTheme } from '@/theme';

export type PillButtonVariant =
  | 'neutral'
  | 'peach'
  | 'accent'
  | 'chip'
  | 'chipSelected';

export interface PillButtonProps {
  variant?: PillButtonVariant;
  label: string;
  icon?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  accessibilityRole?: AccessibilityRole;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

const PILL_HIT_SLOP = {
  top: 6,
  bottom: 6,
  left: 4,
  right: 4,
} as const;

export function PillButton({
  variant = 'neutral',
  label,
  icon,
  onPress,
  disabled = false,
  accessibilityLabel,
  accessibilityState,
  accessibilityRole = 'button',
  style,
  textStyle,
  testID,
}: PillButtonProps) {
  const { colors, isDark } = useTheme();

  let backgroundColor = colors.stone;
  let textColor = colors.onSurface;

  switch (variant) {
    case 'peach':
    case 'chipSelected':
      backgroundColor = colors.peach;
      textColor = colors.onPeach;
      break;
    case 'accent':
      backgroundColor = colors.accent;
      textColor = isDark ? DARK_COLORS.surface : '#FFFFFF';
      break;
    case 'chip':
      backgroundColor = colors.stone;
      textColor = colors.muted;
      break;
    case 'neutral':
    default:
      backgroundColor = colors.stone;
      textColor = colors.onSurface;
      break;
  }

  return (
    <Pressable
      testID={testID}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{
        ...accessibilityState,
        disabled: disabled || Boolean(accessibilityState?.disabled),
      }}
      disabled={disabled}
      hitSlop={PILL_HIT_SLOP}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon}
      <Text style={[typography.labelMd, { color: textColor }, textStyle]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    minHeight: 36,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.78,
  },
});
