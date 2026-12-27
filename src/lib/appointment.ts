/** Text and calendar file of an appointment. */
import { buildCalendarEvent, localDate } from "@rphki/datetime-utils";
import { formatDate, formatHours, formatOffset, formatTime } from "./format.ts";
import { t } from "./i18n/index.ts";
import type { Place } from "./places.ts";

export interface Appointment {
  title: string;
  /** UTC milliseconds */
  start: number;
  /** UTC milliseconds */
  end: number;
  places: Place[];
}

/** For example "Berlin: Do 14.1.27, 14:30–15:30 (UTC+1)". */
function line({ start, end }: Appointment, { name, timeZone }: Place): string {
  const until = localDate(start, timeZone) === localDate(end, timeZone) ? "" : `${formatDate(end, timeZone)}, `;
  const from = `${formatDate(start, timeZone)}, ${formatTime(start, timeZone)}`;
  return `${name}: ${from}${until ? " – " : "–"}${until}${formatTime(end, timeZone)} (UTC${formatOffset(start, timeZone)})`;
}

export function appointmentText(appointment: Appointment): string {
  const { title, start, end, places } = appointment;
  return [
    `${title} (${formatHours((end - start) / 3_600_000)})`,
    "",
    ...places.map((place) => line(appointment, place)),
    "",
    t("share.footer"),
  ].join("\n");
}

export function appointmentFile(appointment: Appointment): File {
  const { title, start, end } = appointment;
  const event = buildCalendarEvent({
    uid: `${crypto.randomUUID()}@helioporeo.app`,
    start,
    end,
    title,
    description: appointmentText(appointment),
    prodId: "-//Helioporeo//Helioporeo Web//EN",
  });
  const name = title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40);
  return new File([event], `${name || "helioporeo"}.ics`, { type: "text/calendar" });
}
