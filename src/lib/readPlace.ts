import type { Place } from "./places.ts";

function knownTimeZone(timeZone: unknown): boolean {
  try {
    return typeof timeZone === "string" && !!new Intl.DateTimeFormat("en", { timeZone });
  } catch {
    return false;
  }
}

/** Storage, files and links can hold anything. Throws unless the place is complete. */
export function readPlace(value: unknown): Place {
  const { name, country, timeZone, lat, lon } = (value as Record<string, unknown> | null | undefined) ?? {};
  const within = (n: unknown, limit: number) => typeof n === "number" && Math.abs(n) <= limit;
  if (typeof name !== "string" || !name || typeof country !== "string" || !/^[A-Z]{2}$/.test(country)) throw new Error("place");
  if (!knownTimeZone(timeZone) || !within(lat, 90) || !within(lon, 180)) throw new Error("place");
  return { name, country, timeZone, lat, lon } as Place;
}
