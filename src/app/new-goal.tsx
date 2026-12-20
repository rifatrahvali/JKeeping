import { router } from 'expo-router';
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
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ChainIcon,
  CheckIcon,
  ChevronLeftIcon,
  Divider,
  PillButton,
  ThemeToggleButton,
  useIsWideLayout,
} from '@/components';
import { formatLongTurkishDate } from '@/domain/dayKey';
import { computeEndDayKey } from '@/domain/streak';
import {
  DEFAULT_TARGET_DAYS,
  TARGET_DAYS_PRESETS,
  type TargetDaysPreset,
} from '@/domain/types';
import { useEscapeKey } from '@/hooks/useEscapeKey';
import { useGoals } from '@/state';
import {
  FONT_FAMILIES,
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

const QUICK_IDEAS = [
  'Kitap okuma',
  'İngilizce',
  'Eskiz defteri',
  'Koşu',
] as const;

const REMINDER_TIME_PRESETS = [
  '07:00',
  '08:00',
  '09:00',
  '12:00',
  '18:00',
  '20:00',
  '21:00',
  '22:00',
  '23:00',
] as const;

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export default function NewGoalScreen() {
  const { colors } = useTheme();
  const isWide = useIsWideLayout();
  const { todayKey, topics, createGoal, createTopic } = useGoals();

  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [isTitleFocused, setIsTitleFocused] = useState(false);

  const [targetDays, setTargetDays] =
    useState<TargetDaysPreset>(DEFAULT_TARGET_DAYS);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');
  const [topicError, setTopicError] = useState<string | null>(null);
  const [isSavingTopic, setIsSavingTopic] = useState(false);

  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('21:00');
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [timeDraft, setTimeDraft] = useState('21:00');
  const [timeError, setTimeError] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const startDayKey = todayKey;
  const endDayKey = useMemo(
    () => computeEndDayKey(startDayKey, targetDays),
    [startDayKey, targetDays]
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/today');
  }, []);

  const handleCloseTimePicker = useCallback(() => {
    setTimePickerOpen(false);
    setTimeError(null);
  }, []);

  useEscapeKey(
    timePickerOpen ? handleCloseTimePicker : handleBack,
    true
  );

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length === 0) {
      setTitleError('Lütfen bir hedef adı girin.');
      return;
    }

    setTitleError(null);
    setSubmitError(null);
    setIsSaving(true);

    try {
      await createGoal({
        title: trimmedTitle,
        topicId: selectedTopicId,
        startDayKey,
        targetDays,
        reminderEnabled,
        reminderTimeHhmm: reminderTime,
      });
      handleBack();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Hedef kaydedilemedi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateTopic = async () => {
    if (isSavingTopic) {
      return;
    }

    const trimmed = newTopicName.trim();
    if (trimmed.length === 0) {
      setTopicError('Konu adı boş olamaz.');
      return;
    }

    setTopicError(null);
    setIsSavingTopic(true);
    try {
      const topic = await createTopic(trimmed);
      setSelectedTopicId(topic.id);
      setNewTopicName('');
      setIsAddingTopic(false);
    } catch (err) {
      setTopicError(
        err instanceof Error ? err.message : 'Konu eklenemedi.'
      );
    } finally {
      setIsSavingTopic(false);
    }
  };

  const handleOpenTimePicker = () => {
    setTimeDraft(reminderTime);
    setTimeError(null);
    setTimePickerOpen(true);
  };

  const handleApplyTime = () => {
    const trimmed = timeDraft.trim();
    if (!TIME_PATTERN.test(trimmed)) {
      setTimeError('Saati SS:DD biçiminde girin (ör. 21:00).');
      return;
    }
    setReminderTime(trimmed);
    setTimeError(null);
    setTimePickerOpen(false);
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.surface }]}
    >
      <View style={styles.topBar}>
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

        <View style={styles.topBarRight}>
          <ThemeToggleButton />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hedefi kaydet"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={() => void handleSave()}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: colors.peach },
              isSaving && styles.disabled,
              pressed && !isSaving && styles.pressed,
            ]}
          >
            <CheckIcon size={20} color={colors.accent} strokeWidth={1.5} />
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formColumn}>
            <View style={styles.introRow}>
              <View
                style={[styles.iconCircle, { backgroundColor: colors.peach }]}
              >
                <ChainIcon size={22} color={colors.accent} />
              </View>

              <View style={styles.introText}>
                <Text
                  accessibilityRole="header"
                  style={[typography.headlineMd, { color: colors.onSurface }]}
                >
                  Yeni hedef
                </Text>
                <Text
                  style={[
                    typography.bodyMd,
                    styles.introSubtitle,
                    { color: colors.muted },
                  ]}
                >
                  Zinciri kırmadan sürdürmek istediğin hedefe ad ver.
                </Text>
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <TextInput
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (titleError) {
                    setTitleError(null);
                  }
                  if (submitError) {
                    setSubmitError(null);
                  }
                }}
                onFocus={() => setIsTitleFocused(true)}
                onBlur={() => setIsTitleFocused(false)}
                placeholder="Örn. Günlük eskiz"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Hedef adı"
                returnKeyType="done"
                onSubmitEditing={() => void handleSave()}
                style={[
                  styles.titleInput,
                  typography.bodyMd,
                  {
                    backgroundColor: colors.stone,
                    color: colors.onSurface,
                    borderColor:
                      isTitleFocused || titleError
                        ? colors.accent
                        : 'transparent',
                  },
                ]}
              />

              {titleError ? (
                <Text
                  accessibilityRole="alert"
                  style={[
                    typography.labelSm,
                    styles.errorText,
                    { color: colors.accent },
                  ]}
                >
                  {titleError}
                </Text>
              ) : null}

              {submitError ? (
                <Text
                  accessibilityRole="alert"
                  style={[
                    typography.labelSm,
                    styles.errorText,
                    { color: colors.accent },
                  ]}
                >
                  {submitError}
                </Text>
              ) : null}
            </View>

            <View style={styles.sectionBlock}>
              <Text style={[typography.labelSm, { color: colors.muted }]}>
                Hızlı fikirler
              </Text>
              <View style={styles.chipWrap}>
                {QUICK_IDEAS.map((idea) => {
                  const selected = title.trim() === idea;
                  return (
                    <PillButton
                      key={idea}
                      variant={selected ? 'chipSelected' : 'neutral'}
                      label={idea}
                      accessibilityState={{ selected }}
                      onPress={() => {
                        setTitle(idea);
                        setTitleError(null);
                        setSubmitError(null);
                      }}
                    />
                  );
                })}
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={[typography.labelSm, { color: colors.muted }]}>
                Başlangıç ve bitiş
              </Text>

              <View style={styles.dateCardsRow}>
                <View
                  style={[styles.dateCard, { backgroundColor: colors.stone }]}
                >
                  <Text style={[typography.labelSm, { color: colors.muted }]}>
                    Başlangıç
                  </Text>
                  <Text
                    style={[
                      typography.bodyMd,
                      styles.dateValue,
                      {
                        color: colors.onSurface,
                        fontFamily: FONT_FAMILIES.semiBold,
                      },
                    ]}
                  >
                    {formatLongTurkishDate(startDayKey)}
                  </Text>
                </View>

                <View
                  style={[styles.dateCard, { backgroundColor: colors.stone }]}
                >
                  <Text style={[typography.labelSm, { color: colors.muted }]}>
                    Bitiş
                  </Text>
                  <Text
                    style={[
                      typography.bodyMd,
                      styles.dateValue,
                      {
                        color: colors.onSurface,
                        fontFamily: FONT_FAMILIES.semiBold,
                      },
                    ]}
                  >
                    {formatLongTurkishDate(endDayKey)}
                  </Text>
                </View>
              </View>

              <View style={styles.chipWrap}>
                {TARGET_DAYS_PRESETS.map((days) => {
                  const selected = targetDays === days;
                  return (
                    <PillButton
                      key={days}
                      variant={selected ? 'chipSelected' : 'neutral'}
                      label={`${days} gün`}
                      accessibilityState={{ selected }}
                      onPress={() => setTargetDays(days)}
                    />
                  );
                })}
              </View>
            </View>

            <View style={styles.sectionBlock}>
              <Text
                style={[
                  typography.labelSm,
                  {
                    color: colors.onSurface,
                    fontFamily: FONT_FAMILIES.semiBold,
                  },
                ]}
              >
                Konu (isteğe bağlı)
              </Text>

              <View style={styles.chipWrap}>
                <PillButton
                  variant={selectedTopicId === null ? 'chipSelected' : 'neutral'}
                  label="Konusuz"
                  icon={
                    selectedTopicId === null ? (
                      <CheckIcon size={14} color={colors.onPeach} />
                    ) : undefined
                  }
                  accessibilityState={{ selected: selectedTopicId === null }}
                  onPress={() => setSelectedTopicId(null)}
                />

                {topics.map((topic) => {
                  const selected = selectedTopicId === topic.id;
                  return (
                    <PillButton
                      key={topic.id}
                      variant={selected ? 'chipSelected' : 'neutral'}
                      label={topic.name}
                      icon={
                        selected ? (
                          <CheckIcon size={14} color={colors.onPeach} />
                        ) : undefined
                      }
                      accessibilityState={{ selected }}
                      onPress={() => setSelectedTopicId(topic.id)}
                    />
                  );
                })}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Yeni konu ekle"
                  accessibilityState={{ expanded: isAddingTopic }}
                  hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  onPress={() => {
                    setTopicError(null);
                    setIsAddingTopic((prev) => !prev);
                  }}
                  style={({ pressed }) => [
                    styles.newTopicChip,
                    {
                      borderColor: colors.divider,
                      backgroundColor: 'transparent',
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[typography.labelMd, { color: colors.onSurface }]}
                  >
                    Yeni konu
                  </Text>
                </Pressable>
              </View>

              {isAddingTopic ? (
                <View style={styles.newTopicForm}>
                  <TextInput
                    value={newTopicName}
                    onChangeText={(text) => {
                      setNewTopicName(text);
                      if (topicError) {
                        setTopicError(null);
                      }
                    }}
                    placeholder="Konu adı"
                    placeholderTextColor={colors.muted}
                    accessibilityLabel="Yeni konu adı"
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={() => void handleCreateTopic()}
                    style={[
                      styles.topicInput,
                      typography.bodyMd,
                      {
                        backgroundColor: colors.stone,
                        color: colors.onSurface,
                        borderColor: topicError
                          ? colors.accent
                          : colors.divider,
                      },
                    ]}
                  />

                  {topicError ? (
                    <Text
                      accessibilityRole="alert"
                      style={[typography.labelSm, { color: colors.accent }]}
                    >
                      {topicError}
                    </Text>
                  ) : null}

                  <View style={styles.topicActions}>
                    <PillButton
                      variant="neutral"
                      label="Vazgeç"
                      disabled={isSavingTopic}
                      onPress={() => {
                        setIsAddingTopic(false);
                        setNewTopicName('');
                        setTopicError(null);
                      }}
                    />
                    <PillButton
                      variant="peach"
                      label="Ekle"
                      disabled={isSavingTopic}
                      textStyle={{ color: colors.onPeach }}
                      onPress={() => void handleCreateTopic()}
                    />
                  </View>
                </View>
              ) : null}
            </View>

            <Divider style={styles.reminderDivider} />

            <View style={styles.reminderRow}>
              <Text
                style={[
                  typography.bodyMd,
                  {
                    color: colors.onSurface,
                    fontFamily: FONT_FAMILIES.medium,
                  },
                ]}
              >
                Günlük hatırlatıcı
              </Text>

              <View style={styles.reminderControls}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Hatırlatıcı saati ${reminderTime}, değiştirmek için dokun`}
                  onPress={handleOpenTimePicker}
                  style={({ pressed }) => [
                    styles.timeButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      typography.bodyMd,
                      styles.timeText,
                      {
                        color: reminderEnabled
                          ? colors.muted
                          : colors.subtle,
                      },
                    ]}
                  >
                    {reminderTime}
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="switch"
                  accessibilityLabel="Günlük hatırlatıcı"
                  accessibilityState={{ checked: reminderEnabled }}
                  aria-checked={reminderEnabled}
                  onPress={() => setReminderEnabled((prev) => !prev)}
                  style={styles.switchTouchTarget}
                >
                  <View
                    style={[
                      styles.switchTrack,
                      {
                        backgroundColor: reminderEnabled
                          ? colors.accent
                          : colors.subtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.switchThumb,
                        {
                          backgroundColor: colors.elevated,
                          alignSelf: reminderEnabled ? 'flex-end' : 'flex-start',
                        },
                      ]}
                    />
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={timePickerOpen}
        transparent
        animationType="fade"
        onRequestClose={handleCloseTimePicker}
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
            accessibilityLabel="Saat seçiciyi kapat"
            style={StyleSheet.absoluteFill}
            onPress={handleCloseTimePicker}
          />

          <View
            accessibilityViewIsModal
            style={[
              styles.timeSheet,
              isWide ? styles.timeSheetDialog : styles.timeSheetBottom,
              {
                backgroundColor: colors.elevated,
                borderColor: colors.divider,
              },
            ]}
          >
            <Text
              style={[typography.sectionTitle, { color: colors.onSurface }]}
            >
              Hatırlatıcı saati
            </Text>

            <View style={styles.chipWrap}>
              {REMINDER_TIME_PRESETS.map((preset) => {
                const selected = timeDraft.trim() === preset;
                return (
                  <PillButton
                    key={preset}
                    variant={selected ? 'chipSelected' : 'neutral'}
                    label={preset}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setTimeDraft(preset);
                      setTimeError(null);
                    }}
                  />
                );
              })}
            </View>

            <TextInput
              value={timeDraft}
              onChangeText={(text) => {
                setTimeDraft(text);
                if (timeError) {
                  setTimeError(null);
                }
              }}
              placeholder="21:00"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Hatırlatıcı saati (SS:DD)"
              keyboardType="numbers-and-punctuation"
              returnKeyType="done"
              onSubmitEditing={handleApplyTime}
              style={[
                styles.topicInput,
                typography.bodyMd,
                {
                  backgroundColor: colors.stone,
                  color: colors.onSurface,
                  borderColor: timeError ? colors.accent : colors.divider,
                },
              ]}
            />

            {timeError ? (
              <Text
                accessibilityRole="alert"
                style={[typography.labelSm, { color: colors.accent }]}
              >
                {timeError}
              </Text>
            ) : null}

            <View style={styles.topicActions}>
              <PillButton
                variant="neutral"
                label="Vazgeç"
                onPress={handleCloseTimePicker}
              />
              <PillButton
                variant="peach"
                label="Tamam"
                textStyle={{ color: colors.onPeach }}
                onPress={handleApplyTime}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterSm,
    paddingBottom: spacing.gutterSm,
  },
  backButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.gutterSm,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  saveButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.section,
  },
  formColumn: {
    width: '100%',
    maxWidth: 520,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    marginTop: spacing.gutterMd,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: {
    flex: 1,
    minWidth: 0,
  },
  introSubtitle: {
    marginTop: 2,
  },
  fieldBlock: {
    marginTop: spacing.gutterLg,
  },
  titleInput: {
    minHeight: 54,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.gutterMd,
    fontSize: 16,
  },
  errorText: {
    marginTop: 6,
  },
  sectionBlock: {
    marginTop: spacing.gutterLg,
    gap: spacing.gutterSm,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  dateCardsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  dateCard: {
    flex: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
  },
  dateValue: {
    marginTop: 2,
  },
  newTopicChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newTopicForm: {
    marginTop: spacing.gutterXs,
    gap: spacing.gutterSm,
  },
  topicInput: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.gutterMd,
  },
  topicActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.gutterSm,
  },
  reminderDivider: {
    marginTop: spacing.gutterLg,
    marginBottom: spacing.gutterMd,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: MIN_TOUCH_TARGET,
  },
  reminderControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  timeButton: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.gutterSm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontVariant: ['tabular-nums'],
  },
  switchTouchTarget: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: radii.full,
    padding: 3,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: radii.full,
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
  timeSheet: {
    borderWidth: 1,
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
  },
  timeSheetBottom: {
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    borderBottomWidth: 0,
  },
  timeSheetDialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radii.lg,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.5,
  },
});
