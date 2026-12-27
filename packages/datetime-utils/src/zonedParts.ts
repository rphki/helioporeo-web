export interface ZonedParts {
  year: number;
  /** 1 to 12 */
  month: number;
  day: number;
  hour: number;
  minute: number;
}

// Creating a formatter is far slower than using it.
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let found = formatters.get(timeZone);
  if (!found) {
    found = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    });
    formatters.set(timeZone, found);
  }
  return found;
}

/** What calendar and clock show in `timeZone` (IANA name) at an instant. Throws on an unknown zone. */
export function zonedParts(utcMs: number, timeZone: string): ZonedParts {
  const parts: ZonedParts = { year: 0, month: 0, day: 0, hour: 0, minute: 0 };
  for (const { type, value } of formatter(timeZone).formatToParts(utcMs)) {
    if (type in parts) parts[type as keyof ZonedParts] = Number(value);
  }
  return parts;
}

/** Offset of `timeZone` from UTC at an instant in minutes, positive east of Greenwich. */
export function offsetMinutes(utcMs: number, timeZone: string): number {
  const p = zonedParts(utcMs, timeZone);
  const minute = Math.floor(utcMs / 60_000);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60_000 - minute;
}
