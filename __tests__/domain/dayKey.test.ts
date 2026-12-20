import {
  FakeClock,
  addDays,
  compareDayKeys,
  diffDays,
  formatLocalDateToDayKey,
  formatLongTurkishDate,
  formatShortTurkishDate,
  formatTurkishDateRange,
  formatTurkishMonthYear,
  isValidDayKey,
  parseDayKey,
} from '@/domain';
import { DomainValidationError } from '@/domain/types';

describe('dayKey helpers', () => {
  it('validates real calendar dates and rejects invalid ones', () => {
    expect(isValidDayKey('2026-12-20')).toBe(true);
    expect(isValidDayKey('2024-02-29')).toBe(true);
    expect(isValidDayKey('2028-02-29')).toBe(true);

    expect(isValidDayKey('2026-02-29')).toBe(false);
    expect(isValidDayKey('2026-02-30')).toBe(false);
    expect(isValidDayKey('2026-13-01')).toBe(false);
    expect(isValidDayKey('2026-00-10')).toBe(false);
    expect(isValidDayKey('2026-4-5')).toBe(false);
    expect(isValidDayKey('not-a-date')).toBe(false);
    expect(isValidDayKey('')).toBe(false);
  });

  it('parses valid day keys and throws DomainValidationError for invalid ones', () => {
    expect(parseDayKey('2026-01-19')).toEqual({
      year: 2026,
      month: 1,
      day: 19,
    });

    expect(() => parseDayKey('2026-02-30')).toThrow(DomainValidationError);
    try {
      parseDayKey('2026-02-30');
    } catch (error) {
      expect(error).toBeInstanceOf(DomainValidationError);
      expect((error as DomainValidationError).code).toBe('INVALID_DAY_KEY');
    }
  });

  it('formats local Date objects to YYYY-MM-DD and rejects invalid Date', () => {
    expect(formatLocalDateToDayKey(new Date(2026, 0, 9, 23, 59, 59))).toBe(
      '2026-01-09'
    );
    expect(formatLocalDateToDayKey(new Date(2026, 11, 20, 0, 0, 1))).toBe(
      '2026-12-20'
    );
    expect(() => formatLocalDateToDayKey(new Date(NaN))).toThrow(
      DomainValidationError
    );
  });

  it('performs DST-safe and leap-year-safe day arithmetic', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-28', 2)).toBe('2024-03-01');
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');

    // Spring-forward & fall-back DST transition windows (US & EU).
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
    expect(addDays('2026-10-31', 2)).toBe('2026-11-02');

    expect(diffDays('2026-03-07', '2026-03-09')).toBe(2);
    expect(diffDays('2026-03-28', '2026-03-30')).toBe(2);
    expect(diffDays('2026-10-24', '2026-10-26')).toBe(2);
    expect(diffDays('2026-10-31', '2026-11-02')).toBe(2);
    expect(diffDays('2024-02-28', '2024-03-01')).toBe(2);
    expect(diffDays('2026-03-01', '2026-02-28')).toBe(-1);
    expect(diffDays('2026-05-10', '2026-05-10')).toBe(0);
  });

  it('compares day keys reliably', () => {
    expect(compareDayKeys('2026-01-01', '2026-01-02')).toBe(-1);
    expect(compareDayKeys('2026-01-02', '2026-01-02')).toBe(0);
    expect(compareDayKeys('2026-02-01', '2026-01-31')).toBe(1);
    expect(() => compareDayKeys('2026-02-30', '2026-03-01')).toThrow(
      DomainValidationError
    );
  });

  it('formats Turkish dates and ranges', () => {
    expect(formatShortTurkishDate('2027-01-19')).toBe('19 Oca');
    expect(formatShortTurkishDate('2026-12-09')).toBe('9 Ara');
    expect(formatLongTurkishDate('2026-12-20')).toBe('20 Aralık');
    expect(formatTurkishDateRange('2026-11-19', '2026-12-09')).toBe(
      '19 Kas – 9 Ara'
    );
    expect(formatTurkishDateRange('2026-12-20', '2027-01-19')).toBe(
      '20 Ara 2026 – 19 Oca 2027'
    );
    expect(formatTurkishMonthYear(2026, 12)).toBe('Aralık 2026');
    expect(() => formatTurkishMonthYear(2026, 13)).toThrow(
      DomainValidationError
    );
  });
});

describe('FakeClock', () => {
  it('supports DayKey initialization, advanceDays, and setDayKey', () => {
    const clock = new FakeClock('2026-12-20');
    const initialMs = clock.nowUtcMs();

    expect(clock.todayKey()).toBe('2026-12-20');

    clock.advanceDays(1);
    expect(clock.todayKey()).toBe('2026-12-21');
    expect(clock.nowUtcMs()).toBe(initialMs + 86_400_000);

    clock.setDayKey('2027-01-05');
    expect(clock.todayKey()).toBe('2027-01-05');
    expect(clock.nowUtcMs()).toBe(initialMs + 16 * 86_400_000);
  });

  it('supports Date initialization', () => {
    const date = new Date(2026, 11, 20, 23, 30, 0);
    const clock = new FakeClock(date);

    expect(clock.todayKey()).toBe('2026-12-20');
    expect(clock.nowUtcMs()).toBe(date.getTime());

    clock.advanceDays(1);
    expect(clock.todayKey()).toBe('2026-12-21');
    expect(clock.nowUtcMs()).toBe(date.getTime() + 86_400_000);
  });
});
