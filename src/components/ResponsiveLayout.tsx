import type { ReactNode } from 'react';
import {
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';

import { useTheme, WIDE_BREAKPOINT_PX } from '@/theme';

import { Divider } from './Divider';

export function useIsWideLayout(): boolean {
  const { width } = useWindowDimensions();
  return width >= WIDE_BREAKPOINT_PX;
}

export interface MasterDetailLayoutProps {
  master: ReactNode;
  detail?: ReactNode;
  detailEmpty?: ReactNode;
  masterWidth?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function MasterDetailLayout({
  master,
  detail,
  detailEmpty,
  masterWidth = 360,
  style,
  testID,
}: MasterDetailLayoutProps) {
  const isWide = useIsWideLayout();
  const { colors } = useTheme();

  if (!isWide) {
    return (
      <View
        testID={testID}
        style={[
          styles.singleContainer,
          { backgroundColor: colors.surface },
          style,
        ]}
      >
        {master}
      </View>
    );
  }

  return (
    <View
      testID={testID}
      style={[
        styles.wideContainer,
        { backgroundColor: colors.surface },
        style,
      ]}
    >
      <View
        testID="master-pane"
        style={[styles.masterPane, { width: masterWidth }]}
      >
        {master}
      </View>
      <Divider orientation="vertical" testID="master-detail-divider" />
      <View testID="detail-pane" style={styles.detailPane}>
        {detail ?? detailEmpty ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  singleContainer: {
    flex: 1,
  },
  wideContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  masterPane: {
    minWidth: 320,
    maxWidth: '46%',
  },
  detailPane: {
    flex: 1,
    minWidth: 0,
  },
});
