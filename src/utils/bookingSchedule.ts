export type AvailabilityMode = 'specific_dates' | 'weekly';

export interface DateAvailabilityOverride {
  mode: 'custom' | 'closed';
  startHour: number;
  endHour: number;
  allowedTimes: string[];
}

export interface AvailabilitySchedule {
  availabilityMode: AvailabilityMode;
  enabledWeekdays: number[];
  startHour: number;
  endHour: number;
  blockedDates: string[];
  extraDates: string[];
  dateOverrides: Record<string, DateAvailabilityOverride>;
  holidayNotice: string;
  bookingGapMinutes: number;
  minNoticeHours: number;
}

export interface BookedSlotRecord {
  id: string;
  bookingId: string;
  date: string;
  startTime: string;
  durationMinutes: number;
  status: 'confirmed' | 'cancelled';
}

export const ALL_POSSIBLE_START_HOURS: readonly number[] = [
  8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
];

export const DEFAULT_AVAILABILITY: AvailabilitySchedule = {
  availabilityMode: 'specific_dates',
  enabledWeekdays: [1, 2, 3, 4, 5, 6],
  startHour: 9,
  endHour: 18,
  blockedDates: [],
  extraDates: [],
  dateOverrides: {},
  holidayNotice:
    'Pick a date and time below — I clean during the 6-week school holidays on set days & hours!',
  bookingGapMinutes: 30,
  minNoticeHours: 3,
};

export const WEEKDAY_LABELS: readonly { day: number; short: string; full: string }[] = [
  { day: 1, short: 'Mon', full: 'Monday' },
  { day: 2, short: 'Tue', full: 'Tuesday' },
  { day: 3, short: 'Wed', full: 'Wednesday' },
  { day: 4, short: 'Thu', full: 'Thursday' },
  { day: 5, short: 'Fri', full: 'Friday' },
  { day: 6, short: 'Sat', full: 'Saturday' },
  { day: 0, short: 'Sun', full: 'Sunday' },
];

export function normalizeAvailabilitySchedule(
  data: Record<string, unknown> | undefined | null,
): AvailabilitySchedule {
  if (!data) return DEFAULT_AVAILABILITY;
  const rawOverrides =
    data.dateOverrides && typeof data.dateOverrides === 'object' && !Array.isArray(data.dateOverrides)
      ? (data.dateOverrides as Record<string, unknown>)
      : {};

  const parsedOverrides: Record<string, DateAvailabilityOverride> = {};
  for (const [dateKey, val] of Object.entries(rawOverrides)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !val || typeof val !== 'object') {
      continue;
    }
    const obj = val as Record<string, unknown>;
    const mode = obj.mode === 'closed' ? 'closed' : 'custom';
    const startHour =
      typeof obj.startHour === 'number' && obj.startHour >= 7 && obj.startHour <= 18
        ? Math.floor(obj.startHour)
        : 9;
    const endHour =
      typeof obj.endHour === 'number' && obj.endHour >= 10 && obj.endHour <= 21
        ? Math.floor(obj.endHour)
        : 18;
    const allowedTimes = Array.isArray(obj.allowedTimes)
      ? obj.allowedTimes
          .filter((t): t is string => typeof t === 'string' && /^\d{2}:\d{2}$/.test(t))
          .slice(0, 14)
      : [];
    parsedOverrides[dateKey] = {
      mode,
      startHour,
      endHour: Math.max(endHour, startHour + 1),
      allowedTimes,
    };
  }

  // If dateOverrides are present or availabilityMode is explicitly 'specific_dates', use 'specific_dates'
  const availabilityMode: AvailabilityMode =
    data.availabilityMode === 'weekly'
      ? 'weekly'
      : data.availabilityMode === 'specific_dates'
      ? 'specific_dates'
      : Object.keys(parsedOverrides).length > 0
      ? 'specific_dates'
      : 'specific_dates';

  const bookingGapMinutes =
    typeof data.bookingGapMinutes === 'number' && data.bookingGapMinutes >= 0 && data.bookingGapMinutes <= 120
      ? Math.floor(data.bookingGapMinutes)
      : DEFAULT_AVAILABILITY.bookingGapMinutes;

  const minNoticeHours =
    typeof data.minNoticeHours === 'number' && data.minNoticeHours >= 0 && data.minNoticeHours <= 72
      ? Math.floor(data.minNoticeHours)
      : DEFAULT_AVAILABILITY.minNoticeHours;

  return {
    availabilityMode,
    enabledWeekdays: Array.isArray(data.enabledWeekdays)
      ? data.enabledWeekdays.filter((n): n is number => typeof n === 'number')
      : DEFAULT_AVAILABILITY.enabledWeekdays,
    startHour:
      typeof data.startHour === 'number' ? data.startHour : DEFAULT_AVAILABILITY.startHour,
    endHour:
      typeof data.endHour === 'number' ? data.endHour : DEFAULT_AVAILABILITY.endHour,
    blockedDates: Array.isArray(data.blockedDates)
      ? data.blockedDates.filter((d): d is string => typeof d === 'string')
      : [],
    extraDates: Array.isArray(data.extraDates)
      ? data.extraDates.filter((d): d is string => typeof d === 'string')
      : [],
    dateOverrides: parsedOverrides,
    holidayNotice:
      typeof data.holidayNotice === 'string'
        ? data.holidayNotice
        : DEFAULT_AVAILABILITY.holidayNotice,
    bookingGapMinutes,
    minNoticeHours,
  };
}

export function formatIsoDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLondonNowParts(): {
  isoDate: string;
  hour: number;
  minute: number;
} {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const y = get('year');
  const m = get('month');
  const d = get('day');
  const rawHour = Number(get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get('minute'));
  return {
    isoDate: `${y}-${m}-${d}`,
    hour,
    minute,
  };
}

/**
 * Converts a UK (`Europe/London`) YYYY-MM-DD + HH:MM string into a UTC epoch timestamp (ms),
 * accurately accounting for GMT / BST daylight saving transitions.
 */
export function parseLondonDateTimeMs(isoDate: string, hhmm: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return 0;

  const guessUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(new Date(guessUtc));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const lHour = get('hour') === 24 ? 0 : get('hour');
  const londonAsUtc = Date.UTC(get('year'), get('month') - 1, get('day'), lHour, get('minute'), 0);
  const offsetMs = londonAsUtc - guessUtc;
  return guessUtc - offsetMs;
}

export function getUpcomingDates(countDays = 42): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < countDays; i++) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    dates.push(formatIsoDateLocal(dt));
  }
  return dates;
}

export function formatFriendlyDate(isoDate: string): string {
  if (!isoDate || isoDate.length !== 10) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatShortChipDate(isoDate: string): {
  weekday: string;
  dayNum: string;
  month: string;
} {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(dt),
    dayNum: String(d),
    month: new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(dt),
  };
}

export function getWeekdayFromIso(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

export function isDateOpenInSchedule(
  isoDate: string,
  schedule: AvailabilitySchedule,
): boolean {
  const mode =
    schedule.availabilityMode ||
    (Object.keys(schedule.dateOverrides || {}).length > 0 ? 'specific_dates' : 'weekly');

  if (mode === 'specific_dates') {
    // TidyCal style: ONLY dates explicitly added in dateOverrides with mode === 'custom' are open!
    // Any date you didn't pick is strictly NOT available!
    const override = schedule.dateOverrides?.[isoDate];
    if (!override || override.mode === 'closed') {
      return false;
    }
    return override.allowedTimes.length > 0 || override.endHour > override.startHour;
  }

  // Weekly recurring schedule mode:
  const override = schedule.dateOverrides?.[isoDate];
  if (override) {
    return override.mode === 'custom';
  }
  if (schedule.blockedDates.includes(isoDate)) return false;
  if (schedule.extraDates.includes(isoDate)) return true;
  const weekday = getWeekdayFromIso(isoDate);
  return schedule.enabledWeekdays.includes(weekday);
}

export function timeStringToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTimeString(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getCandidateTimeSlotsForDate(
  isoDate: string,
  durationMinutes: number,
  schedule: AvailabilitySchedule,
  bookedSlots: BookedSlotRecord[],
  ignoreBookingId?: string,
): { time: string; endTime: string; available: boolean }[] {
  if (!isDateOpenInSchedule(isoDate, schedule)) return [];

  const override = schedule.dateOverrides?.[isoDate];
  const activeDaySlots = bookedSlots.filter(
    (s) =>
      s.date === isoDate &&
      s.status === 'confirmed' &&
      (!ignoreBookingId || s.bookingId !== ignoreBookingId),
  );

  // If today in UK time, require at least 1 hour notice from current UK clock
  const londonNow = getLondonNowParts();
  const minAllowedStartMin =
    isoDate === londonNow.isoDate ? (londonNow.hour + 1) * 60 + londonNow.minute : 0;

  let candidateStartMinutes: number[] = [];

  if (override && override.mode === 'custom') {
    if (override.allowedTimes.length > 0) {
      const uniqueMins = new Set(
        override.allowedTimes.map((t) => timeStringToMinutes(t)),
      );
      candidateStartMinutes = Array.from(uniqueMins).sort((a, b) => a - b);
    } else {
      const startMin = override.startHour * 60;
      const endMin = override.endHour * 60;
      for (let cand = startMin; cand + durationMinutes <= endMin; cand += 60) {
        candidateStartMinutes.push(cand);
      }
    }
  } else {
    const startMin = schedule.startHour * 60;
    const endMin = schedule.endHour * 60;
    for (let cand = startMin; cand + durationMinutes <= endMin; cand += 60) {
      candidateStartMinutes.push(cand);
    }
  }

  const minNoticeMs = (schedule.minNoticeHours ?? 3) * 3600 * 1000;
  const bookingGap = schedule.bookingGapMinutes ?? 30;

  const result: { time: string; endTime: string; available: boolean }[] = [];
  for (const cand of candidateStartMinutes) {
    const slotUtcMs = parseLondonDateTimeMs(isoDate, minutesToTimeString(cand));
    const isTooSoon = slotUtcMs > 0 && slotUtcMs < Date.now() + minNoticeMs;
    const candEnd = cand + durationMinutes;
    const overlaps = activeDaySlots.some((slot) => {
      const sStart = timeStringToMinutes(slot.startTime);
      const sEnd = sStart + slot.durationMinutes;
      // Existing slot plus booking gap
      return cand < (sEnd + bookingGap) && candEnd > sStart;
    });
    result.push({
      time: minutesToTimeString(cand),
      endTime: minutesToTimeString(candEnd),
      available: !isTooSoon && !overlaps,
    });
  }
  return result;
}
