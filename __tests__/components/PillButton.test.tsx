import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { CheckIcon, PillButton } from '@/components';
import { DARK_COLORS, LIGHT_COLORS, ThemeProvider } from '@/theme';

describe('PillButton', () => {
  it('renders neutral and peach variants with expected light theme colors', async () => {
    const onComplete = jest.fn();

    await render(
      <ThemeProvider initialMode="light">
        <>
          <PillButton
            variant="neutral"
            label="Tamamla"
            icon={<CheckIcon size={14} color={LIGHT_COLORS.onSurface} />}
            onPress={onComplete}
          />
          <PillButton variant="peach" label="Yapıldı" />
          <PillButton variant="accent" label="Kaydet" />
          <PillButton variant="chip" label="Kalan (3)" />
          <PillButton
            variant="chipSelected"
            label="Tümü (5)"
            accessibilityState={{ selected: true }}
          />
        </>
      </ThemeProvider>
    );

    const neutralBtn = screen.getByRole('button', { name: 'Tamamla' });
    const peachBtn = screen.getByRole('button', { name: 'Yapıldı' });
    const accentBtn = screen.getByRole('button', { name: 'Kaydet' });
    const chipBtn = screen.getByRole('button', { name: 'Kalan (3)' });
    const chipSelectedBtn = screen.getByRole('button', { name: 'Tümü (5)' });

    expect(StyleSheet.flatten(neutralBtn.props.style).backgroundColor).toBe(
      LIGHT_COLORS.stone
    );
    expect(StyleSheet.flatten(peachBtn.props.style).backgroundColor).toBe(
      LIGHT_COLORS.peach
    );
    expect(StyleSheet.flatten(accentBtn.props.style).backgroundColor).toBe(
      LIGHT_COLORS.accent
    );
    expect(StyleSheet.flatten(chipBtn.props.style).backgroundColor).toBe(
      LIGHT_COLORS.stone
    );
    expect(StyleSheet.flatten(chipSelectedBtn.props.style).backgroundColor).toBe(
      LIGHT_COLORS.peach
    );
    expect(chipSelectedBtn.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
    });

    await fireEvent.press(neutralBtn);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('uses dark theme tokens and blocks presses when disabled', async () => {
    const onPress = jest.fn();

    await render(
      <ThemeProvider initialMode="dark">
        <PillButton
          variant="peach"
          label="Tamamlandı"
          disabled
          onPress={onPress}
        />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: 'Tamamlandı' });
    expect(StyleSheet.flatten(button.props.style).backgroundColor).toBe(
      DARK_COLORS.peach
    );
    expect(button.props.accessibilityState).toEqual({ disabled: true });

    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
