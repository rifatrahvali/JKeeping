import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import {
  dockActivePillShadow,
  dockContainerShadow,
  MIN_TOUCH_TARGET,
  radii,
  spacing,
  typography,
  useTheme,
} from '@/theme';

import { ChainIcon, CheckCircleIcon, PlusIcon } from './Icons';

export type DockTab = 'active' | 'completed';

export interface FloatingDockProps {
  activeTab: DockTab;
  onSelectTab: (tab: DockTab) => void;
  onPressAdd: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const ADD_BUTTON_SIZE = 52;

export function FloatingDock({
  activeTab,
  onSelectTab,
  onPressAdd,
  style,
  testID,
}: FloatingDockProps) {
  const { colors } = useTheme();
  const isActiveSelected = activeTab === 'active';
  const isCompletedSelected = activeTab === 'completed';

  return (
    <View testID={testID} style={[styles.wrapper, style]}>
      <View
        accessibilityRole="tablist"
        accessibilityLabel="Ana gezinme"
        style={[
          styles.track,
          dockContainerShadow,
          { backgroundColor: colors.stone },
        ]}
      >
        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Aktif"
          accessibilityState={{ selected: isActiveSelected }}
          onPress={() => onSelectTab('active')}
          style={({ pressed }) => [
            styles.segment,
            isActiveSelected && [
              dockActivePillShadow,
              { backgroundColor: colors.elevated },
            ],
            pressed && styles.pressed,
          ]}
        >
          <ChainIcon
            size={16}
            color={isActiveSelected ? colors.onSurface : colors.muted}
          />
          <Text
            style={[
              typography.labelMd,
              { color: isActiveSelected ? colors.onSurface : colors.muted },
            ]}
          >
            Aktif
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityLabel="Biten"
          accessibilityState={{ selected: isCompletedSelected }}
          onPress={() => onSelectTab('completed')}
          style={({ pressed }) => [
            styles.segment,
            isCompletedSelected && [
              dockActivePillShadow,
              { backgroundColor: colors.elevated },
            ],
            pressed && styles.pressed,
          ]}
        >
          <CheckCircleIcon
            size={16}
            color={isCompletedSelected ? colors.onSurface : colors.muted}
          />
          <Text
            style={[
              typography.labelMd,
              { color: isCompletedSelected ? colors.onSurface : colors.muted },
            ]}
          >
            Biten
          </Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Yeni hedef ekle"
        onPress={onPressAdd}
        style={({ pressed }) => [
          styles.addButton,
          dockContainerShadow,
          { backgroundColor: colors.peach },
          pressed && styles.addPressed,
        ]}
      >
        <PlusIcon size={20} color={colors.onPeach} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterMd,
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.gutterXs,
    borderRadius: radii.full,
  },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.gutterLg,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
  },
  addButton: {
    width: ADD_BUTTON_SIZE,
    height: ADD_BUTTON_SIZE,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
  addPressed: {
    opacity: 0.85,
  },
});
