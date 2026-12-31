---
status: proposed
updated: 2026-12-31
---

# HW-0006: Busy times from the calendar on the bars

## Summary

The user sees while planning when they are already busy. Their own calendar appointments appear on the bar, only as busy time (wanted by Raphael, 2026-12-31).

Needs the mobile app: iPhone [HW-0001](HW-0001-mobile-app.md), Android [HW-0007](HW-0007-android-app.md). Independent of [HW-0005](HW-0005-calendar-entry.md), because it needs access to the calendar and HW-0005 does not.

## Proposal

- Off by default. Switching it on explains the purpose and asks for access.
- The bar of the home place shows a calm mark where the user is busy, for the displayed day. The look needs a draft.
- Only start and end are used. Title, place and guests are never shown or stored. All-day appointments, declined ones and those marked as free do not count.
- The user can choose which calendars count.
- iPhone and Android only offer access to complete appointments, on iPhone even only together with the right to change them. The app says so openly and never changes anything.
- Nothing leaves the device. Backup, links and widget do not contain busy times.

## Acceptance criteria

- Without access everything else works as before.
- Titles and places appear nowhere, neither on screen nor in stored data.
- Busy times are correct on days with a clock change and when the home place has another time zone than the phone.
- Switching it off removes the marks at once.

## Open questions

- Look of the mark: it must not be confused with phone and office hours. Needs a draft.
- The privacy text needs a section about the calendar.
