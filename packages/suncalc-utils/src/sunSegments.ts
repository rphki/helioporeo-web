import SunCalc from "suncalc";
import { classifyAltitude, type Direction, type SunPhase } from "./classifyAltitude.ts";
import { altitude, DAY_MS, HOUR_MS, noonOffset } from "./solar.ts";

export interface SunSegment {
  phase: SunPhase;
  /** UTC milliseconds */
  start: number;
  /** UTC milliseconds */
  end: number;
}

type EventName = keyof SunCalc.GetTimesResult;

/**
 * The phase that begins with each event, and where the sun is heading at that moment. In
 * chronological order from night to night, so the phase before an event is that of its predecessor.
 */
const EVENTS: [EventName, SunPhase, Direction][] = [
  ["nightEnd", "astronomicalTwilight", "rising"],
  ["nauticalDawn", "nauticalTwilight", "rising"],
  ["dawn", "civilTwilight", "rising"],
  ["sunrise", "sunrise", "rising"],
  ["sunriseEnd", "goldenHour", "rising"],
  ["goldenHourEnd", "day", "rising"],
  ["goldenHour", "goldenHour", "falling"],
  ["sunsetStart", "sunset", "falling"],
  ["sunset", "civilTwilight", "falling"],
  ["dusk", "nauticalTwilight", "falling"],
  ["nauticalDusk", "astronomicalTwilight", "falling"],
  ["night", "night", "falling"],
];

const atHorizon = (phase: SunPhase) => phase === "sunrise" || phase === "sunset";

/** The equation of time moves solar noon by up to 16 minutes. */
const NOON_TOLERANCE = 20 * 60_000;

/**
 * Instants near the solar noon of every solar day that can have events in the window. SunCalc
 * returns the events of one solar day, which all lie within 12 hours of its noon.
 */
function solarDays(lon: number, start: number, end: number): number[] {
  const reach = 12 * HOUR_MS + NOON_TOLERANCE;
  const offset = noonOffset(lon);
  const days: number[] = [];
  for (let n = Math.ceil((start - reach - offset) / DAY_MS); n * DAY_MS + offset <= end + reach; n++) {
    days.push(n * DAY_MS + offset);
  }
  return days;
}

/**
 * Splits the window from `start` to `end` (UTC milliseconds) into the phases of the sun at a
 * place. The segments cover the whole window without gaps, in chronological order. Places with
 * polar day or polar night simply have fewer segments.
 */
export function sunSegments(lat: number, lon: number, start: number, end: number): SunSegment[] {
  if (!(end > start)) return [];

  const events: { at: number; before: SunPhase; phase: SunPhase; direction: Direction }[] = [];
  for (const noon of solarDays(lon, start, end)) {
    const times = SunCalc.getTimes(new Date(noon), lat, lon);
    for (const [i, [name, phase, direction]] of EVENTS.entries()) {
      const at = times[name].getTime();
      // Events that do not happen on this day are invalid dates, which fail both comparisons.
      if (at > start && at < end) events.push({ at, before: EVENTS.at(i - 1)![1], phase, direction });
    }
  }
  events.sort((a, b) => a.at - b.at);

  const first = events[0];
  // Without any event the middle is as good as every other instant.
  let phase = classifyAltitude(altitude(first ? start : (start + end) / 2, lat, lon), first?.direction);
  let from = start;
  const segments: SunSegment[] = [];
  for (const event of events) {
    // Two solar days can disagree about a threshold that the sun only just reaches: one has "night",
    // the next has no "nightEnd". The sun itself decides then.
    if (phase !== event.before && !(atHorizon(phase) && atHorizon(event.before))) {
      phase = classifyAltitude(altitude((from + event.at) / 2, lat, lon), event.direction);
    }
    if (event.at > from) segments.push({ phase, start: from, end: event.at });
    phase = event.phase;
    from = event.at;
  }
  segments.push({ phase, start: from, end });
  return segments;
}
