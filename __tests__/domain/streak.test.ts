import {
  computeCurrentStreak,
  computeEndDayKey,
  computeLast7Days,
  computeLongestStreak,
} from '@/domain';
import { DomainValidationError } from '@/domain/types';

describe('streak calculations', () => {
  describe('computeCurrentStreak', () => {
    it('returns 0 when no checkins exist', () => {
      expect(computeCurrentStreak([], '2026-12-20')).toBe(0);
    });

    it('counts backwards from today when today is completed', () => {
      expect(
        computeCurrentStreak(
          ['2026-12-18', '2026-12-19', '2026-12-20'],
          '2026-12-20'
        )
      ).toBe(3);
    });

    it('preserves streak when today is empty but yesterday is completed', () => {
      expect(
        computeCurrentStreak(
          ['2026-12-17', '2026-12-18', '2026-12-19'],
          '2026-12-20'
        )
      ).toBe(3);
    });

    it('returns 0 when both today and yesterday are empty', () => {
      expect(
        computeCurrentStreak(['2026-12-17', '2026-12-18'], '2026-12-20')
      ).toBe(0);
    });

    it('ignores duplicate entries, unsorted order, and future days', () => {
      expect(
        computeCurrentStreak(
          [
            '2026-12-22',
            '2026-12-21',
            '2026-12-20',
            '2026-12-18',
            '2026-12-19',
            '2026-12-19',
            '2026-12-16',
          ],
          '2026-12-20'
        )
      ).toBe(3);
    });
  });

  describe('computeLongestStreak', () => {
    it('returns 0 for empty list and handles single day', () => {
      expect(computeLongestStreak([])).toBe(0);
      expect(computeLongestStreak(['2026-12-20'])).toBe(1);
    });

    it('handles duplicates, unsorted input, and multiple runs', () => {
      expect(
        computeLongestStreak([
          '2026-12-10',
          '2026-12-03',
          '2026-12-02',
          '2026-12-01',
          '2026-12-02',
          '2026-12-09',
          '2026-12-11',
          '2026-12-12',
          '2026-12-12',
        ])
      ).toBe(4);
    });

    it('counts continuously across leap day and DST transitions', () => {
      expect(
        computeLongestStreak(['2024-02-28', '2024-02-29', '2024-03-01'])
      ).toBe(3);
      expect(
        computeLongestStreak(['2026-03-28', '2026-03-29', '2026-03-30'])
      ).toBe(3);
    });
  });

  describe('computeLast7Days', () => {
    it('returns 7 entries ordered oldest to newest with today marked', () => {
      const result = computeLast7Days(
        ['2026-12-18', '2026-12-19', '2026-12-20', '2026-12-01'],
        '2026-12-20'
      );

      expect(result).toHaveLength(7);
      expect(result).toEqual([
        { dayKey: '2026-12-14', completed: false, isToday: false },
        { dayKey: '2026-12-15', completed: false, isToday: false },
        { dayKey: '2026-12-16', completed: false, isToday: false },
        { dayKey: '2026-12-17', completed: false, isToday: false },
        { dayKey: '2026-12-18', completed: true, isToday: false },
        { dayKey: '2026-12-19', completed: true, isToday: false },
        { dayKey: '2026-12-20', completed: true, isToday: true },
      ]);
    });
  });

  describe('computeEndDayKey', () => {
    it('computes 7/21/30/90-day end dates deterministically', () => {
      expect(computeEndDayKey('2026-12-20', 7)).toBe('2026-12-27');
      expect(computeEndDayKey('2026-12-20', 21)).toBe('2027-01-10');
      expect(computeEndDayKey('2026-12-20', 30)).toBe('2027-01-19');
      expect(computeEndDayKey('2026-12-20', 90)).toBe('2027-03-20');

      // Leap year and DST edge cases
      expect(computeEndDayKey('2024-02-01', 30)).toBe('2024-03-02');
      expect(computeEndDayKey('2026-03-01', 30)).toBe('2026-03-31');
      expect(computeEndDayKey('2026-10-20', 21)).toBe('2026-11-10');
    });

    it('rejects non-positive or non-integer target days', () => {
      expect(() => computeEndDayKey('2026-12-20', 0)).toThrow(
        DomainValidationError
      );
      expect(() => computeEndDayKey('2026-12-20', -7)).toThrow(
        DomainValidationError
      );
      expect(() => computeEndDayKey('2026-12-20', 7.5)).toThrow(
        DomainValidationError
      );
    });
  });
});
