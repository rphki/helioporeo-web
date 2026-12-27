/**
 * The time that the app shows: the current time, or one that the user plans an appointment for.
 * Everything else follows from it, such as the day of the bars and the times of all places.
 */
import { addDays, addMonths, dayWindow, localDate, utcForLocalTime, zonedParts } from "@rphki/datetime-utils";
import type { Place } from "./places.ts";
import { load, save } from "./storage.ts";

export const MIN_HOURS = 1;
export const MAX_HOURS = 8;
export const HOURS_STEP = 0.5;

const HOUR_MS = 3_600_000;
/** Planned times snap to this raster, counted from midnight at home. */
const RASTER = HOUR_MS / 2;

export class Planner {
  home: Place = $state.raw()!;
  /** The current time, set every minute. */
  now = $state(Date.now());
  /** Start of the planned appointment, or null while the app follows the current time. */
  #start = $state<number | null>(null);
  #hours = $state(MIN_HOURS);
  /** The day of the month to return to after shorter months. */
  #monthDay: number | null = null;

  readonly at = $derived(this.#start ?? this.now);
  /** End of the planned appointment, or null. */
  readonly end = $derived(this.#start === null ? null : this.#start + this.#hours * HOUR_MS);
  // A string that only changes with the day, so the bars are not calculated anew every minute.
  readonly #date = $derived(localDate(this.at, this.home.timeZone));
  /** The day at home that all bars show. */
  readonly day = $derived(dayWindow(this.#date, this.home.timeZone));

  constructor(home: Place) {
    this.home = home;
    const hours = Number(load("hours"));
    if (hours >= MIN_HOURS && hours <= MAX_HOURS && Number.isInteger(hours / HOURS_STEP)) this.#hours = hours;
  }

  /** Length of appointments in hours. Choosing it starts planning. */
  get hours() {
    return this.#hours;
  }
  set hours(value: number) {
    this.#hours = Math.min(MAX_HOURS, Math.max(MIN_HOURS, value));
    save("hours", String(this.#hours));
    this.#start ??= this.#snap(Math.ceil);
  }

  /** Back to the current time. */
  reset() {
    this.#start = null;
    this.#monthDay = null;
  }

  /** Plans the time at a position in the bar, from 0 to 1. */
  planAt(position: number) {
    const { start, end } = this.day;
    const steps = Math.round((position * (end - start)) / RASTER);
    this.#start = start + Math.min(Math.max(0, steps), (end - start) / RASTER - 1) * RASTER;
  }

  /** Moves the planned time by one step, also into another day. */
  moveTime(direction: 1 | -1) {
    if (this.#start === null) this.#start = this.#snap(direction > 0 ? Math.ceil : Math.floor);
    else this.#start += direction * RASTER;
    this.#monthDay = null;
  }

  moveDays(days: number) {
    this.#monthDay = null;
    this.#showDate(addDays(this.#date, days));
  }

  moveMonths(months: number) {
    this.#monthDay ??= Number(this.#date.slice(8));
    this.#showDate(addMonths(this.#date, months, this.#monthDay));
  }

  /** Same time of day at home on another date. */
  #showDate(date: string) {
    const { hour, minute } = zonedParts(this.#start ?? this.#snap(Math.floor), this.home.timeZone);
    this.#start = utcForLocalTime(date, hour, minute, this.home.timeZone);
  }

  #snap(round: (value: number) => number): number {
    const { start } = this.day;
    return start + round((this.at - start) / RASTER) * RASTER;
  }
}
