import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { ThemeToggleButton } from '@/components';
import type { ThemeStorage } from '@/domain/types';
import { MIN_TOUCH_TARGET, ThemeProvider } from '@/theme';

describe('ThemeToggleButton', () => {
  it('toggles between light and dark themes with accessible Turkish labels', async () => {
    const storage: ThemeStorage = {
      getThemeMode: jest.fn(async () => 'light' as const),
      setThemeMode: jest.fn(async () => undefined),
    };

    await render(
      <ThemeProvider storage={storage} initialMode="light">
        <ThemeToggleButton testID="theme-toggle" />
      </ThemeProvider>
    );

    const toDarkButton = await screen.findByRole('button', {
      name: 'Koyu temaya geç',
    });
    const flattened = StyleSheet.flatten(toDarkButton.props.style);
    expect(flattened.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    expect(flattened.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

    await fireEvent.press(toDarkButton);

    expect(storage.setThemeMode).toHaveBeenCalledWith('dark');
    expect(
      screen.getByRole('button', { name: 'Açık temaya geç' })
    ).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Açık temaya geç' }));

    expect(storage.setThemeMode).toHaveBeenLastCalledWith('light');
    expect(
      screen.getByRole('button', { name: 'Koyu temaya geç' })
    ).toBeTruthy();
  });
});
