/** Adds days (also negative) to a calendar date in the form YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  // Calculated in UTC, where every day has 24 hours.
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}
