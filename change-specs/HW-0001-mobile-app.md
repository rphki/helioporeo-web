---
status: proposed
updated: 2026-12-31
---

# HW-0001: Mobile app for iPhone and Android, based on the web app

## Summary

Helioporeo becomes a new mobile app. The web app is packaged with Capacitor: same interface, same code, all files inside the app. The iPhone comes first, with a widget that shows one group live. Android follows and replaces the old React Native app.

## Starting point

- The web app is a static page without a server. It calculates everything on the device.
- The old app (Expo, React Native) is in Google Play as `app.helioporeo`. Its code is not public.

## Decisions (Raphael, 2026-12-31)

- Plan first, then build.
- The new app does not build on the React Native code.
- It lives in this repository, in `mobile/`.
- Widget: a chosen group, bars, the needle always at the current time. It only shows, it plans nothing.

Raphael leans towards Apple first: TestFlight, widget, release, then Android. This spec follows that order.

Everything else is a proposal.

## Where the code lives

In `mobile/` in this repository (decided by Raphael, 2026-12-31). The app is mostly the web app, so a change that touches both is one commit, and CI checks both together. In another repository the app would need a copy of the web app or a downloaded build.

The project files for the stores and the widget are public with it. Certificates, keys and passwords never go into the repository.

## How the web app is reused

```text
helioporeo-web/
  packages/          unchanged: time zones, sun
  src/               the interface, for web and app
    lib/platform/    new: the only place where web and app differ
  mobile/            new, with a package.json of its own
    capacitor.config.ts
    ios/             Xcode project with app and widget
    android/         later
```

- There is no second interface and no copy. A build for the app writes the same page into a separate folder, and Capacitor puts it into the app.
- `src/lib/platform/` has one version for the web and one for the app. The build chooses. The web app contains no Capacitor code and does not get bigger.
- The native project files are kept in Git, because the widget and the settings live there.
- Changes only under `mobile/` do not deploy the web app.
- A new version of the interface reaches phones through the store. Updating the app from the internet is not planned.

### Where web and app differ

| Topic | Web | App |
| --- | --- | --- |
| Home place, groups, settings | `localStorage` | Native storage. The system may clear `localStorage` in an app when space runs low. Loaded before the page starts, so `load` stays synchronous |
| Share text | Share menu or copying | Native share menu |
| Calendar file, backup | Download | Native share menu with a file |
| Restore a backup | File picker | File picker, to be tested on the device |
| Location | Browser | Native permission with an explanation |
| Service worker, hint about new versions | Yes | No, the store does that |
| List of places | Loaded after the start, then cached | Part of the app |
| Address in shared links and "recommend" | Own address | Fixed: `https://web.helioporeo.app` |
| Back button (Android) | Browser | Closes the open dialog first |

Shared links open the web app as they do today. That they open the installed app instead is a later step, because it needs files on `web.helioporeo.app` for Apple and Google.

## Widget

- **Content:** place names and bars of one group including the home place, needle at the current time, phone and office hours as in the app. No clock times in the first version, because they would make small delays visible.
- **Choice of the group:** in the settings of the widget. Several widgets can show different groups.
- **Tap:** opens the app with this group.
- **Sizes:** medium (up to 3 places) and large (up to 7). To be checked in a draft.
- **Technology:** the web interface cannot run in a widget. The widget is written in Swift, later in Kotlin for Android.
- **Data:** the calculation stays in `packages/`. The app calculates days and sun phases for the next 60 days and stores them where the widget can read them. It does so at every start and after every change of places. The widget only draws. If the data runs out, it asks the user to open the app.
- **Up to date:** the iPhone gets a prepared timeline with a step every 5 minutes, which is 0.35 % of the width of the bar. The system may show a step later.
- **System:** iOS 17 or newer, because choosing the group uses its technology. Capacitor 9 alone would need iOS 16.

## Steps

Each step ends with something Raphael can try.

1. **Platform layer.** `src/lib/platform/`, with the web app unchanged for its users.
2. **iPhone app on Raphael's own iPhone.** Capacitor project, storage, sharing, location, safe areas, dark mode.
3. **TestFlight, internal.** Up to 100 testers from the own account, no review by Apple.
4. **Widget.** A draft of the look first, then the implementation, then TestFlight again.
5. **App Store.** Texts, screenshots, privacy details, review.
6. **Android.** Same app, widget in Kotlin, test on a real device, update of `app.helioporeo` in Google Play.

## What is needed

- **Mac:** Xcode 27 (needs macOS 26.6 or later) and Node 24. Goes into the README.
- **App Store Connect:** app entry with the ID `app.helioporeo`, same as on Android. Whether the ID and the name "Helioporeo" are free shows when the entry is created.
- **Privacy:** a text for the mobile app. The existing page covers the web app, the older one the React Native app.
- **Android later:** the upload key of the old app, so that the new one is an update.

## Risks

- **Review by Apple:** guideline 4.2 demands more than a repackaged website. In favour: works offline, no server, real use, widget. That is why the widget comes before the submission. There is no guarantee.
- **Two widgets:** iPhone and Android each need their own code. The shared data format keeps both small.
- **Android waits longer.** Its users keep the old app until step 6.

## Not included

- Planning appointments in the widget
- Carrying over the groups of users of the old Android app
- Notifications, accounts, synchronisation, purchases
- iPad layouts beyond what the web app already offers
- Apple Watch, lock screen widget

## Acceptance criteria

- The web app behaves as before and its download does not grow noticeably.
- The app starts and searches for places in flight mode directly after installation.
- Groups survive a restart and an update of the app.
- Sharing, calendar file, backup, restoring and location work on a real iPhone.
- Bars and needle in the widget match the app for the same time, also on days with a clock change, across the date line and in polar regions.
- The widget follows a changed group after the app was open.
- `npm run check`, `npm test` and `npm run build` pass. The new calculation for the widget has tests.
- ARCHITECTURE.md and README.md describe the new structure.

## Open decisions

1. iPhone only at first, or iPad in the same release?
2. Free of charge, as assumed here?
3. Is iOS 17 as the minimum acceptable?
