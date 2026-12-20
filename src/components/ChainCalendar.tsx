import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  formatLongTurkishDate,
  formatTurkishMonthYear,
  parseDayKey,
  TURKISH_MONTHS_LONG,
} from '@/domain/dayKey';
import type { DayKey } from '@/domain/types';
import { MIN_TOUCH_TARGET, radii, spacing, typography, useTheme } from '@/theme';

import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export interface ChainCalendarProps {
  year: number;
  month: number; // 1-12
  todayKey: DayKey;
  checkinDayKeys: readonly DayKey[];
  onChangeMonth: (nextYear: number, nextMonth: number) => void;
  onToggleDay: (dayKey: DayKey) => void;
  disabled?: boolean;
  testID?: string;
}

const WEEKDAY_LABELS = ['P', 'S', 'Ç', 'P', 'C', 'C', 'P'] as const;

interface CalendarDayCell {
  day: number;
  dayKey: DayKey;
}

function buildDayKey(year: number, month: number, day: number): DayKey {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function buildMonthWeeks(
  year: number,
  month: number
): (CalendarDayCell | null)[][] {
  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
  const leadingEmptyCount = (firstDayUtc.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0, 12, 0, 0)).getUTCDate();

  const cells: (CalendarDayCell | null)[] = [];
  for (let i = 0; i < leadingEmptyCount; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      day,
      dayKey: buildDayKey(year, month, day),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks: (CalendarDayCell | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

function shiftYearMonth(
  year: number,
  month: number,
  delta: -1 | 1
): { year: number; month: number } {
  const nextMonth = month + delta;
  if (nextMonth < 1) {
    return { year: year - 1, month: 12 };
  }
  if (nextMonth > 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: nextMonth };
}

export function ChainCalendar({
  year,
  month,
  todayKey,
  checkinDayKeys,
  onChangeMonth,
  onToggleDay,
  disabled = false,
  testID,
}: ChainCalendarProps) {
  const { colors } = useTheme();
  const todayParts = useMemo(() => parseDayKey(todayKey), [todayKey]);

  const checkinSet = useMemo(() => new Set(checkinDayKeys), [checkinDayKeys]);
  const weeks = useMemo(() => buildMonthWeeks(year, month), [year, month]);

  const isCurrentOrFutureMonth =
    year > todayParts.year ||
    (year === todayParts.year && month >= todayParts.month);

  const monthLabel =
    year === todayParts.year
      ? TURKISH_MONTHS_LONG[month - 1]
      : formatTurkishMonthYear(year, month);

  const handlePrevMonth = () => {
    const next = shiftYearMonth(year, month, -1);
    onChangeMonth(next.year, next.month);
  };

  const handleNextMonth = () => {
    if (isCurrentOrFutureMonth) {
      return;
    }
    const next = shiftYearMonth(year, month, 1);
    onChangeMonth(next.year, next.month);
  };

  return (
    <View testID={testID} style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[typography.sectionTitle, { color: colors.onSurface }]}>
          Zincir takvimi
        </Text>

        <View style={styles.monthNav}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Önceki ay"
            onPress={handlePrevMonth}
            style={({ pressed }) => [
              styles.monthButton,
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeftIcon size={16} color={colors.muted} />
          </Pressable>

          <Text
            accessibilityRole="text"
            style={[
              typography.labelMd,
              styles.monthLabel,
              { color: colors.onSurface },
            ]}
          >
            {monthLabel}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sonraki ay"
            accessibilityState={{ disabled: isCurrentOrFutureMonth }}
            disabled={isCurrentOrFutureMonth}
            onPress={handleNextMonth}
            style={({ pressed }) => [
              styles.monthButton,
              pressed && !isCurrentOrFutureMonth && styles.pressed,
            ]}
          >
            <ChevronRightIcon
              size={16}
              color={isCurrentOrFutureMonth ? colors.subtle : colors.muted}
            />
          </Pressable>
        </View>
      </View>

      <View
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={styles.weekdayRow}
      >
        {WEEKDAY_LABELS.map((label, index) => (
          <View key={index} style={styles.weekdayCell}>
            <Text style={[typography.labelSm, { color: colors.muted }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((cell, colIndex) => {
              if (!cell) {
                return <View key={`empty-${colIndex}`} style={styles.dayCell} />;
              }

              const { day, dayKey } = cell;
              const isFuture = dayKey > todayKey;
              const isToday = dayKey === todayKey;
              const isCompleted = checkinSet.has(dayKey);

              const prevCell = colIndex > 0 ? week[colIndex - 1] : null;
              const nextCell = colIndex < 6 ? week[colIndex + 1] : null;

              const connectLeft =
                isCompleted &&
                !isFuture &&
                prevCell !== null &&
                prevCell.dayKey <= todayKey &&
                checkinSet.has(prevCell.dayKey);

              const connectRight =
                isCompleted &&
                !isFuture &&
                nextCell !== null &&
                nextCell.dayKey <= todayKey &&
                checkinSet.has(nextCell.dayKey);

              const dateLabel =
                year === todayParts.year
                  ? formatLongTurkishDate(dayKey)
                  : `${formatLongTurkishDate(dayKey)} ${year}`;

              const accessibilityLabel = isFuture
                ? `${dateLabel}, gelecek gün`
                : `${dateLabel}${isToday ? ', bugün' : ''}, ${isCompleted ? 'tamamlandı' : 'tamamlanmadı'}`;

              const isCellDisabled = disabled || isFuture;

              return (
                <Pressable
                  key={dayKey}
                  testID={`calendar-day-${dayKey}`}
                  accessibilityRole="button"
                  accessibilityLabel={accessibilityLabel}
                  accessibilityState={{
                    selected: isCompleted,
                    disabled: isCellDisabled,
                  }}
                  disabled={isCellDisabled}
                  onPress={() => onToggleDay(dayKey)}
                  style={({ pressed }) => [
                    styles.dayCell,
                    pressed && !isCellDisabled && styles.pressed,
                  ]}
                >
                  {connectLeft ? (
                    <View
                      accessible={false}
                      testID={`connector-left-${dayKey}`}
                      style={[
                        styles.connectorHalf,
                        styles.connectorLeft,
                        { backgroundColor: colors.accent },
                      ]}
                    />
                  ) : null}

                  {connectRight ? (
                    <View
                      accessible={false}
                      testID={`connector-right-${dayKey}`}
                      style={[
                        styles.connectorHalf,
                        styles.connectorRight,
                        { backgroundColor: colors.accent },
                      ]}
                    />
                  ) : null}

                  {isFuture ? (
                    <Text
                      style={[
                        typography.labelMd,
                        styles.futureDayText,
                        { color: colors.muted },
                      ]}
                    >
                      {day}
                    </Text>
                  ) : isToday && isCompleted ? (
                    <View
                      style={[
                        styles.todayCompletedRing,
                        {
                          borderColor: colors.accent,
                          backgroundColor: colors.surface,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.todayCompletedDot,
                          { backgroundColor: colors.accent },
                        ]}
                      />
                    </View>
                  ) : isToday ? (
                    <View
                      style={[
                        styles.todayEmptyRing,
                        {
                          borderColor: colors.accent,
                          backgroundColor: colors.surface,
                        },
                      ]}
                    />
                  ) : isCompleted ? (
                    <View
                      style={[
                        styles.completedDot,
                        { backgroundColor: colors.accent },
                      ]}
                    />
                  ) : (
                    <View
                      style={[
                        styles.missedDot,
                        { backgroundColor: colors.subtle },
                      ]}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.gutterSm,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -spacing.gutterSm,
  },
  monthButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: {
    minWidth: 56,
    textAlign: 'center',
  },
  weekdayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.gutterXs,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
  },
  grid: {
    gap: 2,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayCell: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  connectorHalf: {
    position: 'absolute',
    top: '50%',
    marginTop: -0.75,
    height: 1.5,
  },
  connectorLeft: {
    left: 0,
    right: '50%',
  },
  connectorRight: {
    left: '50%',
    right: 0,
  },
  completedDot: {
    width: 12,
    height: 12,
    borderRadius: radii.full,
  },
  todayEmptyRing: {
    width: 16,
    height: 16,
    borderRadius: radii.full,
    borderWidth: 1.5,
  },
  todayCompletedRing: {
    width: 18,
    height: 18,
    borderRadius: radii.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayCompletedDot: {
    width: 10,
    height: 10,
    borderRadius: radii.full,
  },
  missedDot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
  },
  futureDayText: {
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.65,
  },
});
