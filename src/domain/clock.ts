import {
  addDays,
  dayKeyToUtcNoonMs,
  diffDays,
  formatLocalDateToDayKey,
  parseDayKey,
} from './dayKey';
import { DomainValidationError, type Clock, type DayKey } from './types';

const MS_PER_DAY = 86_400_000;

export class SystemClock implements Clock {
  nowUtcMs(): number {
    return Date.now();
  }

  todayKey(): DayKey {
    return formatLocalDateToDayKey(new Date());
  }
}

export class FakeClock implements Clock {
  private currentDayKey: DayKey;
  private currentUtcMs: number;

  constructor(initial: DayKey | Date) {
    if (typeof initial === 'string') {
      parseDayKey(initial);
      this.currentDayKey = initial;
      this.currentUtcMs = dayKeyToUtcNoonMs(initial);
      return;
    }

    if (Number.isNaN(initial.getTime())) {
      throw new DomainValidationError(
        'INVALID_DAY_KEY',
        'FakeClock geçerli bir tarih veya gün anahtarı ile başlatılmalıdır.'
      );
    }

    this.currentDayKey = formatLocalDateToDayKey(initial);
    this.currentUtcMs = initial.getTime();
  }

  nowUtcMs(): number {
    return this.currentUtcMs;
  }

  todayKey(): DayKey {
    return this.currentDayKey;
  }

  advanceDays(days: number): void {
    if (!Number.isInteger(days)) {
      throw new DomainValidationError(
        'INVALID_DAY_KEY',
        `Gün ilerletme değeri tam sayı olmalıdır: ${days}.`
      );
    }

    this.currentDayKey = addDays(this.currentDayKey, days);
    this.currentUtcMs += days * MS_PER_DAY;
  }

  setDayKey(dayKey: DayKey): void {
    parseDayKey(dayKey);
    const deltaDays = diffDays(this.currentDayKey, dayKey);
    this.currentDayKey = dayKey;
    this.currentUtcMs += deltaDays * MS_PER_DAY;
  }
}
