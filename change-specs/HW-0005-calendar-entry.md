---
status: proposed
updated: 2026-12-31
---

# HW-0005: Entering an appointment in the calendar of the phone

## Summary

After finding a time, the user enters the appointment directly in the calendar of the phone and invites people there. No detour over a file (wanted by Raphael, 2026-12-31).

Needs the mobile app: iPhone [HW-0001](HW-0001-mobile-app.md), Android [HW-0007](HW-0007-android-app.md).

## Proposal

- The app opens the entry form of the system with title, start, end and the times of all places in the notes. The user chooses the calendar, invites people there and saves.
- Needs no access to the calendar on iPhone (iOS 17 or newer) and Android.
- The invitations are sent by the calendar account of the user, not by Helioporeo. Whether inviting is possible depends on this account.
- The calendar file of the web app stays available as another way.

## Not included

- Reminders by Helioporeo
- Reading the calendar, see [HW-0006](HW-0006-busy-times.md)
- Starting from the calendar, see [HW-0002](HW-0002-outlook-add-in.md)

## Acceptance criteria

- Title, start and end arrive correctly, also when the home place and the phone have different time zones.
- The system does not ask for access to the calendar.
- Cancelling the form changes nothing.

## Open questions

- With which accounts does the form offer invitations? To be tested with iCloud, Google and Microsoft 365.
