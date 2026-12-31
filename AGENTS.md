# Guide for coding agents

| File | Read it when |
| --- | --- |
| [ARCHITECTURE.md](ARCHITECTURE.md) | You change code: code map and invariants. |
| [README.md](README.md) | You need setup or commands. |
| [change-specs/](change-specs/README.md) | You plan or build a larger change. One file `HW-NNNN-<topic>.md` each, `status` in the front matter: `proposed`, `accepted`, `implemented` or `rejected`. |

## Rules

- Work directly on `main` when the maintainer asks for a change. Every push to `main` goes online, so
  run `npm run check`, `npm test` and `npm run build` before.
- This repository is public. Nothing private or secret belongs in it.
- Language: docs and code comments are in English. Never hardcode UI text: add it to
  `src/lib/i18n/en.json` and translate it in the other eight files.
- Every calculation in `packages/` has a test, also for clock changes, the date line and polar regions.
- Import from `src/lib` as `#lib/<file with extension>`.
- Never add a dependency with an unapproved license, see `ACCEPTED` in `scripts/licenses.mjs`.
- GitHub Actions are pinned to commit SHAs.
- Keep README and ARCHITECTURE current. They describe the status quo, without history.

## Project status in `STATUS.md`

A repository can have a `STATUS.md` in its root. The maintainer's project dashboard shows its front
matter: `status` (`aktiv`, `stabil`, `ruht`, `inaktiv`), `notiz`, `naechster_schritt`, `wartet_auf`
(`raphael`, `agent`), `stand` (`YYYY-MM-DD`), all optional. If you change the project, check that it is still
true. Do not invent anything. `workbench.yaml` tells the same dashboard the start command and port.
