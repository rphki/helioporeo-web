import { addDays } from "./addDays.ts";
import { utcForLocalTime } from "./utcForLocalTime.ts";

export interface DayWindow {
  /** First instant of the day, UTC milliseconds. */
  start: number;
  /** First instant of the next day, UTC milliseconds. */
  end: number;
}

/** The calendar day `date` in `timeZone`, from midnight to midnight: 23 or 25 hours when clocks change. */
export function dayWindow(date: string, timeZone: string): DayWindow {
  return {
    start: utcForLocalTime(date, 0, 0, timeZone),
    end: utcForLocalTime(addDays(date, 1), 0, 0, timeZone),
  };
}
