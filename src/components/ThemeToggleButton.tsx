import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { MIN_TOUCH_TARGET, radii, useTheme } from '@/theme';

import { MoonIcon, SunIcon } from './Icons';

export interface ThemeToggleButtonProps {
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ThemeToggleButton({ style, testID }: ThemeToggleButtonProps) {
  const { isDark, colors, toggleTheme } = useTheme();

  const handlePress = () => {
    void toggleTheme().catch(() => undefined);
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        style,
      ]}
    >
      {isDark ? (
        <SunIcon size={18} color={colors.muted} />
      ) : (
        <MoonIcon size={18} color={colors.muted} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
});
