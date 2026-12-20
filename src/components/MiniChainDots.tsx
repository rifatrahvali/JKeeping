import { StyleSheet, View } from 'react-native';

import type { Last7DayEntry } from '@/domain/types';
import { useTheme } from '@/theme';

export interface MiniChainDotsProps {
  entries: readonly Last7DayEntry[];
  currentStreak: number;
  testID?: string;
}

/**
 * Aktif hedefler listesindeki 7 günlük mini zincir noktaları.
 * Tamamlanan gün: dolu terakota.
 * Kaçırılan geçmiş gün: dolu subtle.
 * Bugün tamamlanmadıysa: boş terakota (seri > 0) veya muted (seri === 0) halka.
 */
export function MiniChainDots({
  entries,
  currentStreak,
  testID,
}: MiniChainDotsProps) {
  const { colors } = useTheme();
  const completedCount = entries.filter((entry) => entry.completed).length;

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Son ${entries.length} gün: ${completedCount} gün tamamlandı`}
      style={styles.row}
    >
      {entries.map((entry) => {
        const isPendingToday = entry.isToday && !entry.completed;
        const ringColor = currentStreak > 0 ? colors.accent : colors.muted;

        return (
          <View
            key={entry.dayKey}
            testID={`mini-dot-${entry.dayKey}`}
            style={[
              styles.dot,
              entry.completed
                ? { backgroundColor: colors.accent }
                : isPendingToday
                  ? {
                      borderWidth: 1.25,
                      borderColor: ringColor,
                      backgroundColor: 'transparent',
                    }
                  : { backgroundColor: colors.subtle },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 9999,
  },
});
