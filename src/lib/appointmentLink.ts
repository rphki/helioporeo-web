/**
 * An appointment as the part of a link after "#", which browsers do not send to the server. It brings
 * its places along, so they do not have to exist on the device of the person who opens the link.
 *
 * Lines with fields between tabs, as Base64 with "-" and "_": email programs leave such links intact.
 * First line: version, title, start in minutes since 1970, length in minutes, number of places. Then one
 * line per place. The number and the line break at the end tell whether a link was cut off.
 */
import type { Place } from "./places.ts";
import { readPlace } from "./readPlace.ts";

export interface Appointment {
  title: string;
  /** UTC milliseconds */
  start: number;
  /** UTC milliseconds */
  end: number;
  places: Place[];
}

const VERSION = "1";
const MINUTE_MS = 60_000;
/** Limits for what is read, far above what the app writes. */
const MAX_LENGTH = 20_000;
const MAX_MINUTES = 24 * 60;
/** The year 2100 */
const MAX_START = 68_374_080;

/** Tabs and line breaks separate the fields. */
const field = (value: string | number) => String(value).replace(/\s+/g, " ");

export function encodeAppointment({ title, start, end, places }: Appointment): string {
  const lines = [
    [VERSION, title, start / MINUTE_MS, (end - start) / MINUTE_MS, places.length],
    ...places.map((p) => [p.name, p.country, p.timeZone, p.lat, p.lon]),
  ];
  const bytes = new TextEncoder().encode(lines.map((line) => `${line.map(field).join("\t")}\n`).join(""));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/** The appointment, or null if the link was cut off or is something else. */
export function decodeAppointment(code: string): Appointment | null {
  try {
    if (code.length > MAX_LENGTH) return null;
    const binary = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    if (!text.endsWith("\n")) return null;
    const [[version, title, from, length, count], ...rest] = text.slice(0, -1).split("\n").map((line) => line.split("\t"));
    const start = Number(from);
    const minutes = Number(length);
    if (version !== VERSION || !title || !rest.length || rest.length !== Number(count)) return null;
    if (!Number.isInteger(start) || start <= 0 || start > MAX_START) return null;
    if (!Number.isInteger(minutes) || minutes <= 0 || minutes > MAX_MINUTES) return null;
    const places = rest.map(([name, country, timeZone, lat, lon]) => {
      // Number("") would be 0.
      if (!lat || !lon) throw new Error("place");
      return readPlace({ name, country, timeZone, lat: Number(lat), lon: Number(lon) });
    });
    return { title, start: start * MINUTE_MS, end: (start + minutes) * MINUTE_MS, places };
  } catch {
    return null;
  }
}
