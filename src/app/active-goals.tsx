import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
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
  ChevronLeftIcon,
  ChevronRightIcon,
  Divider,
  GoalDetailView,
  MasterDetailLayout,
  MiniChainDots,
  PillButton,
  PlusIcon,
  ThemeToggleButton,
  useIsWideLayout,
} from '@/components';
import { formatShortTurkishDate } from '@/domain/dayKey';
import type { ActiveGoalsFilter } from '@/domain/types';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useGoals } from '@/state';
import {
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

export default function ActiveGoalsScreen() {
  const { colors } = useTheme();
  const isWide = useIsWideLayout();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { activeGoals, isLoading } = useGoals();

  const [filter, setFilter] = useState<ActiveGoalsFilter>('all');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [isDetailMenuOpen, setIsDetailMenuOpen] = useState(false);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/today');
  }, []);

  useEscapeKey(handleBack, !isDetailMenuOpen);

  const counts = useMemo(() => {
    let done = 0;
    for (const goal of activeGoals) {
      if (goal.completedToday) {
        done += 1;
      }
    }
    return {
      all: activeGoals.length,
      remaining: activeGoals.length - done,
      done,
    };
  }, [activeGoals]);

  const filteredGoals = useMemo(() => {
    if (filter === 'remaining') {
      return activeGoals.filter((goal) => !goal.completedToday);
    }
    if (filter === 'completed_today') {
      return activeGoals.filter((goal) => goal.completedToday);
    }
    return activeGoals;
  }, [activeGoals, filter]);

  const selectedGoal = useMemo(() => {
    if (selectedGoalId) {
      const found = filteredGoals.find((goal) => goal.id === selectedGoalId);
      if (found) {
        return found;
      }
    }
    return filteredGoals[0] ?? null;
  }, [filteredGoals, selectedGoalId]);

  const handleOpenGoal = (goalId: string) => {
    if (isWide) {
      setSelectedGoalId(goalId);
      return;
    }
    router.push({ pathname: '/goal/[id]', params: { id: goalId } });
  };

  const emptyMessage = useMemo(() => {
    if (activeGoals.length === 0) {
      return {
        title: 'Henüz aktif hedef yok',
        body: 'Sağ üstteki + düğmesiyle yeni bir hedef oluşturabilirsin.',
      };
    }
    if (filter === 'remaining') {
      return {
        title: 'Bugün için kalan hedef yok',
        body: 'Tüm aktif hedeflerini bugün tamamladın.',
      };
    }
    return {
      title: 'Bugün henüz tamamlanan hedef yok',
      body: 'Bugün ekranından hedeflerini işaretleyerek zincirini sürdürebilirsin.',
    };
  }, [activeGoals.length, filter]);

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri"
          onPress={handleBack}
          style={({ pressed }) => [
            styles.circleButton,
            { backgroundColor: colors.stone },
            pressed && styles.pressed,
          ]}
        >
          <ChevronLeftIcon size={18} color={colors.onSurface} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text
            accessibilityRole="header"
            numberOfLines={1}
            style={[typography.headlineMd, { color: colors.onSurface }]}
          >
            Aktif hedefler
          </Text>
          <Text
            numberOfLines={1}
            style={[typography.labelSm, { color: colors.muted }]}
          >
            Tüm liste · 7 günlük seri ve bitişler
          </Text>
        </View>

        <View style={styles.headerRight}>
          <ThemeToggleButton />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Yeni hedef ekle"
            onPress={() => router.push('/new-goal')}
            style={({ pressed }) => [
              styles.circleButton,
              { backgroundColor: colors.peach },
              pressed && styles.pressed,
            ]}
          >
            <PlusIcon size={18} color={colors.onPeach} />
          </Pressable>
        </View>
      </View>

      <View
        accessibilityRole="tablist"
        accessibilityLabel="Hedef filtreleri"
        style={styles.filterRow}
      >
        <PillButton
          variant={filter === 'all' ? 'chipSelected' : 'chip'}
          label={`Tümü (${counts.all})`}
          accessibilityRole="tab"
          accessibilityState={{ selected: filter === 'all' }}
          onPress={() => setFilter('all')}
        />
        <PillButton
          variant={filter === 'remaining' ? 'chipSelected' : 'chip'}
          label={`Kalan (${counts.remaining})`}
          accessibilityRole="tab"
          accessibilityState={{ selected: filter === 'remaining' }}
          onPress={() => setFilter('remaining')}
        />
        <PillButton
          variant={filter === 'completed_today' ? 'chipSelected' : 'chip'}
          label={`Bugün tamam (${counts.done})`}
          accessibilityRole="tab"
          accessibilityState={{ selected: filter === 'completed_today' }}
          onPress={() => setFilter('completed_today')}
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterLg) + spacing.gutterLg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading && activeGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[typography.bodyMd, { color: colors.muted }]}>
              Hedefler yükleniyor...
            </Text>
          </View>
        ) : filteredGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              style={[
                typography.sectionTitle,
                styles.emptyTitle,
                { color: colors.onSurface },
              ]}
            >
              {emptyMessage.title}
            </Text>
            <Text
              style={[
                typography.bodyMd,
                styles.emptyBody,
                { color: colors.muted },
              ]}
            >
              {emptyMessage.body}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <Divider style={styles.listDivider} />

            {filteredGoals.map((goal) => {
              const isSelected = isWide && selectedGoal?.id === goal.id;
              const metaColor = goal.completedToday
                ? colors.accent
                : colors.muted;
              const streakColor = goal.completedToday
                ? colors.accent
                : goal.currentStreak > 0
                  ? colors.onSurface
                  : colors.muted;
              const endDate = formatShortTurkishDate(goal.endDayKey);

              return (
                <View key={goal.id}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${goal.title}, ${goal.completedDaysCount}/${goal.targetDays} gün, ${endDate}, ${goal.currentStreak} gün seri`}
                    accessibilityState={
                      isWide ? { selected: isSelected } : undefined
                    }
                    onPress={() => handleOpenGoal(goal.id)}
                    style={({ pressed }) => [
                      styles.goalRow,
                      isSelected && { backgroundColor: colors.stone },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.goalLeft}>
                      <Text
                        numberOfLines={1}
                        style={[typography.titleMd, { color: colors.onSurface }]}
                      >
                        {goal.title}
                      </Text>

                      <View style={styles.goalMetaRow}>
                        <MiniChainDots
                          entries={goal.last7Days}
                          currentStreak={goal.currentStreak}
                        />
                        <Text
                          numberOfLines={1}
                          style={[typography.bodyMd, { color: metaColor }]}
                        >
                          {goal.completedDaysCount}/{goal.targetDays} gün ·{' '}
                          {endDate}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.goalRight}>
                      <Text style={[typography.labelMd, { color: streakColor }]}>
                        {goal.currentStreak} gün
                      </Text>
                      <ChevronRightIcon size={14} color={colors.muted} />
                    </View>
                  </Pressable>

                  <Divider style={styles.listDivider} />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );

  return (
    <MasterDetailLayout
      master={masterContent}
      masterWidth={width >= 960 ? 440 : 390}
      detail={
        selectedGoal ? (
          <GoalDetailView
            key={selectedGoal.id}
            goal={selectedGoal}
            embedded
            onDeleted={() => setSelectedGoalId(null)}
            onMenuOpenChange={setIsDetailMenuOpen}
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
            Detayları ve zincir takvimini görmek için soldan bir hedef seç.
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  masterContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
    paddingBottom: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  headerCenter: {
    flex: 1,
    minWidth: 0,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  circleButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterSm,
  },
  scrollContent: {
    flexGrow: 1,
  },
  listContainer: {
    marginTop: spacing.gutterXs,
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
    minHeight: 72,
  },
  goalLeft: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gutterSm,
  },
  goalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  goalRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.section,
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
