# Architecture

A static single-page app: SvelteKit with `adapter-static`, no server. Everything is calculated in the
browser.

| Path | Responsibility |
| --- | --- |
| `packages/datetime-utils` | Time zones, day windows, daily hours and what they have in common, calendar files. No dependencies. |
| `packages/suncalc-utils` | Phases of the sun. Depends on SunCalc 1.9 only. |
| `src/routes/+page.svelte` | The page, the current time and the keyboard |
| `src/lib/planner.svelte.ts` | The time that the app shows: the current one or a planned appointment |
| `src/lib/Board.svelte` | Home place and groups on a grid, marks across all bars, planning by dragging |
| `src/lib/TimeMarks.svelte` | Needle and planned time across several bars |
| `src/lib/Controls.svelte` | Buttons for days and months, slider for the duration |
| `src/lib/PlaceRow.svelte`, `SunBar.svelte` | One place: flag, date and time, the day as a bar |
| `src/lib/tips.svelte.ts`, `TipCard.svelte` | Tooltips with keys, attached with `tip()`. Each one stays away once the user has understood it, the settings turn all of them off. |
| `src/lib/ShareAppointment.svelte`, `appointment.ts` | Text and calendar file of an appointment, sending them |
| `src/lib/appointmentLink.ts`, `SharedAppointment.svelte` | Writes an appointment with its places into a link and reads it, the dialog for the person who opens it |
| `scripts/share-pages.mjs`, `static/preview.png` | Two pages per language, for these links and for recommending the app, with the title, text and picture that messengers show |
| `src/lib/sendText.ts` | Share menu of phones, copying on computers |
| `src/lib/library.svelte.ts` | Home place and groups of the user: stored on the device, backup files |
| `src/lib/places.ts`, `zoneCities.json` | Types, sorting, example groups, home place guessed from the time zone |
| `src/lib/placeIndex.ts`, `fold.ts` | Search by name and by position in the list of places |
| `src/lib/placeData.ts`, `places.txt` | Loads that list and keeps it offline (data: GeoNames, CC BY 4.0) |
| `src/lib/Dialog.svelte` | Frame of all dialogs: `PlaceSearch`, `PlaceInfo`, `GroupEditor`, `ShareAppointment`, `SharedAppointment`, `Settings`, `Intro`, `About` |
| `scripts/places.mjs`, `exonyms.json` | Writes `places.txt` and `zoneCities.json` from the GeoNames files |
| `src/lib/format.ts`, `hours.ts`, `storage.ts` | Date and time in the UI language, phone and office hours, settings on the device |
| `static/flags.svg` | All flags in one file, written by `npm run flags` |
| `src/lib/About.svelte`, `Licenses.svelte` | About dialog with the third-party licenses |
| `src/lib/i18n/` | UI texts in nine languages, `en.json` defines the keys. The language of the browser, or the one chosen in the settings |
| `src/lib/serviceWorker.ts`, `src/service-worker/` | Offline use and the hint about new versions |
| `scripts/licenses.mjs` | Adds the third-party licenses to the build, stops at unapproved ones |

## Invariants

- Instants are UTC milliseconds everywhere, calendar dates are strings like `2026-03-29`. `Date` objects
  only appear where a library needs them.
- The day of the home place defines the window. All bars show the same window, so the same horizontal
  position is the same instant everywhere.
- Only `Planner` decides which time is shown. Components read `at`, `end` and `day` from it.
- The packages never import from `src/`.
- No address or folder is hardcoded: the page finds its files relative to itself. Use `asset` and `resolve`
  from `$app/paths` for every path. Only the preview picture needs a complete address, see `src/app.html`.
- What comes from storage, a file or a link is checked completely before use, see `readPlace.ts`,
  `library.svelte.ts` and `appointmentLink.ts`.
- Links to appointments stay readable: change the format only with a new version number and keep reading the old one.
- The list of places has a cache of its own that outlives new versions, because it has 9 MB (4 MB compressed).
- Storage and caches belong to the origin, which other apps may share, for example on `github.io`. Names start with
  `helioporeo-`, and the service worker only deletes caches with that prefix.
