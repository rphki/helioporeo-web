---
status: proposed
updated: 2026-12-31
---

# HW-0004: Widget with one group

## Summary

A widget on the home screen shows the bars of one chosen group, the needle always at the current time. It only shows, it plans nothing (idea by Raphael, 2026-12-31).

Needs the mobile app: iPhone [HW-0001](HW-0001-mobile-app.md), Android [HW-0007](HW-0007-android-app.md).

## Proposal

- **Content:** place names and bars of one group including the home place, needle at the current time, phone and office hours as in the app. No clock times in the first version, because they would make small delays visible.
- **Choice of the group:** in the settings of the widget. Several widgets can show different groups.
- **Tap:** opens the app with this group.
- **Sizes:** medium (up to 3 places) and large (up to 7). To be checked in a draft.
- **Technology:** the web interface cannot run in a widget. The widget is written in Swift, later in Kotlin for Android.
- **Data:** the calculation stays in `packages/`. The app calculates days and sun phases for the next 60 days and stores them where the widget can read them. It does so at every start and after every change of places. The widget only draws. If the data runs out, it asks the user to open the app.
- **Up to date:** the iPhone gets a prepared timeline with a step every 5 minutes, which is 0.35 % of the width of the bar. The system may show a step later.
- **System:** iOS 17 or newer, because choosing the group uses its technology. Capacitor 9 alone would need iOS 16.
- **Android:** less exact. Regular updates come at most every 30 minutes, inexact alarms about every 10 to 15, and none while the phone sleeps. The needle can lag behind for a moment after waking up. To be tested on a real phone.

## Not included

- Planning in the widget
- Lock screen, Apple Watch
- Busy times from the calendar

## Acceptance criteria

- Bars and needle match the app for the same time, also on days with a clock change, across the date line and in polar regions.
- The widget follows a changed group after the app was open.
- Without current data it says so and shows no wrong bars.
- The new calculation for the widget has tests.

## Open questions

- Look and sizes: needs a draft.
- Should it be in the first version in the App Store? Recommendation: yes, it helps in the review by Apple (guideline 4.2, more than a repackaged website).
