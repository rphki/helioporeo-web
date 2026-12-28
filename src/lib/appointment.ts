/** Text and calendar file of an appointment. */
import { resolve } from "$app/paths";
import { buildCalendarEvent, localDate } from "@rphki/datetime-utils";
import { encodeAppointment, type Appointment } from "./appointmentLink.ts";
import { formatDate, formatHours, formatOffset, formatTime } from "./format.ts";
import { lang, t } from "./i18n/index.ts";
import type { Place } from "./places.ts";

/** For example "Berlin: Do 14.1.27, 14:30–15:30 (UTC+1)". */
function line({ start, end }: Appointment, { name, timeZone }: Place): string {
  const until = localDate(start, timeZone) === localDate(end, timeZone) ? "" : `${formatDate(end, timeZone)}, `;
  const from = `${formatDate(start, timeZone)}, ${formatTime(start, timeZone)}`;
  return `${name}: ${from}${until ? " – " : "–"}${until}${formatTime(end, timeZone)} (UTC${formatOffset(start, timeZone)})`;
}

/**
 * Opens the appointment in the app. The page of the language, written by scripts/share-pages.mjs, has the
 * title and the picture that messengers show for the link.
 */
function appointmentLink(appointment: Appointment): string {
  return `${location.origin}${resolve("/")}${lang}/#${encodeAppointment(appointment)}`;
}

/**
 * `notes` are the additions around the link: that no data leaves the device ("privacy"), and what
 * Helioporeo is, with its website ("about").
 */
export function appointmentText(appointment: Appointment, notes = ["privacy", "about"]): string {
  const { title, start, end, places } = appointment;
  return [
    `${title} (${formatHours((end - start) / 3_600_000)})`,
    "",
    ...places.map((place) => line(appointment, place)),
    "",
    notes.includes("privacy") ? `${t("share.link")} ${t("share.privacy")}` : t("share.link"),
    appointmentLink(appointment),
    ...(notes.includes("about") ? ["", t("share.about"), `https://helioporeo.app/${lang}/start.html`] : []),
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
