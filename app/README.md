# Pip & Logic (web app)

An offline iPad web app that teaches logic, code and AI literacy to children aged 3 to 15 on one learning path.

| Division | Ages | Sections | Weeks | Collection |
|---|---|---|---|---|
| Pip Sprouts | 3–6 | S1 Little Sprouts, S2 Big Sprouts | 24 | Pip's Garden |
| Pip Builders | 6–10 | B1, B2, B3 | 36 | Pip's Workshop |
| Pip Labs | 11–15 | L1, L2, L3 | 36 | Lab Log (+ optional weekly streak) |

96 weeks × 6 lessons = 576 lessons, all authored as typed data in [`src/content/`](src/content/).

The app has **no server, no accounts, no analytics and no network calls at runtime**. Everything a child does is
stored in IndexedDB on the device. Hosting only has to serve static files.

Stack: Vite 8, React 18, TypeScript 7, Tailwind CSS v4, Zustand, `idb` (IndexedDB), zod 4, vite-plugin-pwa (service worker).

## Quick start

Requires Node.js 20.19+ or 22.12+ (Vite 8) and npm. Measured with Node 22.23.

```bash
npm install
npm run dev               # dev server with hot reload (content is validated on import)
npm run build             # content validator + type-check (tsc) + production build into dist/
npm run preview           # serve dist/ locally to try the built app and service worker
npm test                  # vitest: engines, data layer, lessons, pylite, UI
npm run typecheck         # tsc only
npm run validate:content  # full content check, including running every Python starter
```

`npm run build` runs the content validator first and stops if the content is invalid.

Measured on 2026-11-29 with Node 22.22 after a clean `npm install`:

| Check | Result |
|---|---|
| `npm run validate:content` | 96 weeks, 576 lessons, 76 robot/blockCode activities solved, 32 placement items, 42 checkpoint questions, 41 stories, all picture ids registered: valid |
| `npx vitest run` | 20 test files, 316 tests, all passing |
| `tsc --noEmit` | 0 errors |
| `npm run build` | OK; service worker precaches 47 files (~1,500 KiB); code-split, main JS chunk 132 KB, largest chunk 236 KB |

`npm audit` reports 4 moderate advisories in `glob`/`minimatch` under `vite-plugin-pwa` → `workbox-build`. They are
build-time tooling only (nothing ships to the iPad); the offered fix is a breaking downgrade, so they are left for now.

## Deploying

The build is a folder of static files. `vite.config.ts` sets `base: './'`, so `dist/` works from any path.

1. `npm run build`
2. Upload the contents of `dist/` to any static host (S3/CloudFront, Netlify, GitHub Pages, nginx, a school web server).
3. Serve it over **HTTPS** (service workers do not register on plain HTTP, except on `localhost`).
4. On the iPad: open the URL in Safari once while online, then Share › Add to Home Screen. After the first load the
   service worker has every file and the app runs in airplane mode.

There is nothing to configure: no environment variables, API keys or database. Updates are picked up automatically
(`registerType: 'autoUpdate'`) the next time the app opens online. IndexedDB upgrades are additive, so an update keeps
every child's progress (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#indexeddb-schema-and-migrations)).

Safari can clear site data for web pages that are not added to the Home Screen. Tell families to add the app to the
Home Screen and to use the backup file (Parent area › Data & privacy).

## Testing and demos: open every week

Add `?unlock=all` to the URL (for example `http://localhost:5173/?unlock=all`). While it is on:

- every week is open on the path map (no fog), in every division,
- "one new lesson a day" and the session timer do not stop play,
- the strip under the path ("Demo · open") moves the child to Sprouts, Builders or Labs, so all 96 weeks can be
  reached from one profile,
- a "Demo mode" label shows on the path map.

The device remembers the setting, so reloads keep it. `?unlock=off` turns it off. It is stored as one
localStorage key (`pip.unlockAll`), not with any child's data, and progress is recorded as normal. An iPad Home Screen
app has its own storage: open the Home Screen app once with `?unlock=all` as well. Code: [`src/devFlags.ts`](src/devFlags.ts).

## Sharing a demo link (Cloudflare quick tunnel)

To show the app to someone outside your network without deploying it, use a temporary HTTPS link:

```bash
npm run build && npm run preview -- --port 4173        # terminal 1: the production build
cloudflared tunnel --url http://localhost:4173          # terminal 2: prints https://<random>.trycloudflare.com
```

Share `https://<random>.trycloudflare.com/?unlock=all`. The link works only while both commands run and the Mac is
awake, and it changes each time `cloudflared` starts. `vite.config.ts` allows `*.trycloudflare.com` hosts for this.
The link is HTTPS, so the service worker, Add to Home Screen and offline mode all work through it.

## Pip's recorded voice

Every sentence the app can read aloud is pre-recorded in two voices, **Pip (warm)** and **Pip (lively)**, in
`public/voice/<voice>/`. Pip (warm) is the default; the child switches with **Pip's voice: Warm / Lively** on the path
screen (saved per child). A text whose
sentences are all recorded plays from the files; anything else (a number or a child's answer in it, or a file not
reachable offline) is read by the device voice. **After changing lesson text, record the new lines**: see
[`scripts/voice/README.md`](scripts/voice/README.md). The test `src/ui/voice.test.ts` fails until every line has a file.

## Folder map

| Path | What is in it |
|---|---|
| [`src/contracts.ts`](src/contracts.ts) | Shared types: content model, 24 activity types, store API, path engine, routes |
| [`src/content/`](src/content/) | The learning path as data: `path.ts` (96 weeks), `sprouts/`, `builders/`, `labs/` week files, `placement.ts`, `checkpoints.ts`, `stories.ts`, zod `schema.ts`, `validate.ts`, authoring helpers `build.ts` |
| [`src/data/`](src/data/) | On-device data layer: IndexedDB (`db.ts`), Zustand store (`store.ts`), pure path rules (`pathEngine.ts`), Labs streak (`streak.ts`), division logic (`division.ts`), Garden/Workshop/Lab Log (`collections.ts`) |
| [`src/engines/`](src/engines/) | Tested prototype engines: robot, classifier, stats, regression, temperature, region fill, parent gate, schemas |
| [`src/lessons/`](src/lessons/) | One React component per activity type, wired in [`registry.tsx`](src/lessons/registry.tsx); [`pylite/`](src/lessons/pylite/) is the Python-subset interpreter |
| [`src/screens/`](src/screens/) | 16 screens (path map, week stop, lesson player, parent area, …) |
| [`src/ui/`](src/ui/) | UI kit: buttons, bubbles, characters, picture registry, certificate, speech, hooks |
| [`src/nav.ts`](src/nav.ts), [`src/App.tsx`](src/App.tsx) | In-memory router and screen switch |
| [`scripts/`](scripts/) | `validate-content.ts` (the full content check); `voice/` (recording script and renderer for Pip's voice) |
| [`public/voice/`](public/voice/) | Pip's recorded voice: one MP3 per sentence per voice, plus `keys.json` |
| [`docs/`](docs/) | This documentation |
| [`HANDOFF.md`](HANDOFF.md), [`SPRINTS.md`](SPRINTS.md) | Build log, assumptions and sprint plan |

## Read next

| Document | For |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Engineers: privacy architecture, modules, data flow, IndexedDB, routing, offline, pylite, tests |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | Content authors: writing a week, all 24 activity types, copy rules, the validator |
| [docs/USER-GUIDE.md](docs/USER-GUIDE.md) | Parents and teachers: set-up, profiles, the path, settings, backup, privacy |
| [docs/Pip-and-Logic-User-Manual.pdf](docs/Pip-and-Logic-User-Manual.pdf) | Illustrated manual for children and grown-ups (29 pages). Source: [docs/manual/manual.html](docs/manual/manual.html), rendered to PDF with Chrome |
| [docs/CURRICULUM-MAP.md](docs/CURRICULUM-MAP.md) | Generated table of all 96 weeks and the activity type of every lesson |
| [docs/DECISIONS-AND-ASSUMPTIONS.md](docs/DECISIONS-AND-ASSUMPTIONS.md) | What was decided, what was assumed, what still needs the founder or counsel |
| [docs/STATUS.md](docs/STATUS.md) | What is done, what is placeholder, known gaps, next steps |
| [docs/CURRICULUM-REVIEW.md](docs/CURRICULUM-REVIEW.md) | Content team: repetition, knowledge flow, active recall, and the "Why it matters for AI" lines |

Product source documents (one level up, read-only for the build): [`../docs/CURRICULUM.md`](../docs/CURRICULUM.md)
(source of truth for the path), [`../final/src/pip-logic-requirements.md`](../final/src/pip-logic-requirements.md),
[`../final/src/pip-labs-requirements.md`](../final/src/pip-labs-requirements.md).
