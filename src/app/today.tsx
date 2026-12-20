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
  ChainIcon,
  CheckIcon,
  ChevronRightIcon,
  Divider,
  type DockTab,
  FloatingDock,
  GoalDetailView,
  MasterDetailLayout,
  PillButton,
  ThemeToggleButton,
  useIsWideLayout,
} from '@/components';
import { formatShortTurkishDate, parseDayKey } from '@/domain/dayKey';
import type { GoalWithStats } from '@/domain/types';
import { useGoals } from '@/state';
import {
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

function formatUntilShortTurkishDate(dayKey: string): string {
  const { month } = parseDayKey(dayKey);
  const shortDate = formatShortTurkishDate(dayKey);
  // TDK kısaltma kuralı: okunuşa göre (Eylül'e, Ekim'e; diğer aylar 'a).
  const suffix = month === 9 || month === 10 ? "'e kadar" : "'a kadar";
  return `${shortDate}${suffix}`;
}

function buildGoalSubtitle(goal: GoalWithStats): string {
  if (goal.completedToday) {
    return `${goal.currentStreak} gün seri · Bugün tamam`;
  }
  const untilLabel = formatUntilShortTurkishDate(goal.endDayKey);
  if (goal.currentStreak > 0) {
    return `${goal.currentStreak} gün seri · ${untilLabel}`;
  }
  return `${goal.completedDaysCount}/${goal.targetDays} gün · ${untilLabel}`;
}

export default function TodayScreen() {
  const { colors } = useTheme();
  const isWide = useIsWideLayout();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { activeGoals, todayKey, isLoading, error, toggleCheckin } = useGoals();

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [pendingGoalId, setPendingGoalId] = useState<string | null>(null);

  const completedTodayCount = useMemo(
    () => activeGoals.filter((goal) => goal.completedToday).length,
    [activeGoals]
  );

  const longestAcrossActive = useMemo(
    () =>
      activeGoals.reduce((max, goal) => Math.max(max, goal.longestStreak), 0),
    [activeGoals]
  );

  const selectedGoal = useMemo(() => {
    if (selectedGoalId) {
      const found = activeGoals.find((goal) => goal.id === selectedGoalId);
      if (found) {
        return found;
      }
    }
    return activeGoals[0] ?? null;
  }, [activeGoals, selectedGoalId]);

  const handleSelectTab = (tab: DockTab) => {
    if (tab === 'completed') {
      router.replace('/completed');
    }
  };

  const handleOpenGoal = (goalId: string) => {
    if (isWide) {
      setSelectedGoalId(goalId);
      return;
    }
    router.push({ pathname: '/goal/[id]', params: { id: goalId } });
  };

  const handleToggleToday = async (goalId: string) => {
    if (pendingGoalId === goalId) {
      return;
    }
    setPendingGoalId(goalId);
    try {
      await toggleCheckin(goalId, todayKey);
    } catch {
      // Hata GoalsProvider.error üzerinden sakin biçimde gösterilir.
    } finally {
      setPendingGoalId((current) => (current === goalId ? null : current));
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
            Bugün
          </Text>

          <View style={[styles.countPill, { backgroundColor: colors.stone }]}>
            <Text
              numberOfLines={1}
              style={[typography.labelSm, { color: colors.muted }]}
            >
              {completedTodayCount}/{activeGoals.length} tamam
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Text
            numberOfLines={1}
            style={[
              typography.labelMd,
              styles.longestText,
              { color: colors.accent },
            ]}
          >
            {longestAcrossActive} gün en uzun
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

        {isLoading && activeGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[typography.bodyMd, { color: colors.muted }]}>
              Hedefler yükleniyor...
            </Text>
          </View>
        ) : activeGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <View
              style={[styles.emptyIconCircle, { backgroundColor: colors.peach }]}
            >
              <ChainIcon size={22} color={colors.accent} />
            </View>
            <Text
              style={[
                typography.sectionTitle,
                styles.emptyTitle,
                { color: colors.onSurface },
              ]}
            >
              Henüz aktif hedef yok
            </Text>
            <Text
              style={[
                typography.bodyMd,
                styles.emptyBody,
                { color: colors.muted },
              ]}
            >
              Zinciri kırmadan ilerlemek istediğin ilk hedefi aşağıdaki +
              düğmesiyle ekle.
            </Text>
          </View>
        ) : (
          <View>
            <Divider style={styles.listDivider} />

            {activeGoals.map((goal) => {
              const isSelected = isWide && selectedGoal?.id === goal.id;
              const isPending = pendingGoalId === goal.id;
              const subtitle = buildGoalSubtitle(goal);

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
                      accessibilityLabel={`${goal.title}, ${subtitle}, detayları aç`}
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
                          {
                            color: goal.completedToday
                              ? colors.accent
                              : colors.muted,
                          },
                        ]}
                      >
                        {subtitle}
                      </Text>
                    </Pressable>

                    {goal.completedToday ? (
                      <PillButton
                        variant="peach"
                        label="Yapıldı"
                        icon={<CheckIcon size={14} color={colors.accent} />}
                        textStyle={{ color: colors.onPeach }}
                        disabled={isPending}
                        accessibilityLabel={`${goal.title} hedefi bugün yapıldı, geri al`}
                        accessibilityState={{ selected: true }}
                        onPress={() => void handleToggleToday(goal.id)}
                      />
                    ) : (
                      <PillButton
                        variant="neutral"
                        label="Tamamla"
                        icon={<CheckIcon size={14} color={colors.onSurface} />}
                        disabled={isPending}
                        accessibilityLabel={`${goal.title} hedefini bugün tamamla`}
                        accessibilityState={{ selected: false }}
                        onPress={() => void handleToggleToday(goal.id)}
                      />
                    )}
                  </View>

                  <Divider style={styles.listDivider} />
                </View>
              );
            })}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tüm aktif hedefler (${activeGoals.length})`}
              onPress={() => router.push('/active-goals')}
              style={({ pressed }) => [
                styles.allActiveLink,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[typography.labelMd, { color: colors.muted }]}>
                Tüm aktif hedefler ({activeGoals.length})
              </Text>
              <ChevronRightIcon size={14} color={colors.muted} />
            </Pressable>
          </View>
        )}
      </ScrollView>

      <FloatingDock
        activeTab="active"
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
            <ChainIcon size={22} color={colors.muted} />
          </View>
          <Text
            style={[
              typography.sectionTitle,
              styles.emptyTitle,
              { color: colors.onSurface },
            ]}
          >
            Bir hedef seç
          </Text>
          <Text
            style={[
              typography.bodyMd,
              styles.emptyBody,
              { color: colors.muted },
            ]}
          >
            Zincir takvimini görmek için soldan bir hedef seç veya yeni hedef
            oluştur.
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
  longestText: {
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
    gap: 4,
    minWidth: 0,
  },
  goalTitle: {
    flexShrink: 1,
  },
  goalSubtitle: {
    marginTop: 4,
  },
  allActiveLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.pageMargin,
    marginTop: spacing.gutterXs,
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
