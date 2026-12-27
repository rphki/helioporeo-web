import SunCalc from "suncalc";
import { altitude, noonOffset } from "./solar.ts";

export interface DayLengths {
  /** Minutes from sunrise to sunset. */
  sun: number;
  /** Minutes of usable daylight, from dawn to dusk (civil twilight). */
  daylight: number;
  /** UTC milliseconds, or null on days without sunrise. */
  sunrise: number | null;
  /** UTC milliseconds, or null on days without sunset. */
  sunset: number | null;
}

const DAY_MINUTES = 24 * 60;

/** Length of the day `date` (YYYY-MM-DD) at a place. */
export function dayLengths(lat: number, lon: number, date: string): DayLengths {
  const noon = Date.parse(`${date}T00:00:00Z`) + noonOffset(lon);
  const times = SunCalc.getTimes(new Date(noon), lat, lon);

  /** Without start and end, the sun is above or below the threshold all day. */
  const minutes = (from: Date, to: Date, threshold: number) => {
    const ms = to.getTime() - from.getTime();
    if (ms >= 0) return Math.round(ms / 60_000);
    return altitude(noon, lat, lon) > threshold ? DAY_MINUTES : 0;
  };
  const instant = (date: Date) => (Number.isNaN(date.getTime()) ? null : date.getTime());

  return {
    sun: minutes(times.sunrise, times.sunset, -0.833),
    daylight: minutes(times.dawn, times.dusk, -6),
    sunrise: instant(times.sunrise),
    sunset: instant(times.sunset),
  };
}
