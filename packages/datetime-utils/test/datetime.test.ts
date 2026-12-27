import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, buildCalendarEvent, dayWindow, offsetMinutes, utcForLocalTime, zonedParts } from "../src/index.ts";

const iso = (utcMs: number) => new Date(utcMs).toISOString().slice(0, 16);
const hours = (date: string, zone: string) => {
  const { start, end } = dayWindow(date, zone);
  return (end - start) / 3_600_000;
};

test("addDays crosses months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
});

test("offsets of whole, half and quarter hour zones", () => {
  const winter = Date.UTC(2027, 0, 14, 12, 0, 30);
  assert.equal(offsetMinutes(winter, "Europe/Berlin"), 60);
  assert.equal(offsetMinutes(winter, "America/New_York"), -300);
  assert.equal(offsetMinutes(winter, "Asia/Kolkata"), 330);
  assert.equal(offsetMinutes(winter, "Asia/Kathmandu"), 345);
  assert.equal(offsetMinutes(winter, "Pacific/Chatham"), 825);
  assert.equal(offsetMinutes(winter, "Pacific/Kiritimati"), 840);
  assert.equal(offsetMinutes(winter, "Pacific/Pago_Pago"), -660);
});

test("midnight is hour 0 of the new day", () => {
  assert.deepEqual(zonedParts(Date.UTC(2027, 0, 13, 23, 0), "Europe/Berlin"), { year: 2027, month: 1, day: 14, hour: 0, minute: 0 });
});

test("an unknown zone is an error, not UTC", () => {
  assert.throws(() => zonedParts(0, "Europe/Atlantis"), RangeError);
});

test("local time on both sides of the date line", () => {
  assert.equal(iso(utcForLocalTime("2027-01-14", 0, 0, "Pacific/Kiritimati")), "2027-01-13T10:00");
  assert.equal(iso(utcForLocalTime("2027-01-14", 0, 0, "Pacific/Pago_Pago")), "2027-01-14T11:00");
});

test("a time that occurs twice gives the first instant", () => {
  assert.equal(iso(utcForLocalTime("2026-10-25", 2, 30, "Europe/Berlin")), "2026-10-25T00:30");
});

test("a skipped time moves forward by the gap", () => {
  assert.equal(iso(utcForLocalTime("2026-03-29", 2, 30, "Europe/Berlin")), "2026-03-29T01:30");
});

test("days with 23, 24, 24.5 and 25 hours", () => {
  assert.equal(hours("2026-03-29", "Europe/Berlin"), 23);
  assert.equal(hours("2026-03-30", "Europe/Berlin"), 24);
  assert.equal(hours("2026-10-25", "Europe/Berlin"), 25);
  assert.equal(hours("2026-04-05", "Australia/Lord_Howe"), 24.5);
});

test("clocks that change at midnight", () => {
  // Chile skips 00:00 on this day: it starts at 01:00.
  const { start } = dayWindow("2026-09-06", "America/Santiago");
  assert.deepEqual(zonedParts(start, "America/Santiago"), { year: 2026, month: 9, day: 6, hour: 1, minute: 0 });
  assert.equal(hours("2026-09-06", "America/Santiago"), 23);
  assert.equal(hours("2026-09-05", "America/Santiago"), 24);
});

test("days follow each other without gap or overlap", () => {
  for (const zone of ["Europe/Berlin", "America/Santiago", "Africa/Cairo", "America/Havana", "Asia/Beirut", "Pacific/Chatham"]) {
    for (let date = "2026-01-01"; date < "2027-01-01"; date = addDays(date, 1)) {
      const { start } = dayWindow(date, zone);
      const last = zonedParts(start - 60_000, zone);
      const first = zonedParts(start, zone);
      const text = (p: typeof first) => `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
      assert.equal(text(first), date, zone);
      assert.equal(text(last), addDays(date, -1), zone);
    }
  }
});

test("calendar file", () => {
  const ics = buildCalendarEvent({
    uid: "1@example",
    start: Date.UTC(2027, 0, 14, 13, 30),
    end: Date.UTC(2027, 0, 14, 15, 0),
    title: "Plan; talk, eat",
    description: "Berlin 14:30\nTōkyō 22:30 " + "東".repeat(60),
    prodId: "-//Example//Test//EN",
    created: 0,
  });
  assert.match(ics, /\r\nDTSTART:20270114T133000Z\r\nDTEND:20270114T150000Z\r\n/);
  assert.match(ics, /SUMMARY:Plan\\; talk\\, eat\r\n/);
  assert.match(ics, /DESCRIPTION:Berlin 14:30\\nT/);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  for (const line of ics.split("\r\n")) assert.ok(new TextEncoder().encode(line).length <= 75);
  assert.ok(ics.replaceAll("\r\n ", "").includes("東".repeat(60)));
});
