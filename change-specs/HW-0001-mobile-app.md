---
status: proposed
updated: 2026-12-31
---

# HW-0001: Mobile app for the iPhone, based on the web app

## Summary

Helioporeo becomes a new mobile app. The web app is packaged with Capacitor: same interface, same code, all files inside the app. This spec covers the base for all phones and the iPhone app up to the App Store.

Features have specs of their own: widget [HW-0004](HW-0004-widget.md), calendar entry [HW-0005](HW-0005-calendar-entry.md), busy times [HW-0006](HW-0006-busy-times.md). Android is [HW-0007](HW-0007-android-app.md).

## Starting point

- The web app is a static page without a server. It calculates everything on the device.
- The old app (Expo, React Native) is in Google Play as `app.helioporeo`. Its code is not public.

## Decisions (Raphael, 2026-12-31)

- Plan first, then build.
- The new app does not build on the React Native code.
- It lives in this repository, in `mobile/`.

Raphael leans towards the iPhone first: TestFlight, widget, release, then Android.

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
    ios/             Xcode project
    android/         later, HW-0007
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

Shared links open the installed app, otherwise the web app as today. This needs one file each for Apple and Google on `web.helioporeo.app`.

## Moving groups between devices

The backup file works as in the web app and has the same format, so it moves everything between web and app. Single groups: [HW-0003](HW-0003-share-group.md).

## Steps

Each step ends with something Raphael can try.

1. **Platform layer.** `src/lib/platform/`, with the web app unchanged for its users.
2. **App on Raphael's own iPhone.** Capacitor project, storage, sharing, location, safe areas, dark mode.
3. **TestFlight, internal.** Up to 100 testers from the own account, no review by Apple.
4. **App Store.** Texts, screenshots, privacy details, review. Recommendation: only together with the widget, better also the calendar entry.

## What is needed

- **Mac:** Xcode 27 (needs macOS 26.6 or later) and Node 24. Goes into the README.
- **App Store Connect:** app entry with the ID `app.helioporeo`, same as on Android. Whether the ID and the name "Helioporeo" are free shows when the entry is created.
- **Privacy:** a text for the mobile app. The existing page covers the web app, the older one the React Native app.

## Risks

- **Review by Apple:** guideline 4.2 demands more than a repackaged website. In favour: works offline, no server, real use, and the features from HW-0004 and HW-0005. There is no guarantee.

## Not included

- Reminders, accounts, synchronisation, purchases
- iPad layouts beyond what the web app already offers

## Acceptance criteria

- The web app behaves as before and its download does not grow noticeably.
- The app starts and searches for places in flight mode directly after installation.
- Groups survive a restart and an update of the app.
- Sharing, calendar file, backup, restoring and location work on a real iPhone.
- A backup of the web app opens in the mobile app and the other way round.
- `npm run check`, `npm test` and `npm run build` pass.
- ARCHITECTURE.md and README.md describe the new structure.

## Open decisions

1. iPhone only at first, or iPad in the same release?
2. Free of charge, as assumed here?
3. Is iOS 17 as the minimum acceptable? The choice of the group in the widget needs it.
