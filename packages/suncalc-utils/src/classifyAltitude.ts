export type SunPhase =
  | "night"
  | "astronomicalTwilight"
  | "nauticalTwilight"
  | "civilTwilight"
  | "sunrise"
  | "sunset"
  | "goldenHour"
  | "day";

export type Direction = "rising" | "falling";

/**
 * Phase for an altitude of the sun in degrees, with the thresholds of SunCalc: -18, -12 and -6
 * for the twilights, -0.833 when the upper edge of the sun touches the horizon, -0.3 when the
 * lower edge does, and 6 for the end of the golden hour.
 *
 * Between -0.833 and -0.3 only the direction tells sunrise and sunset apart. Without it the
 * result is the neighbouring civil twilight.
 */
export function classifyAltitude(degrees: number, direction?: Direction): SunPhase {
  if (degrees < -18) return "night";
  if (degrees < -12) return "astronomicalTwilight";
  if (degrees < -6) return "nauticalTwilight";
  if (degrees < -0.833) return "civilTwilight";
  if (degrees < -0.3) {
    if (direction === "rising") return "sunrise";
    if (direction === "falling") return "sunset";
    return "civilTwilight";
  }
  if (degrees < 6) return "goldenHour";
  return "day";
}
