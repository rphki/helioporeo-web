# Helioporeo

A world clock that shows the sun: one bar per place with night, twilight, golden hour and daylight, so
you see at a glance when people in several time zones are awake and at work.

**[Open the web app](https://web.helioporeo.app)**: nothing to install, free, no account. You
can add it to your home screen, and it works offline.

Drag the needle to a time that suits everyone, choose the length and share the appointment as text or as a
calendar file with the times of all places. The text has a link that opens the appointment in the app, also
for people who have never used it. The link itself holds the appointment, nothing is stored on a server.
Places, groups and settings stay on your device.

## Keyboard

| Key | What it does |
| --- | --- |
| ← → | One step earlier or later, half or a quarter of an hour |
| Shift + ← → | Previous or next day |
| Shift + Alt (Mac: Option) + ← →, or Page ↑ Page ↓ | Previous or next month |
| + − | Longer or shorter appointment |
| Esc | Back to the current time |

## Packages

The calculations are separate packages without any dependency on the user interface:

| Package | What it does |
| --- | --- |
| [`datetime-utils`](packages/datetime-utils/README.md) | Time zones, days with 23 or 25 hours and calendar files, on top of `Intl` |
| [`suncalc-utils`](packages/suncalc-utils/README.md) | Phases of the sun for any place and any time window |

They are not on npm yet.

Places come from [GeoNames](https://www.geonames.org) (CC BY 4.0), flags from
[country-flag-icons](https://gitlab.com/catamphetamine/country-flag-icons) (MIT).

## Development

Needs Node.js 22.18 or newer.

```sh
npm install
npm run dev        # http://127.0.0.1:8105
npm run check      # types
npm test           # calculations
npm run build      # finished site in build/, with the list of third-party licenses
npm run preview    # serves the finished site, with offline mode
npm run places     # updates the list of places, see scripts/places.mjs
```

Every push to `main` is checked and published to GitHub Pages. The finished site runs under any address, at
the root of a domain or in a folder.

## License

[Apache-2.0](LICENSE) for the source code. Icon, logo and photo are excluded, see [NOTICE](NOTICE).
