import { offsetMinutes } from "./zonedParts.ts";

const DAY_MS = 86_400_000;

/**
 * The instant (UTC milliseconds) at which clocks in `timeZone` show `hour`:`minute` on `date`
 * (YYYY-MM-DD).
 *
 * - A time that occurs twice, when clocks go back, gives the first of the two instants.
 * - A time that is skipped, when clocks go forward, is moved forward by the gap: 02:30 becomes
 *   03:30. Where the change happens at midnight, 00:00 gives the first instant of the day.
 */
export function utcForLocalTime(date: string, hour: number, minute: number, timeZone: string): number {
  const asUtc = Date.parse(`${date}T00:00:00Z`) + (hour * 60 + minute) * 60_000;
  // The offsets before and after any clock change that could affect this time.
  const before = offsetMinutes(asUtc - DAY_MS, timeZone);
  const after = offsetMinutes(asUtc + DAY_MS, timeZone);
  const candidates = [asUtc - before * 60_000, asUtc - after * 60_000].sort((a, b) => a - b);
  const exact = candidates.find((utc) => utc + offsetMinutes(utc, timeZone) * 60_000 === asUtc);
  return exact ?? asUtc - before * 60_000;
}
