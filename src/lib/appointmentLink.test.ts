import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeAppointment, encodeAppointment, type Appointment } from "./appointmentLink.ts";

const appointment: Appointment = {
  title: "Besprechung – 会議 🎉",
  start: Date.UTC(2027, 0, 14, 13, 30),
  end: Date.UTC(2027, 0, 14, 15, 0),
  places: [
    { name: "Berlin", country: "DE", timeZone: "Europe/Berlin", lat: 52.52437, lon: 13.41053 },
    { name: "東京", country: "JP", timeZone: "Asia/Tokyo", lat: 35.6895, lon: 139.69171 },
    { name: "Puerto Williams", country: "CL", timeZone: "America/Punta_Arenas", lat: -54.9333, lon: -67.6167 },
  ],
};

test("an appointment survives the link", () => {
  const code = encodeAppointment(appointment);
  assert.match(code, /^[\w-]+$/);
  assert.deepEqual(decodeAppointment(code), appointment);
});

test("tabs and line breaks in the title do not break the link", () => {
  const code = encodeAppointment({ ...appointment, title: "a\tb\nc" });
  assert.equal(decodeAppointment(code)?.title, "a b c");
});

test("a link that is cut off or wrong is refused", () => {
  const code = encodeAppointment(appointment);
  for (let length = 0; length < code.length; length++) assert.equal(decodeAppointment(code.slice(0, length)), null, `length ${length}`);
  const other = (text: string) => decodeAppointment(btoa(`${text}\n`));
  const place = "Berlin\tDE\tEurope/Berlin\t52.5\t13.4";
  assert.ok(other(`1\tTitle\t29000000\t60\t1\n${place}`));
  assert.equal(other(`2\tTitle\t29000000\t60\t1\n${place}`), null);
  assert.equal(other(`1\t\t29000000\t60\t1\n${place}`), null);
  assert.equal(other(`1\tTitle\tx\t60\t1\n${place}`), null);
  assert.equal(other(`1\tTitle\t29000000\t0\t1\n${place}`), null);
  assert.equal(other(`1\tTitle\t29000000\t99999\t1\n${place}`), null);
  assert.equal(other("1\tTitle\t29000000\t60\t0"), null);
  assert.equal(other(`1\tTitle\t29000000\t60\t1\n${place.replace("Europe", "Nowhere")}`), null);
  assert.equal(other(`1\tTitle\t29000000\t60\t1\n${place.replace("52.5", "152.5")}`), null);
  assert.equal(other(`1\tTitle\t29000000\t60\t1\n${place.replace("13.4", "")}`), null);
  assert.equal(other(`1\tTitle\t29000000\t60\t2\n${place}`), null);
  assert.equal(decodeAppointment("%%%"), null);
});
