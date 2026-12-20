import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

const DOT_COUNT = 5;

/**
 * Karşılama ekranındaki 5 noktalı zincir motifi:
 * 4 dolu terakota halka çizgiyle bağlı + 1 boş terakota çerçeveli halka.
 */
export function ChainMotif() {
  const { colors } = useTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={styles.row}
    >
      {Array.from({ length: DOT_COUNT }).map((_, index) => {
        const isLast = index === DOT_COUNT - 1;
        const isConnectedToNext = index < DOT_COUNT - 2;

        return (
          <View key={index} style={styles.segment}>
            <View
              style={[
                styles.dot,
                isLast
                  ? {
                      borderWidth: 1.5,
                      borderColor: colors.accent,
                      backgroundColor: 'transparent',
                    }
                  : {
                      backgroundColor: colors.accent,
                    },
              ]}
            />
            {index < DOT_COUNT - 1 ? (
              <View
                style={[
                  styles.connector,
                  {
                    backgroundColor: isConnectedToNext
                      ? colors.accent
                      : colors.divider,
                  },
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 9999,
  },
  connector: {
    width: 12,
    height: 1.5,
  },
});
