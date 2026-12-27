# suncalc-utils

Splits any time window into the phases of the sun at a place, on top of
[SunCalc](https://github.com/mourner/suncalc). Runs in browsers and Node.js.

```ts
sunSegments(52.52, 13.405, start, end);
// [{ phase: "night", start, end }, { phase: "astronomicalTwilight", start, end }, …]

dayLengths(52.52, 13.405, "2027-01-14");
// { sun: 490, daylight: 566, sunrise, sunset }: lengths in minutes
```

- Instants are UTC milliseconds. The window can start at any time, for example at midnight in another
  time zone, and can be longer than a day.
- The segments cover the whole window without gaps, also with polar day and polar night.
- Phases: `night`, `astronomicalTwilight`, `nauticalTwilight`, `civilTwilight`, `sunrise`, `goldenHour`,
  `day`, `sunset`.
