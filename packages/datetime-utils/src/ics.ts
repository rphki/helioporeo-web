export interface CalendarEvent {
  uid: string;
  /** UTC milliseconds */
  start: number;
  /** UTC milliseconds */
  end: number;
  title: string;
  description?: string;
  /** Identifies the program that wrote the file, e.g. "-//Example//App//EN". */
  prodId: string;
  /** When the file was made, UTC milliseconds. Default: now. */
  created?: number;
}

/** UTC instant as YYYYMMDDTHHMMSSZ. */
const instant = (utcMs: number) => new Date(utcMs).toISOString().replace(/\.\d+|[-:]/g, "");

const escapeText = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\r\n|\r|\n/g, "\\n");

/** Folds a line to at most 75 bytes, as RFC 5545 asks for. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const lines: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      lines.push(current);
      current = " ";
      bytes = 1;
    }
    current += char;
    bytes += size;
  }
  return [...lines, current].join("\r\n");
}

/** A calendar file (.ics) with one event. */
export function buildCalendarEvent(event: CalendarEvent): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${event.prodId}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${instant(event.created ?? Date.now())}`,
    `DTSTART:${instant(event.start)}`,
    `DTEND:${instant(event.end)}`,
    `SUMMARY:${escapeText(event.title)}`,
    ...(event.description ? [`DESCRIPTION:${escapeText(event.description)}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
