---
status: proposed
updated: 2026-12-31
---

# HW-0007: Mobile app for Android

## Summary

The app from [HW-0001](HW-0001-mobile-app.md) also comes to Android and replaces the old React Native app in Google Play. Raphael leans towards doing it after the iPhone.

## Proposal

- Same interface and same platform layer, with a project for Android in `mobile/android/`.
- **Update instead of a new app:** same ID `app.helioporeo`, signed with the same upload key as the old app.
- **Back button:** closes the open dialog first, then the app.
- **Groups of the old app** are not carried over automatically. The old app gets an export as its last feature, and the new one opens the file. The export has to be on the phones some time before.
- Widget [HW-0004](HW-0004-widget.md) and calendar [HW-0005](HW-0005-calendar-entry.md), [HW-0006](HW-0006-busy-times.md) need their own code for Android and can follow later.

## Acceptance criteria

- Installs as an update over the old app on a real phone.
- A file exported by the old app opens with all groups.
- Same criteria as in HW-0001 for storage, flight mode, sharing and location.

## Open questions

- Is the upload key available?
- Which tests does Google Play demand before the release?
