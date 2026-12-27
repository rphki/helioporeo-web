import { addDays } from "./addDays.ts";
import { utcForLocalTime } from "./utcForLocalTime.ts";
import { zonedParts } from "./zonedParts.ts";

/** A period between two instants in UTC milliseconds. */
export interface Interval {
  start: number;
  end: number;
}

const DAY_MS = 86_400_000;

/** Calendar date (YYYY-MM-DD) in `timeZone` at an instant. */
export function localDate(utcMs: number, timeZone: string): string {
  const { year, month, day } = zonedParts(utcMs, timeZone);
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

/**
 * The parts of `window` in which clocks in `timeZone` show a time from `fromHour` until before
 * `toHour`, for example office hours. The window may touch several local days.
 */
export function dailyHours(window: Interval, timeZone: string, fromHour: number, toHour: number): Interval[] {
  const last = localDate(window.end, timeZone);
  const found: Interval[] = [];
  for (let date = localDate(window.start - DAY_MS, timeZone); date <= last; date = addDays(date, 1)) {
    const start = Math.max(window.start, utcForLocalTime(date, fromHour, 0, timeZone));
    const end = Math.min(window.end, utcForLocalTime(date, toHour, 0, timeZone));
    if (start < end) found.push({ start, end });
  }
  return found;
}

/** The periods that all lists have in common. Each list must be in chronological order. */
export function commonIntervals(lists: Interval[][]): Interval[] {
  if (!lists.length) return [];
  return lists.reduce((common, list) =>
    common.flatMap((a) =>
      list
        .map((b) => ({ start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) }))
        .filter(({ start, end }) => start < end),
    ),
  );
}
