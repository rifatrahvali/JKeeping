import { router } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChainIcon, ChainMotif, ThemeToggleButton } from '@/components';
import { FONT_FAMILIES, radii, spacing, useTheme } from '@/theme';

const WELCOME_DELAY_MS = 650;

export default function WelcomeScreen() {
  const { colors, isLoaded } = useTheme();
  const hasNavigatedRef = useRef(false);

  const navigateToToday = useCallback(() => {
    if (hasNavigatedRef.current) {
      return;
    }
    hasNavigatedRef.current = true;
    router.replace('/today');
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    const timer = setTimeout(() => {
      navigateToToday();
    }, WELCOME_DELAY_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [isLoaded, navigateToToday]);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.surface }]}
    >
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="JKeeping uygulamasına devam et"
        onPress={navigateToToday}
        style={styles.centerButton}
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.peach }]}>
          <ChainIcon size={28} color={colors.accent} strokeWidth={1.5} />
        </View>

        <Text style={[styles.title, { color: colors.onSurface }]}>
          JKeeping
        </Text>

        <View style={styles.motifWrap}>
          <ChainMotif />
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterSm,
    marginRight: -spacing.gutterXs,
  },
  centerButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.section,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: spacing.gutterLg,
    fontFamily: FONT_FAMILIES.regular,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.6,
  },
  motifWrap: {
    marginTop: spacing.gutterMd,
  },
});
