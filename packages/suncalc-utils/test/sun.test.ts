import assert from "node:assert/strict";
import { test } from "node:test";
import { altitude } from "../src/solar.ts";
import { classifyAltitude, dayLengths, sunSegments, type SunSegment } from "../src/index.ts";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const midnight = (date: string) => Date.parse(`${date}T00:00:00Z`);
const phases = (segments: SunSegment[]) => segments.map((s) => s.phase);

const PLACES: [string, number, number][] = [
  ["Berlin", 52.52, 13.405],
  ["New York", 40.7128, -74.006],
  ["Sydney", -33.8688, 151.2093],
  ["Kiritimati", 1.87, -157.43],
  ["Pago Pago", -14.28, -170.7],
  ["Tromsø", 69.65, 18.96],
  ["Ny-Ålesund", 78.92, 11.92],
  ["North Pole", 90, 0],
  ["Puerto Williams", -54.93, -67.62],
];

test("a winter day in Berlin has every phase once on each side of noon", () => {
  const start = midnight("2027-01-14") - HOUR;
  assert.deepEqual(phases(sunSegments(52.52, 13.405, start, start + DAY)), [
    "night", "astronomicalTwilight", "nauticalTwilight", "civilTwilight", "sunrise", "goldenHour", "day",
    "goldenHour", "sunset", "civilTwilight", "nauticalTwilight", "astronomicalTwilight", "night",
  ]);
});

test("sunrise and sunset in Berlin match the almanac", () => {
  // 14 January 2027: 08:11 to 16:21 local time.
  const { sunrise, sunset, sun, daylight } = dayLengths(52.52, 13.405, "2027-01-14");
  assert.ok(Math.abs(sunrise! - Date.UTC(2027, 0, 14, 7, 11)) < 3 * 60_000);
  assert.ok(Math.abs(sunset! - Date.UTC(2027, 0, 14, 15, 21)) < 3 * 60_000);
  assert.ok(sun > 480 && sun < 500);
  assert.ok(daylight > sun + 60);
});

test("polar day and polar night", () => {
  const summer = midnight("2026-06-21");
  const winter = midnight("2026-12-21");
  assert.deepEqual(phases(sunSegments(78.92, 11.92, summer, summer + DAY)), ["day"]);
  assert.ok(!phases(sunSegments(78.92, 11.92, winter, winter + DAY)).some((p) => p === "day" || p === "goldenHour"));
  assert.deepEqual(dayLengths(78.92, 11.92, "2026-06-21"), { sun: 1440, daylight: 1440, sunrise: null, sunset: null });
  assert.deepEqual(dayLengths(78.92, 11.92, "2026-12-21"), { sun: 0, daylight: 0, sunrise: null, sunset: null });
});

test("segments cover the window without gaps and agree with the altitude of the sun", () => {
  for (const [name, lat, lon] of PLACES) {
    for (let day = 0; day < 366; day += 7) {
      for (const [shift, length] of [[-14, 24], [0, 23], [11, 25]] as const) {
        const start = midnight("2026-01-01") + day * DAY + shift * HOUR;
        const end = start + length * HOUR;
        const segments = sunSegments(lat, lon, start, end);
        assert.equal(segments[0]!.start, start);
        assert.equal(segments.at(-1)!.end, end);
        segments.forEach((s, i) => {
          assert.ok(s.end > s.start, `${name}: empty segment`);
          if (i) assert.equal(s.start, segments[i - 1]!.end);
          // The events are approximations, so only the middle of longer segments is certain.
          if (s.end - s.start < 40 * 60_000 || s.phase === "sunrise" || s.phase === "sunset") return;
          const degrees = altitude((s.start + s.end) / 2, lat, lon);
          assert.equal(classifyAltitude(degrees), s.phase, `${name}: ${degrees}° on ${new Date(s.start).toISOString()}`);
        });
      }
    }
  }
});

test("an empty window has no segments", () => {
  assert.deepEqual(sunSegments(0, 0, 10, 10), []);
});

test("the band at the horizon needs a direction", () => {
  assert.equal(classifyAltitude(-0.5, "rising"), "sunrise");
  assert.equal(classifyAltitude(-0.5, "falling"), "sunset");
  assert.equal(classifyAltitude(-0.5), "civilTwilight");
});
