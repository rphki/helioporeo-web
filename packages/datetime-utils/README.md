# datetime-utils

Time zone arithmetic on top of `Intl`, without dependencies. Runs in browsers and Node.js.

```ts
dayWindow("2026-03-29", "Europe/Berlin");                // { start, end }: a day with 23 hours
utcForLocalTime("2026-03-29", 14, 30, "Europe/Berlin");  // UTC milliseconds
zonedParts(Date.now(), "Asia/Kathmandu");                // { year, month, day, hour, minute }
offsetMinutes(Date.now(), "Asia/Kathmandu");             // 345
dailyHours(window, "Asia/Tokyo", 9, 17);                 // office hours within a window
commonIntervals([hoursInBerlin, hoursInTokyo]);          // periods that all have in common
localDate(Date.now(), "Asia/Tokyo");                     // "2026-12-31"
addDays("2026-12-31", 1);                                // "2027-01-01"
addMonths("2027-01-31", 1);                              // "2027-02-28"
buildCalendarEvent({ uid, start, end, title, prodId });  // content of an .ics file
```

- Instants are UTC milliseconds, calendar dates are strings like `2026-03-29`, zones are IANA names.
- A time that occurs twice gives the first instant. A skipped time moves forward by the gap.
- An unknown time zone throws a `RangeError`.
