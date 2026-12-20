import { addDays, diffDays, isValidDayKey, parseDayKey } from './dayKey';
import {
  DomainValidationError,
  type DayKey,
  type Last7DayEntry,
} from './types';

function collectValidDayKeys(checkinDayKeys: readonly DayKey[]): Set<DayKey> {
  const valid = new Set<DayKey>();
  for (const key of checkinDayKeys) {
    if (isValidDayKey(key)) {
      valid.add(key);
    }
  }
  return valid;
}

export function computeCurrentStreak(
  checkinDayKeys: readonly DayKey[],
  todayKey: DayKey
): number {
  parseDayKey(todayKey);

  const completed = new Set<DayKey>();
  for (const key of checkinDayKeys) {
    if (isValidDayKey(key) && key <= todayKey) {
      completed.add(key);
    }
  }

  let cursor: DayKey;
  if (completed.has(todayKey)) {
    cursor = todayKey;
  } else {
    const yesterdayKey = addDays(todayKey, -1);
    if (!completed.has(yesterdayKey)) {
      return 0;
    }
    cursor = yesterdayKey;
  }

  let streak = 0;
  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function computeLongestStreak(
  checkinDayKeys: readonly DayKey[]
): number {
  const uniqueSorted = Array.from(collectValidDayKeys(checkinDayKeys)).sort();
  if (uniqueSorted.length === 0) {
    return 0;
  }

  let longest = 1;
  let currentRun = 1;

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    if (diffDays(uniqueSorted[i - 1], uniqueSorted[i]) === 1) {
      currentRun += 1;
      if (currentRun > longest) {
        longest = currentRun;
      }
    } else {
      currentRun = 1;
    }
  }

  return longest;
}

export function computeLast7Days(
  checkinDayKeys: readonly DayKey[],
  todayKey: DayKey
): Last7DayEntry[] {
  parseDayKey(todayKey);
  const completed = collectValidDayKeys(checkinDayKeys);

  const entries: Last7DayEntry[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dayKey = addDays(todayKey, offset);
    entries.push({
      dayKey,
      completed: completed.has(dayKey),
      isToday: offset === 0,
    });
  }

  return entries;
}

export function computeEndDayKey(
  startDayKey: DayKey,
  targetDays: number
): DayKey {
  parseDayKey(startDayKey);

  if (!Number.isInteger(targetDays) || targetDays <= 0) {
    throw new DomainValidationError(
      'INVALID_TARGET_DAYS',
      `Hedef süresi pozitif bir tam sayı olmalıdır: ${targetDays}.`
    );
  }

  return addDays(startDayKey, targetDays);
}
