# Architecture

A static single-page app: SvelteKit with `adapter-static`, no server. Everything is calculated in the
browser.

| Path | Responsibility |
| --- | --- |
| `packages/datetime-utils` | Time zones, day windows, calendar files. No dependencies. |
| `packages/suncalc-utils` | Phases of the sun. Depends on SunCalc 1.9 only. |
| `src/routes/+page.svelte` | The page: current time and list of places |
| `src/lib/SunBar.svelte` | One day at one place |
| `src/lib/About.svelte`, `Licenses.svelte` | About dialog with the third-party licenses |
| `src/lib/i18n/` | UI texts in nine languages, `en.json` defines the keys |
| `src/lib/serviceWorker.ts`, `src/service-worker/` | Offline use and the hint about new versions |
| `scripts/licenses.mjs` | Adds the third-party licenses to the build, stops at unapproved ones |

## Invariants

- Instants are UTC milliseconds everywhere, calendar dates are strings like `2026-03-29`. `Date` objects
  only appear where a library needs them.
- The day of the first place defines the window. All bars show the same window, so the same horizontal
  position is the same instant everywhere.
- The packages never import from `src/`.
- The base path is set once, in `vite.config.ts`. On a custom domain it becomes `""`.
- Storage and caches belong to the origin, which other apps on `rphki.github.io` share. Names start with
  `helioporeo-`, and the service worker only deletes caches with that prefix.
