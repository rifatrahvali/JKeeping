import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { FloatingDock } from '@/components';
import { LIGHT_COLORS, MIN_TOUCH_TARGET, ThemeProvider } from '@/theme';

describe('FloatingDock', () => {
  it('renders active and completed tabs with accessible state and invokes callbacks', async () => {
    const onSelectTab = jest.fn();
    const onPressAdd = jest.fn();

    await render(
      <ThemeProvider initialMode="light">
        <FloatingDock
          activeTab="active"
          onSelectTab={onSelectTab}
          onPressAdd={onPressAdd}
        />
      </ThemeProvider>
    );

    const activeTab = screen.getByRole('tab', { name: 'Aktif' });
    const completedTab = screen.getByRole('tab', { name: 'Biten' });
    const addButton = screen.getByRole('button', { name: 'Yeni hedef ekle' });

    expect(activeTab.props.accessibilityState).toEqual({ selected: true });
    expect(completedTab.props.accessibilityState).toEqual({ selected: false });

    const activeStyle = StyleSheet.flatten(activeTab.props.style);
    expect(activeStyle.backgroundColor).toBe(LIGHT_COLORS.elevated);
    expect(activeStyle.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

    const completedStyle = StyleSheet.flatten(completedTab.props.style);
    expect(completedStyle.minHeight).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

    const addStyle = StyleSheet.flatten(addButton.props.style);
    expect(addStyle.backgroundColor).toBe(LIGHT_COLORS.peach);
    expect(addStyle.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    expect(addStyle.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

    await fireEvent.press(completedTab);
    expect(onSelectTab).toHaveBeenCalledWith('completed');

    await fireEvent.press(activeTab);
    expect(onSelectTab).toHaveBeenCalledWith('active');

    await fireEvent.press(addButton);
    expect(onPressAdd).toHaveBeenCalledTimes(1);
  });

  it('highlights the completed tab when activeTab is completed', async () => {
    await render(
      <ThemeProvider initialMode="dark">
        <FloatingDock
          activeTab="completed"
          onSelectTab={jest.fn()}
          onPressAdd={jest.fn()}
        />
      </ThemeProvider>
    );

    expect(screen.getByRole('tab', { name: 'Aktif' }).props.accessibilityState).toEqual({
      selected: false,
    });
    expect(screen.getByRole('tab', { name: 'Biten' }).props.accessibilityState).toEqual({
      selected: true,
    });
  });
});
