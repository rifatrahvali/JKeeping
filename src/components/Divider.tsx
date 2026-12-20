import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Divider({
  orientation = 'horizontal',
  style,
  testID,
}: DividerProps) {
  const { colors } = useTheme();

  return (
    <View
      testID={testID}
      accessible={false}
      importantForAccessibility="no"
      style={[
        orientation === 'vertical' ? styles.vertical : styles.horizontal,
        { backgroundColor: colors.divider },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  horizontal: {
    height: 1,
    width: '100%',
  },
  vertical: {
    width: 1,
    alignSelf: 'stretch',
  },
});
