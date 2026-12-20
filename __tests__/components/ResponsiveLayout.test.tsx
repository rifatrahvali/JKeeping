import { render, screen } from '@testing-library/react-native';
import { Text, useWindowDimensions } from 'react-native';

import { MasterDetailLayout } from '@/components';
import { ThemeProvider } from '@/theme';

function mockDimensions(width: number, height = 844) {
  const spy = jest.spyOn(
    require('react-native'),
    'useWindowDimensions'
  ) as jest.MockedFunction<typeof useWindowDimensions>;
  spy.mockReturnValue({ width, height, scale: 2, fontScale: 1 });
  return spy;
}

describe('MasterDetailLayout', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders only the master view on narrow screens (< 720px)', async () => {
    mockDimensions(390);

    await render(
      <ThemeProvider initialMode="light">
        <MasterDetailLayout
          master={<Text>Liste Paneli</Text>}
          detail={<Text>Detay Paneli</Text>}
          detailEmpty={<Text>Hedef seç</Text>}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Liste Paneli')).toBeTruthy();
    expect(screen.queryByText('Detay Paneli')).toBeNull();
    expect(screen.queryByTestId('master-detail-divider')).toBeNull();
  });

  it('renders master, divider, and detail on wide screens (>= 720px)', async () => {
    mockDimensions(720);

    await render(
      <ThemeProvider initialMode="light">
        <MasterDetailLayout
          master={<Text>Liste Paneli</Text>}
          detail={<Text>Detay Paneli</Text>}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Liste Paneli')).toBeTruthy();
    expect(screen.getByText('Detay Paneli')).toBeTruthy();
    expect(screen.getByTestId('master-detail-divider')).toBeTruthy();
  });

  it('renders detailEmpty when detail is omitted on wide screens', async () => {
    mockDimensions(1280);

    await render(
      <ThemeProvider initialMode="dark">
        <MasterDetailLayout
          master={<Text>Liste Paneli</Text>}
          detailEmpty={<Text>Bir hedef seçin</Text>}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Liste Paneli')).toBeTruthy();
    expect(screen.getByText('Bir hedef seçin')).toBeTruthy();
  });
});
