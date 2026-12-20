import { render, screen } from '@testing-library/react-native';

import IndexScreen from '@/app/index';

describe('IndexScreen', () => {
  it('renders the JKeeping starter screen', async () => {
    await render(<IndexScreen />);

    expect(screen.getByText('JKeeping')).toBeTruthy();
    expect(screen.getByText('Zinciri kırmadan günlük takip')).toBeTruthy();
  });
});
