/** Places and groups of places. */
import { offsetMinutes } from "@rphki/datetime-utils";
import { lang, t } from "./i18n/index.ts";
import zoneCities from "./zoneCities.json";

export interface Place {
  name: string;
  /** ISO 3166 code, for the flag */
  country: string;
  timeZone: string;
  lat: number;
  lon: number;
}

export const SORTS = ["offset", "longitude", "latitude"] as const;
export type Sort = (typeof SORTS)[number];

export interface Group {
  id: string;
  /** Empty until the user enters one. */
  name: string;
  sort: Sort;
  places: Place[];
}

/** Places from west to east, from north to south, or by the time that the clocks show at `utcMs`. */
export function sortPlaces(places: Place[], sort: Sort, utcMs: number): Place[] {
  const by = {
    offset: (a: Place, b: Place) =>
      offsetMinutes(utcMs, a.timeZone) - offsetMinutes(utcMs, b.timeZone) || b.lat - a.lat,
    longitude: (a: Place, b: Place) => a.lon - b.lon,
    latitude: (a: Place, b: Place) => b.lat - a.lat,
  }[sort];
  return [...places].sort((a, b) => by(a, b) || a.name.localeCompare(b.name));
}

export const samePlace = (a: Place, b: Place) => a.name === b.name && a.lat === b.lat && a.lon === b.lon;

const cities = zoneCities as unknown as Record<
  string,
  [name: string, country: string, lat: number, lon: number, translated?: Partial<Record<string, string>>]
>;

/** The name that this browser prefers for a time zone, e.g. "Asia/Calcutta" for "Asia/Kolkata". */
function preferredName(timeZone: string): string | undefined {
  try {
    return new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone;
  } catch {
    return undefined; // unknown to this browser
  }
}

/** The largest city in the time zone of the device, which needs no permission for the location. */
export function guessHome(timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone): Place {
  const zone = timeZone in cities ? timeZone : Object.keys(cities).find((z) => preferredName(z) === timeZone);
  const [name, country, lat, lon, translated] = cities[zone ?? "Europe/London"];
  return { name: translated?.[lang] ?? name, country, timeZone: zone ?? "Europe/London", lat, lon };
}

const place = (name: string, country: string, timeZone: string, lat: number, lon: number): Place => ({
  name, country, timeZone, lat, lon,
});

/** Shown until the user has groups of their own. */
export const exampleGroups: Group[] = [
  {
    id: "latitude",
    name: t("group.latitude"),
    sort: "latitude",
    places: [
      place("Ny-Ålesund", "SJ", "Arctic/Longyearbyen", 78.9236, 11.9227),
      place("Tromsø", "NO", "Europe/Oslo", 69.6492, 18.9553),
      place("Libreville", "GA", "Africa/Libreville", 0.3917, 9.4536),
      place("Puerto Williams", "CL", "America/Punta_Arenas", -54.9333, -67.6167),
    ],
  },
  {
    id: "dateLine",
    name: t("group.dateLine"),
    sort: "latitude",
    places: [
      place("Anadyr", "RU", "Asia/Anadyr", 64.75, 177.6667),
      place("Bethel", "US", "America/Anchorage", 60.78, -161.7667),
      place("Tabwakea", "KI", "Pacific/Kiritimati", 1.8721, -157.4278),
      place("Apia", "WS", "Pacific/Apia", -13.8333, -171.7667),
      place("Pago Pago", "AS", "Pacific/Pago_Pago", -14.2781, -170.7025),
    ],
  },
  {
    id: "offsets",
    name: t("group.offsets"),
    sort: "longitude",
    places: [
      place("Kabul", "AF", "Asia/Kabul", 34.5553, 69.2075),
      place("Kathmandu", "NP", "Asia/Kathmandu", 27.72, 85.32),
      place("Eucla", "AU", "Australia/Eucla", -31.68, 128.89),
      place("Adelaide", "AU", "Australia/Adelaide", -34.93, 138.6),
    ],
  },
];
