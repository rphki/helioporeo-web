/** Adds days (also negative) to a calendar date in the form YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  // Calculated in UTC, where every day has 24 hours.
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

/**
 * Adds months (also negative) to a calendar date. `dayOfMonth` is the day to aim for, by default
 * that of `date`. Shorter months end earlier: one month after 31 January is 28 or 29 February.
 */
export function addMonths(date: string, months: number, dayOfMonth = Number(date.slice(8))): string {
  const day = new Date(`${date.slice(0, 7)}-01T00:00:00Z`);
  // Day 0 of the following month is the last one of this month.
  day.setUTCMonth(day.getUTCMonth() + months + 1, 0);
  day.setUTCDate(Math.min(dayOfMonth, day.getUTCDate()));
  return day.toISOString().slice(0, 10);
}
