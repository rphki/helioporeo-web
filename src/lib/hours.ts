/** The two daily periods that matter for appointments, in local time of each place. */
import { dailyHours, type Interval } from "@rphki/datetime-utils";

/** Not too early and not too late for a call. */
export const phoneHours = (window: Interval, timeZone: string) => dailyHours(window, timeZone, 8, 21);
export const officeHours = (window: Interval, timeZone: string) => dailyHours(window, timeZone, 9, 17);
