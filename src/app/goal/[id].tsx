import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ChevronLeftIcon,
  GoalDetailView,
  PillButton,
  ThemeToggleButton,
} from '@/components';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useGoals } from '@/state';
import { MIN_TOUCH_TARGET, radii, spacing, typography, useTheme } from '@/theme';

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { getGoalById, isLoading } = useGoals();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const goalId = Array.isArray(id) ? id[0] : id;
  const goal = typeof goalId === 'string' ? getGoalById(goalId) : null;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/today');
  }, []);

  useEscapeKey(handleBack, !isMenuOpen);

  if (isLoading && !goal) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safeArea, { backgroundColor: colors.surface }]}
      >
        <View style={styles.centerState}>
          <Text style={[typography.bodyMd, { color: colors.muted }]}>
            Hedef yükleniyor...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!goal) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={[styles.safeArea, { backgroundColor: colors.surface }]}
      >
        <View style={styles.missingHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeftIcon size={22} color={colors.onSurface} />
          </Pressable>
          <ThemeToggleButton />
        </View>

        <View style={styles.centerState}>
          <Text
            style={[
              typography.sectionTitle,
              styles.missingTitle,
              { color: colors.onSurface },
            ]}
          >
            Hedef bulunamadı
          </Text>
          <Text
            style={[
              typography.bodyMd,
              styles.missingBody,
              { color: colors.muted },
            ]}
          >
            Bu hedef silinmiş veya artık mevcut değil.
          </Text>
          <PillButton
            variant="peach"
            label="Bugüne dön"
            textStyle={{ color: colors.onPeach }}
            onPress={() => router.replace('/today')}
            style={styles.missingAction}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.surface }]}
    >
      <GoalDetailView
        goal={goal}
        onBack={handleBack}
        onDeleted={handleBack}
        onMenuOpenChange={setIsMenuOpen}
        onRestarted={(newGoal) =>
          router.replace({ pathname: '/goal/[id]', params: { id: newGoal.id } })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterSm,
  },
  backButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.gutterSm,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
  },
  missingTitle: {
    textAlign: 'center',
  },
  missingBody: {
    marginTop: spacing.gutterSm,
    textAlign: 'center',
  },
  missingAction: {
    marginTop: spacing.gutterLg,
  },
  pressed: {
    opacity: 0.65,
  },
});
