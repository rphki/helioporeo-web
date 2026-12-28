/**
 * The time that the app shows: the current time, or one that the user plans an appointment for.
 * Everything else follows from it, such as the day of the bars and the times of all places.
 */
import { addDays, addMonths, dayWindow, localDate, utcForLocalTime, zonedParts } from "@rphki/datetime-utils";
import type { Library } from "./library.svelte.ts";
import { load, save } from "./storage.ts";

export const MIN_HOURS = 1;
export const MAX_HOURS = 8;
export const HOURS_STEP = 0.5;

const HOUR_MS = 3_600_000;
/** Planned times snap to steps of this many minutes, counted from midnight at home. */
export const STEPS = [30, 15] as const;

export class Planner {
  #library: Library;
  /** The current time, set every minute. */
  now = $state(Date.now());
  /** Start of the planned appointment, or null while the app follows the current time. */
  #start = $state<number | null>(null);
  #hours = $state(MIN_HOURS);
  #stepMinutes = $state<number>(STEPS[0]);
  /** The day of the month to return to after shorter months. */
  #monthDay: number | null = null;

  readonly at = $derived(this.#start ?? this.now);
  /** End of the planned appointment, or null. */
  readonly end = $derived(this.#start === null ? null : this.#start + this.#hours * HOUR_MS);
  /** The day at home, e.g. "2027-01-14". It only changes at midnight, so the bars are not calculated every minute. */
  readonly date = $derived(localDate(this.at, this.home.timeZone));
  /** The day at home that all bars show. */
  readonly day = $derived(dayWindow(this.date, this.home.timeZone));

  constructor(library: Library) {
    this.#library = library;
    const hours = Number(load("hours"));
    if (hours >= MIN_HOURS && hours <= MAX_HOURS && Number.isInteger(hours / HOURS_STEP)) this.#hours = hours;
    if (load("steps") === String(STEPS[1])) this.#stepMinutes = STEPS[1];
  }

  get home() {
    return this.#library.home;
  }

  get stepMinutes() {
    return this.#stepMinutes;
  }
  set stepMinutes(value: number) {
    this.#stepMinutes = value;
    save("steps", String(value));
  }

  /** The current day at home, whatever day is shown. */
  get today() {
    return localDate(this.now, this.home.timeZone);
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

  /** Shows an appointment from a link. The length is not remembered as the choice of the user. */
  open(start: number, end: number) {
    this.#start = start;
    this.#hours = (end - start) / HOUR_MS;
    this.#monthDay = null;
  }

  /** Back to the current time. */
  reset() {
    this.#start = null;
    this.#monthDay = null;
  }

  /** Plans the time at a position in the bar, from 0 to 1. */
  planAt(position: number) {
    const { start, end } = this.day;
    const steps = Math.round((position * (end - start)) / this.#step);
    this.#start = start + Math.min(Math.max(0, steps), (end - start) / this.#step - 1) * this.#step;
  }

  /** Moves the planned time by one step, also into another day. */
  moveTime(direction: 1 | -1) {
    if (this.#start === null) this.#start = this.#snap(direction > 0 ? Math.ceil : Math.floor);
    else this.#start += direction * this.#step;
    this.#monthDay = null;
  }

  moveDays(days: number) {
    this.#monthDay = null;
    this.#showDate(addDays(this.date, days));
  }

  moveMonths(months: number) {
    this.#monthDay ??= Number(this.date.slice(8));
    this.#showDate(addMonths(this.date, months, this.#monthDay));
  }

  /** Same time of day at home on another date. */
  #showDate(date: string) {
    const { hour, minute } = zonedParts(this.#start ?? this.#snap(Math.floor), this.home.timeZone);
    this.#start = utcForLocalTime(date, hour, minute, this.home.timeZone);
  }

  get #step() {
    return this.#stepMinutes * 60_000;
  }

  #snap(round: (value: number) => number): number {
    const { start } = this.day;
    return start + round((this.at - start) / this.#step) * this.#step;
  }
}
