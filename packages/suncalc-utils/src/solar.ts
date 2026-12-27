import SunCalc from "suncalc";

export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

/** Altitude of the sun in degrees. */
export function altitude(utcMs: number, lat: number, lon: number): number {
  return (SunCalc.getPosition(new Date(utcMs), lat, lon).altitude * 180) / Math.PI;
}

/** Approximate solar noon after midnight UTC, exact to about 16 minutes. */
export const noonOffset = (lon: number) => (12 - lon / 15) * HOUR_MS;
