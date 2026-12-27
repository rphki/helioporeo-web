import { addDays } from "./addDays.ts";
import type { Interval } from "./hours.ts";
import { utcForLocalTime } from "./utcForLocalTime.ts";

/** The calendar day `date` in `timeZone`, from midnight to midnight: 23 or 25 hours when clocks change. */
export function dayWindow(date: string, timeZone: string): Interval {
  return {
    start: utcForLocalTime(date, 0, 0, timeZone),
    end: utcForLocalTime(addDays(date, 1), 0, 0, timeZone),
  };
}
