import type { SunPhase } from "@rphki/suncalc-utils";

/** The bars look the same in light and dark mode. */
export const COLORS: Record<SunPhase, string> = {
  night: "#000000",
  astronomicalTwilight: "#01019e",
  nauticalTwilight: "#0000ff",
  civilTwilight: "#74cced",
  sunrise: "#ff5500",
  sunset: "#ff5500",
  goldenHour: "#ffa500",
  day: "#e0d000",
};
