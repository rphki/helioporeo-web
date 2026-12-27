/** Date, time and offset of a place in the UI language. */
import { offsetMinutes } from "@rphki/datetime-utils";
import { lang } from "./i18n/index.ts";

// The region decides about the order of day and month: "en-US" and "en-GB" are both English.
const REGIONS = { en: "en-GB", de: "de-DE", fr: "fr-FR", es: "es-ES", pt: "pt-BR", it: "it-IT", ja: "ja-JP", ko: "ko-KR", el: "el-GR" };
const locale = navigator.languages.find((l) => l.startsWith(`${lang}-`)) ?? REGIONS[lang];

const cached = <T,>(create: (timeZone: string) => T) => {
  const cache = new Map<string, T>();
  return (timeZone: string): T => {
    let found = cache.get(timeZone);
    if (!found) cache.set(timeZone, (found = create(timeZone)));
    return found;
  };
};

const weekday = cached((timeZone) => new Intl.DateTimeFormat(locale, { timeZone, weekday: "short" }));
const date = cached((timeZone) => new Intl.DateTimeFormat(locale, { timeZone, day: "numeric", month: "numeric", year: "2-digit" }));
const time = cached((timeZone) => new Intl.DateTimeFormat(locale, { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));

/** For example "Do 14.1.27". */
export const formatDate = (utcMs: number, timeZone: string) =>
  `${weekday(timeZone).format(utcMs).replace(/\.$/, "")} ${date(timeZone).format(utcMs).replace(/\.$/, "")}`;

/** For example "14:30". */
export const formatTime = (utcMs: number, timeZone: string) => time(timeZone).format(utcMs);

/** Hours from UTC, for example "+1", "-3:30" or "+0". */
export function formatOffset(utcMs: number, timeZone: string): string {
  const minutes = offsetMinutes(utcMs, timeZone);
  const rest = Math.abs(minutes) % 60;
  const hours = Math.floor(Math.abs(minutes) / 60);
  return `${minutes < 0 ? "-" : "+"}${hours}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

const number = new Intl.NumberFormat(locale);
const degrees = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const countries = new Intl.DisplayNames(locale, { type: "region" });

export const countryName = (code: string) => countries.of(code) ?? code;

/** For example "7 h 45 min". */
export const formatMinutes = (minutes: number) => `${Math.floor(minutes / 60)}\u00a0h ${minutes % 60}\u00a0min`;

/** For example "52,5°". */
export const formatDegrees = (value: number) => `${degrees.format(Math.abs(value))}°`;

/** For example "12 km". */
export const formatDistance = (km: number) => `${number.format(Math.round(km))}\u00a0km`;

/** For example "1,5 h". */
export const formatHours = (value: number) => `${number.format(value)}\u00a0h`;
