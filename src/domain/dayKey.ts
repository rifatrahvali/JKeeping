import { DomainValidationError, type DayKey } from './types';

const DAY_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

export const TURKISH_MONTHS_SHORT = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const;

export const TURKISH_MONTHS_LONG = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

export interface ParsedDayKey {
  year: number;
  month: number;
  day: number;
}

function makeUtcNoonDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(12, 0, 0, 0);
  return date;
}

function formatPartsToDayKey(year: number, month: number, day: number): DayKey {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isValidDayKey(value: string): boolean {
  const match = DAY_KEY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = makeUtcNoonDate(year, month, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function parseDayKey(dayKey: DayKey): ParsedDayKey {
  if (!isValidDayKey(dayKey)) {
    throw new DomainValidationError(
      'INVALID_DAY_KEY',
      `Geçersiz gün anahtarı: "${dayKey}". YYYY-MM-DD biçiminde gerçek bir tarih olmalıdır.`
    );
  }

  const match = DAY_KEY_PATTERN.exec(dayKey)!;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function formatLocalDateToDayKey(date: Date): DayKey {
  if (Number.isNaN(date.getTime())) {
    throw new DomainValidationError(
      'INVALID_DAY_KEY',
      'Geçersiz tarih nesnesinden gün anahtarı üretilemez.'
    );
  }

  return formatPartsToDayKey(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );
}

export function dayKeyToUtcNoonMs(dayKey: DayKey): number {
  const { year, month, day } = parseDayKey(dayKey);
  return makeUtcNoonDate(year, month, day).getTime();
}

export function addDays(dayKey: DayKey, deltaDays: number): DayKey {
  if (!Number.isInteger(deltaDays)) {
    throw new DomainValidationError(
      'INVALID_DAY_KEY',
      `Gün farkı tam sayı olmalıdır: ${deltaDays}.`
    );
  }

  const { year, month, day } = parseDayKey(dayKey);
  const date = makeUtcNoonDate(year, month, day);
  date.setUTCDate(date.getUTCDate() + deltaDays);

  return formatPartsToDayKey(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate()
  );
}

export function diffDays(fromDayKey: DayKey, toDayKey: DayKey): number {
  const fromMs = dayKeyToUtcNoonMs(fromDayKey);
  const toMs = dayKeyToUtcNoonMs(toDayKey);
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

export function compareDayKeys(a: DayKey, b: DayKey): number {
  parseDayKey(a);
  parseDayKey(b);
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

export function formatShortTurkishDate(dayKey: DayKey): string {
  const { month, day } = parseDayKey(dayKey);
  return `${day} ${TURKISH_MONTHS_SHORT[month - 1]}`;
}

export function formatLongTurkishDate(dayKey: DayKey): string {
  const { month, day } = parseDayKey(dayKey);
  return `${day} ${TURKISH_MONTHS_LONG[month - 1]}`;
}

export function formatTurkishDateRange(
  startDayKey: DayKey,
  endDayKey: DayKey
): string {
  const start = parseDayKey(startDayKey);
  const end = parseDayKey(endDayKey);

  if (start.year === end.year) {
    return `${start.day} ${TURKISH_MONTHS_SHORT[start.month - 1]} – ${end.day} ${TURKISH_MONTHS_SHORT[end.month - 1]}`;
  }

  return `${start.day} ${TURKISH_MONTHS_SHORT[start.month - 1]} ${start.year} – ${end.day} ${TURKISH_MONTHS_SHORT[end.month - 1]} ${end.year}`;
}

export function formatTurkishMonthYear(year: number, month: number): string {
  if (!Number.isInteger(year) || year < 1 || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new DomainValidationError(
      'INVALID_DAY_KEY',
      `Geçersiz yıl/ay değeri: ${year}-${month}.`
    );
  }

  return `${TURKISH_MONTHS_LONG[month - 1]} ${year}`;
}
