import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CheckCircleIcon,
  ChevronRightIcon,
  Divider,
  type DockTab,
  FloatingDock,
  GoalDetailView,
  MasterDetailLayout,
  PillButton,
  RepeatIcon,
  ThemeToggleButton,
  useIsWideLayout,
} from '@/components';
import { formatTurkishDateRange } from '@/domain/dayKey';
import type { GoalWithStats } from '@/domain/types';
import { useGoals } from '@/state';
import {
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

export default function CompletedScreen() {
  const { colors } = useTheme();
  const isWide = useIsWideLayout();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { completedGoals, isLoading, error, restartGoal } = useGoals();

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [restartingGoalId, setRestartingGoalId] = useState<string | null>(null);
  const [restartFeedback, setRestartFeedback] = useState<string | null>(null);

  const totalCompletedDays = useMemo(
    () =>
      completedGoals.reduce((sum, goal) => sum + goal.completedDaysCount, 0),
    [completedGoals]
  );

  const selectedGoal = useMemo(() => {
    if (selectedGoalId) {
      const found = completedGoals.find((goal) => goal.id === selectedGoalId);
      if (found) {
        return found;
      }
    }
    return completedGoals[0] ?? null;
  }, [completedGoals, selectedGoalId]);

  const handleSelectTab = (tab: DockTab) => {
    if (tab === 'active') {
      router.replace('/today');
    }
  };

  const handleOpenGoal = (goalId: string) => {
    if (isWide) {
      setSelectedGoalId(goalId);
      return;
    }
    router.push({ pathname: '/goal/[id]', params: { id: goalId } });
  };

  const handleRestart = async (goal: GoalWithStats) => {
    if (restartingGoalId === goal.id) {
      return;
    }
    setRestartFeedback(null);
    setRestartingGoalId(goal.id);
    try {
      await restartGoal(goal.id);
      setRestartFeedback(
        `"${goal.title}" bugünden itibaren tekrar başlatıldı.`
      );
    } catch {
      // Hata GoalsProvider.error üzerinden gösterilir.
    } finally {
      setRestartingGoalId((current) => (current === goal.id ? null : current));
    }
  };

  const masterContent = (
    <View
      style={[
        styles.masterContainer,
        {
          backgroundColor: colors.surface,
          paddingTop: insets.top,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[typography.headlineLg, { color: colors.onSurface }]}
          >
            Biten
          </Text>

          <View style={[styles.countPill, { backgroundColor: colors.stone }]}>
            <Text
              numberOfLines={1}
              style={[typography.labelSm, { color: colors.muted }]}
            >
              {completedGoals.length} hedef
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Text
            numberOfLines={1}
            style={[
              typography.labelMd,
              styles.totalDaysText,
              { color: colors.accent },
            ]}
          >
            Toplam {totalCompletedDays} gün
          </Text>
          <ThemeToggleButton style={styles.themeButton} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) + 96 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <Text
            accessibilityRole="alert"
            style={[
              typography.labelSm,
              styles.errorBanner,
              { color: colors.accent },
            ]}
          >
            {error}
          </Text>
        ) : null}

        {isLoading && completedGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[typography.bodyMd, { color: colors.muted }]}>
              Hedefler yükleniyor...
            </Text>
          </View>
        ) : completedGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <View
              style={[styles.emptyIconCircle, { backgroundColor: colors.stone }]}
            >
              <CheckCircleIcon size={22} color={colors.muted} />
            </View>
            <Text
              style={[
                typography.sectionTitle,
                styles.emptyTitle,
                { color: colors.onSurface },
              ]}
            >
              Biten hedef yok
            </Text>
            <Text
              style={[
                typography.bodyMd,
                styles.emptyBody,
                { color: colors.muted },
              ]}
            >
              Tamamladığın zincirler burada saklanır ve istediğin zaman tekrar
              başlatılabilir.
            </Text>
          </View>
        ) : (
          <View>
            <Divider style={styles.listDivider} />

            {completedGoals.map((goal) => {
              const isSelected = isWide && selectedGoal?.id === goal.id;
              const isRestarting = restartingGoalId === goal.id;
              const rangeLabel = formatTurkishDateRange(
                goal.startDayKey,
                goal.endDayKey
              );

              return (
                <View key={goal.id}>
                  <View
                    style={[
                      styles.goalRow,
                      isSelected && { backgroundColor: colors.stone },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${goal.title}, ${goal.completedDaysCount}/${goal.targetDays} gün, ${rangeLabel}, detayları aç`}
                      accessibilityState={
                        isWide ? { selected: isSelected } : undefined
                      }
                      onPress={() => handleOpenGoal(goal.id)}
                      style={({ pressed }) => [
                        styles.goalMain,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.titleRow}>
                        <CheckCircleIcon size={16} color={colors.accent} />
                        <Text
                          numberOfLines={1}
                          style={[
                            typography.titleMd,
                            styles.goalTitle,
                            { color: colors.onSurface },
                          ]}
                        >
                          {goal.title}
                        </Text>
                        <ChevronRightIcon size={14} color={colors.muted} />
                      </View>

                      <Text
                        numberOfLines={1}
                        style={[
                          typography.bodyMd,
                          styles.goalSubtitle,
                          { color: colors.muted },
                        ]}
                      >
                        {goal.completedDaysCount}/{goal.targetDays} gün ·{' '}
                        {rangeLabel}
                      </Text>
                    </Pressable>

                    <PillButton
                      variant="neutral"
                      label="Tekrar"
                      icon={<RepeatIcon size={14} color={colors.onSurface} />}
                      disabled={isRestarting}
                      accessibilityLabel={`${goal.title} hedefini tekrar başlat`}
                      onPress={() => void handleRestart(goal)}
                    />
                  </View>

                  <Divider style={styles.listDivider} />
                </View>
              );
            })}

            {restartFeedback ? (
              <View style={styles.feedbackBlock}>
                <Text
                  accessibilityRole="text"
                  style={[typography.labelSm, { color: colors.accent }]}
                >
                  {restartFeedback}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Aktif listeye git"
                  onPress={() => router.replace('/today')}
                  style={({ pressed }) => [
                    styles.feedbackLink,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[typography.labelMd, { color: colors.onSurface }]}>
                    Aktif listeye git
                  </Text>
                  <ChevronRightIcon size={14} color={colors.onSurface} />
                </Pressable>
              </View>
            ) : null}

            <Text
              style={[
                typography.labelSm,
                styles.archiveNote,
                { color: colors.muted },
              ]}
            >
              Tamamlanan zincirler burada saklanır.
            </Text>
          </View>
        )}
      </ScrollView>

      <FloatingDock
        activeTab="completed"
        onSelectTab={handleSelectTab}
        onPressAdd={() => router.push('/new-goal')}
        style={[
          styles.dock,
          { bottom: Math.max(insets.bottom, spacing.gutterMd) + spacing.gutterSm },
        ]}
      />
    </View>
  );

  return (
    <MasterDetailLayout
      master={masterContent}
      masterWidth={width >= 960 ? 420 : 380}
      detail={
        selectedGoal ? (
          <GoalDetailView
            key={selectedGoal.id}
            goal={selectedGoal}
            embedded
            onDeleted={() => setSelectedGoalId(null)}
            onRestarted={(newGoal) =>
              setRestartFeedback(
                `"${newGoal.title}" bugünden itibaren tekrar başlatıldı.`
              )
            }
          />
        ) : undefined
      }
      detailEmpty={
        <View
          style={[styles.detailEmpty, { backgroundColor: colors.surface }]}
        >
          <View
            style={[styles.emptyIconCircle, { backgroundColor: colors.stone }]}
          >
            <CheckCircleIcon size={22} color={colors.muted} />
          </View>
          <Text
            style={[
              typography.sectionTitle,
              styles.emptyTitle,
              { color: colors.onSurface },
            ]}
          >
            Biten hedef seç
          </Text>
          <Text
            style={[
              typography.bodyMd,
              styles.emptyBody,
              { color: colors.muted },
            ]}
          >
            Tamamlanmış zincir detayını görmek için soldan bir hedef seç.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  masterContainer: {
    flex: 1,
    position: 'relative',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    paddingBottom: spacing.gutterMd,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flexShrink: 1,
    minWidth: 0,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    flexShrink: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 1,
  },
  totalDaysText: {
    flexShrink: 1,
  },
  themeButton: {
    marginRight: -12,
  },
  scrollContent: {
    flexGrow: 1,
  },
  errorBanner: {
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterSm,
  },
  listDivider: {
    marginHorizontal: spacing.pageMargin,
    width: 'auto',
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: 16,
  },
  goalMain: {
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  goalTitle: {
    flexShrink: 1,
  },
  goalSubtitle: {
    marginTop: 4,
  },
  feedbackBlock: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  feedbackLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: MIN_TOUCH_TARGET,
  },
  archiveNote: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.section,
    paddingBottom: spacing.section,
  },
  emptyIconCircle: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    marginTop: spacing.gutterMd,
    textAlign: 'center',
  },
  emptyBody: {
    marginTop: spacing.gutterSm,
    textAlign: 'center',
    maxWidth: 280,
  },
  dock: {
    position: 'absolute',
    left: spacing.gutterMd,
    right: spacing.gutterMd,
  },
  detailEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
  },
  pressed: {
    opacity: 0.65,
  },
});
