import { useCallback, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseDayKey } from '@/domain/dayKey';
import type { DayKey, GoalWithStats } from '@/domain/types';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useGoals } from '@/state';
import {
  DARK_COLORS,
  FONT_FAMILIES,
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

import { ChainCalendar } from './ChainCalendar';
import { Divider } from './Divider';
import {
  CheckCircleIcon,
  CheckIcon,
  ChevronLeftIcon,
  EditIcon,
  MoreHorizontalIcon,
  RepeatIcon,
  TrashIcon,
} from './Icons';
import { PillButton } from './PillButton';
import { useIsWideLayout } from './ResponsiveLayout';
import { ThemeToggleButton } from './ThemeToggleButton';

export interface GoalDetailViewProps {
  goal: GoalWithStats;
  embedded?: boolean;
  onBack?: () => void;
  onDeleted?: () => void;
  onRestarted?: (newGoal: GoalWithStats) => void;
  onMenuOpenChange?: (open: boolean) => void;
  testID?: string;
}

type MenuMode = 'menu' | 'rename' | 'deleteConfirm';

interface CalendarMonthState {
  goalId: string;
  year: number;
  month: number;
}

function getInitialCalendarMonth(
  goal: GoalWithStats,
  todayKey: DayKey
): { year: number; month: number } {
  if (goal.isCompleted && goal.checkinDayKeys.length > 0) {
    const latest = goal.checkinDayKeys[goal.checkinDayKeys.length - 1];
    const parsed = parseDayKey(latest);
    return { year: parsed.year, month: parsed.month };
  }

  const parsedToday = parseDayKey(todayKey);
  return { year: parsedToday.year, month: parsedToday.month };
}

export function GoalDetailView({
  goal,
  embedded = false,
  onBack,
  onDeleted,
  onRestarted,
  onMenuOpenChange,
  testID,
}: GoalDetailViewProps) {
  const { colors, isDark } = useTheme();
  const isWide = useIsWideLayout();
  const insets = useSafeAreaInsets();
  const {
    todayKey,
    toggleCheckin,
    updateGoal,
    completeGoal,
    reopenGoal,
    restartGoal,
    deleteGoal,
  } = useGoals();

  const [calendarState, setCalendarState] =
    useState<CalendarMonthState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMode, setMenuMode] = useState<MenuMode>('menu');
  const [renameDraft, setRenameDraft] = useState(goal.title);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const displayedMonth = useMemo(() => {
    if (calendarState && calendarState.goalId === goal.id) {
      return { year: calendarState.year, month: calendarState.month };
    }
    return getInitialCalendarMonth(goal, todayKey);
  }, [calendarState, goal, todayKey]);

  const closeMenu = useCallback(() => {
    if (isMutating) {
      return;
    }
    setMenuOpen(false);
    setMenuMode('menu');
    setMenuError(null);
    onMenuOpenChange?.(false);
  }, [isMutating, onMenuOpenChange]);

  useEscapeKey(closeMenu, menuOpen);

  const openMenu = () => {
    setMenuMode('menu');
    setRenameDraft(goal.title);
    setMenuError(null);
    setActionError(null);
    setMenuOpen(true);
    onMenuOpenChange?.(true);
  };

  const handleToggleDay = async (dayKey: DayKey) => {
    if (isMutating || dayKey > todayKey) {
      return;
    }

    setActionError(null);
    setFeedbackMessage(null);
    setIsMutating(true);
    try {
      await toggleCheckin(goal.id, dayKey);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'İşaretleme güncellenemedi.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleRestart = async () => {
    if (isMutating) {
      return;
    }

    setActionError(null);
    setIsMutating(true);
    try {
      const created = await restartGoal(goal.id);
      setFeedbackMessage('Yeni aktif zincir bugünden başlatıldı.');
      onRestarted?.(created);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Hedef tekrar başlatılamadı.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleReopen = async () => {
    if (isMutating) {
      return;
    }

    setActionError(null);
    setMenuError(null);
    setIsMutating(true);
    try {
      await reopenGoal(goal.id);
      setMenuOpen(false);
      setMenuMode('menu');
      onMenuOpenChange?.(false);
      setFeedbackMessage('Hedef yeniden aktif listeye alındı.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Hedef yeniden açılamadı.';
      if (menuOpen) {
        setMenuError(msg);
      } else {
        setActionError(msg);
      }
    } finally {
      setIsMutating(false);
    }
  };

  const handleComplete = async () => {
    if (isMutating) {
      return;
    }

    setMenuError(null);
    setActionError(null);
    setIsMutating(true);
    try {
      await completeGoal(goal.id);
      setMenuOpen(false);
      setMenuMode('menu');
      onMenuOpenChange?.(false);
      setFeedbackMessage('Hedef bitenler listesine taşındı.');
    } catch (err) {
      setMenuError(
        err instanceof Error ? err.message : 'Hedef tamamlanamadı.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleRenameSubmit = async () => {
    const trimmed = renameDraft.trim();
    if (trimmed.length === 0) {
      setMenuError('Lütfen bir hedef adı girin.');
      return;
    }

    setMenuError(null);
    setActionError(null);
    setIsMutating(true);
    try {
      await updateGoal(goal.id, { title: trimmed });
      setMenuOpen(false);
      setMenuMode('menu');
      onMenuOpenChange?.(false);
    } catch (err) {
      setMenuError(
        err instanceof Error ? err.message : 'Hedef adı güncellenemedi.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (isMutating) {
      return;
    }

    setMenuError(null);
    setActionError(null);
    setIsMutating(true);
    try {
      await deleteGoal(goal.id);
      setMenuOpen(false);
      setMenuMode('menu');
      onMenuOpenChange?.(false);
      onDeleted?.();
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Hedef silinemedi.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleChangeMonth = (nextYear: number, nextMonth: number) => {
    setCalendarState({
      goalId: goal.id,
      year: nextYear,
      month: nextMonth,
    });
  };

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          paddingTop: embedded ? insets.top : 0,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {!embedded ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Geri"
              onPress={onBack}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
              ]}
            >
              <ChevronLeftIcon size={22} color={colors.onSurface} />
            </Pressable>
          ) : (
            <View style={styles.headerSpacer} />
          )}
        </View>

        <Text
          numberOfLines={1}
          accessibilityRole="header"
          style={[
            typography.titleMd,
            styles.headerTitle,
            { color: colors.onSurface, fontFamily: FONT_FAMILIES.semiBold },
          ]}
        >
          {goal.title}
        </Text>

        <View style={styles.headerRight}>
          <ThemeToggleButton />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hedef seçenekleri"
            onPress={openMenu}
            style={({ pressed }) => [
              styles.moreButton,
              {
                borderColor: colors.divider,
                backgroundColor: colors.elevated,
              },
              pressed && styles.pressed,
            ]}
          >
            <MoreHorizontalIcon size={18} color={colors.onSurface} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterLg) + spacing.gutterLg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentColumn}>
          <View style={styles.hero}>
            <Text style={[typography.bodyMd, { color: colors.muted }]}>
              Mevcut seri
            </Text>

            <Text
              accessibilityRole="text"
              accessibilityLabel={`Mevcut seri ${goal.currentStreak} gün`}
              style={[
                typography.displayStreak,
                styles.streakValue,
                { color: colors.onSurface },
              ]}
            >
              {goal.currentStreak} gün
            </Text>

            <Text
              style={[
                typography.bodyMd,
                styles.longestLabel,
                { color: colors.muted },
              ]}
            >
              En uzun seri · {goal.longestStreak} gün
            </Text>

            <View style={styles.heroActions}>
              {goal.isCompleted ? (
                <>
                  <PillButton
                    variant="peach"
                    label="Tekrar"
                    icon={<RepeatIcon size={14} color={colors.accent} />}
                    textStyle={{ color: colors.onPeach }}
                    disabled={isMutating}
                    accessibilityLabel={`${goal.title} hedefini tekrar başlat`}
                    onPress={() => void handleRestart()}
                  />
                  <PillButton
                    variant="neutral"
                    label="Yeniden aç"
                    disabled={isMutating}
                    accessibilityLabel={`${goal.title} hedefini yeniden aç`}
                    onPress={() => void handleReopen()}
                  />
                </>
              ) : goal.completedToday ? (
                <PillButton
                  variant="peach"
                  label="Tamamlandı"
                  icon={<CheckIcon size={14} color={colors.accent} />}
                  textStyle={{ color: colors.onPeach }}
                  disabled={isMutating}
                  accessibilityLabel="Bugün tamamlandı, geri almak için dokun"
                  accessibilityState={{ selected: true }}
                  onPress={() => void handleToggleDay(todayKey)}
                />
              ) : (
                <PillButton
                  variant="neutral"
                  label="Bugünü tamamla"
                  icon={<CheckIcon size={14} color={colors.onSurface} />}
                  disabled={isMutating}
                  accessibilityLabel="Bugünü tamamla"
                  accessibilityState={{ selected: false }}
                  onPress={() => void handleToggleDay(todayKey)}
                />
              )}
            </View>

            {actionError ? (
              <Text
                accessibilityRole="alert"
                style={[
                  typography.labelSm,
                  styles.statusText,
                  { color: colors.accent },
                ]}
              >
                {actionError}
              </Text>
            ) : feedbackMessage ? (
              <Text
                accessibilityRole="text"
                style={[
                  typography.labelSm,
                  styles.statusText,
                  { color: colors.accent },
                ]}
              >
                {feedbackMessage}
              </Text>
            ) : null}
          </View>

          <Divider style={styles.sectionDivider} />

          <View style={styles.calendarSection}>
            <ChainCalendar
              year={displayedMonth.year}
              month={displayedMonth.month}
              todayKey={todayKey}
              checkinDayKeys={goal.checkinDayKeys}
              onChangeMonth={handleChangeMonth}
              onToggleDay={(dayKey) => void handleToggleDay(dayKey)}
              disabled={isMutating}
              testID="chain-calendar"
            />

            <Text
              style={[
                typography.labelSm,
                styles.calendarHint,
                { color: colors.muted },
              ]}
            >
              Geçmiş bir günü düzenlemek için dokun.
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[
            styles.modalBackdrop,
            isWide ? styles.modalBackdropWide : styles.modalBackdropNarrow,
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Menüyü kapat"
            style={StyleSheet.absoluteFill}
            onPress={closeMenu}
          />

          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              isWide ? styles.sheetDialog : styles.sheetBottom,
              {
                backgroundColor: colors.elevated,
                borderColor: colors.divider,
                paddingBottom: isWide
                  ? spacing.gutterLg
                  : Math.max(insets.bottom, spacing.gutterLg),
              },
            ]}
          >
            {menuMode === 'menu' ? (
              <View>
                <Text
                  numberOfLines={1}
                  style={[
                    typography.labelSm,
                    styles.sheetHeaderLabel,
                    { color: colors.muted },
                  ]}
                >
                  {goal.title}
                </Text>

                <Divider />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ad değiştir"
                  onPress={() => {
                    setRenameDraft(goal.title);
                    setMenuError(null);
                    setMenuMode('rename');
                  }}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: colors.stone },
                  ]}
                >
                  <EditIcon size={18} color={colors.onSurface} />
                  <Text
                    style={[typography.bodyMd, { color: colors.onSurface }]}
                  >
                    Ad değiştir
                  </Text>
                </Pressable>

                <Divider />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={goal.isCompleted ? 'Yeniden aç' : 'Bitir'}
                  disabled={isMutating}
                  onPress={() =>
                    void (goal.isCompleted ? handleReopen() : handleComplete())
                  }
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: colors.stone },
                  ]}
                >
                  {goal.isCompleted ? (
                    <RepeatIcon size={18} color={colors.onSurface} />
                  ) : (
                    <CheckCircleIcon size={18} color={colors.onSurface} />
                  )}
                  <Text
                    style={[typography.bodyMd, { color: colors.onSurface }]}
                  >
                    {goal.isCompleted ? 'Yeniden aç' : 'Bitir'}
                  </Text>
                </Pressable>

                <Divider />

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sil"
                  onPress={() => {
                    setMenuError(null);
                    setMenuMode('deleteConfirm');
                  }}
                  style={({ pressed }) => [
                    styles.menuItem,
                    pressed && { backgroundColor: colors.stone },
                  ]}
                >
                  <TrashIcon size={18} color={colors.accent} />
                  <Text style={[typography.bodyMd, { color: colors.accent }]}>
                    Sil
                  </Text>
                </Pressable>

                {menuError ? (
                  <Text
                    accessibilityRole="alert"
                    style={[
                      typography.labelSm,
                      styles.menuError,
                      { color: colors.accent },
                    ]}
                  >
                    {menuError}
                  </Text>
                ) : null}

                <View style={styles.menuFooter}>
                  <PillButton
                    variant="neutral"
                    label="Kapat"
                    onPress={closeMenu}
                  />
                </View>
              </View>
            ) : menuMode === 'rename' ? (
              <View style={styles.sheetForm}>
                <Text
                  style={[
                    typography.sectionTitle,
                    { color: colors.onSurface },
                  ]}
                >
                  Ad değiştir
                </Text>

                <TextInput
                  value={renameDraft}
                  onChangeText={(text) => {
                    setRenameDraft(text);
                    if (menuError) {
                      setMenuError(null);
                    }
                  }}
                  placeholder="Hedef adı"
                  placeholderTextColor={colors.muted}
                  accessibilityLabel="Yeni hedef adı"
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={() => void handleRenameSubmit()}
                  style={[
                    styles.renameInput,
                    typography.bodyMd,
                    {
                      backgroundColor: colors.stone,
                      color: colors.onSurface,
                      borderColor: menuError ? colors.accent : colors.divider,
                    },
                  ]}
                />

                {menuError ? (
                  <Text
                    accessibilityRole="alert"
                    style={[typography.labelSm, { color: colors.accent }]}
                  >
                    {menuError}
                  </Text>
                ) : null}

                <View style={styles.sheetActions}>
                  <PillButton
                    variant="neutral"
                    label="Vazgeç"
                    disabled={isMutating}
                    onPress={() => {
                      setMenuError(null);
                      setMenuMode('menu');
                    }}
                  />
                  <PillButton
                    variant="peach"
                    label="Kaydet"
                    disabled={isMutating}
                    textStyle={{ color: colors.onPeach }}
                    onPress={() => void handleRenameSubmit()}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.sheetForm}>
                <Text
                  style={[
                    typography.sectionTitle,
                    { color: colors.onSurface },
                  ]}
                >
                  Hedef silinsin mi?
                </Text>

                <Text style={[typography.bodyMd, { color: colors.muted }]}>
                  &ldquo;{goal.title}&rdquo; ve tüm zincir geçmişi cihazdan
                  kalıcı olarak silinecek.
                </Text>

                {menuError ? (
                  <Text
                    accessibilityRole="alert"
                    style={[typography.labelSm, { color: colors.accent }]}
                  >
                    {menuError}
                  </Text>
                ) : null}

                <View style={styles.sheetActions}>
                  <PillButton
                    variant="neutral"
                    label="Vazgeç"
                    disabled={isMutating}
                    onPress={() => {
                      setMenuError(null);
                      setMenuMode('menu');
                    }}
                  />
                  <PillButton
                    variant="accent"
                    label="Sil"
                    accessibilityLabel="Hedefi kalıcı olarak sil"
                    disabled={isMutating}
                    textStyle={{
                      color: isDark ? DARK_COLORS.surface : '#FFFFFF',
                    }}
                    onPress={() => void handleDeleteConfirm()}
                  />
                </View>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterSm,
    paddingBottom: spacing.gutterSm,
    minHeight: 60,
  },
  headerLeft: {
    width: 96,
    alignItems: 'flex-start',
    marginLeft: -spacing.gutterSm,
  },
  headerSpacer: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    width: 96,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginRight: -spacing.gutterXs,
  },
  iconButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.pageMargin,
  },
  contentColumn: {
    width: '100%',
    maxWidth: 460,
  },
  hero: {
    alignItems: 'center',
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  streakValue: {
    marginTop: spacing.gutterXs,
    fontVariant: ['tabular-nums'],
  },
  longestLabel: {
    marginTop: spacing.gutterXs,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.gutterSm,
    marginTop: spacing.gutterLg,
  },
  statusText: {
    marginTop: spacing.gutterMd,
    textAlign: 'center',
  },
  sectionDivider: {
    marginBottom: spacing.gutterLg,
  },
  calendarSection: {
    width: '100%',
  },
  calendarHint: {
    marginTop: spacing.gutterLg,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 17, 17, 0.36)',
  },
  modalBackdropNarrow: {
    justifyContent: 'flex-end',
  },
  modalBackdropWide: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterLg,
  },
  sheet: {
    borderWidth: 1,
    paddingTop: spacing.gutterMd,
    paddingHorizontal: spacing.pageMargin,
  },
  sheetBottom: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderBottomWidth: 0,
  },
  sheetDialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: radii.lg,
  },
  sheetHeaderLabel: {
    paddingBottom: spacing.gutterSm,
    textAlign: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    minHeight: 52,
    paddingHorizontal: spacing.gutterSm,
    borderRadius: radii.default,
  },
  menuError: {
    marginTop: spacing.gutterSm,
    textAlign: 'center',
  },
  menuFooter: {
    marginTop: spacing.gutterMd,
    alignItems: 'center',
  },
  sheetForm: {
    gap: spacing.gutterMd,
    paddingTop: spacing.gutterXs,
  },
  renameInput: {
    minHeight: 50,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.gutterMd,
  },
  sheetActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.gutterSm,
    marginTop: spacing.gutterXs,
  },
  pressed: {
    opacity: 0.65,
  },
});
