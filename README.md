# Helioporeo

A world clock that shows the sun: one bar per place with night, twilight, golden hour and daylight, so
you see at a glance when people in several time zones are awake and at work.

**[Open the web app](https://rphki.github.io/helioporeo-web/)**: nothing to install, free, no account. You
can add it to your home screen, and it works offline.

> **Early stage.** You can plan appointments with your time zone and three groups of example places so far.
> Places of your own and sharing follow step by step.

## Keyboard

| Key | What it does |
| --- | --- |
| ← → | Half an hour earlier or later |
| Shift + ← → | Previous or next day |
| Page ↑ Page ↓ | Previous or next month |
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
npm run dev        # http://127.0.0.1:8105/helioporeo-web/
npm run check      # types
npm test           # calculations
npm run build      # finished site in build/, with the list of third-party licenses
npm run preview    # serves the finished site, with offline mode
```

Every push to `main` is checked and published to GitHub Pages.

## License

[Apache-2.0](LICENSE) for the source code. Icon, logo and photo are excluded, see [NOTICE](NOTICE).
