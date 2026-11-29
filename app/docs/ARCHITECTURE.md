# Architecture

How the Pip & Logic web app is built, and why. Paths are relative to this file.

## Contents

1. [No-server privacy architecture](#no-server-privacy-architecture)
2. [Module map](#module-map)
3. [Data flow](#data-flow)
4. [IndexedDB schema and migrations](#indexeddb-schema-and-migrations)
5. [State store](#state-store)
6. [Routing](#routing)
7. [Offline and the service worker](#offline-and-the-service-worker)
8. [Division awareness](#division-awareness)
9. [Pip's Python (pylite)](#pips-python-pylite)
10. [Engines](#engines)
11. [Sound, speech and motion](#sound-speech-and-motion)
12. [Testing strategy](#testing-strategy)

## No-server privacy architecture

The app is a static web app. There is no backend, no database server, no accounts, no analytics and no runtime
network calls (no `fetch`, `XMLHttpRequest`, `WebSocket` or `sendBeacon` anywhere in `src/`). Fonts are bundled
from `@fontsource`; there are no third-party scripts or CDNs.

Why:

| Requirement | Consequence |
|---|---|
| D4 / P11: no live AI for any age; closed sandbox | Every "AI" answer, story and prompt result is pre-written in `src/content/` |
| D8: static offline web app, no server in v1 | Hosting only serves files; nothing to run or secure |
| D16 / P9: nameless profiles, no child personal data | A profile is an animal + a colour + an age range; nothing identifies the child |
| NFR-01–04: no request carries child data | All state lives in IndexedDB on the device |
| NFR-07: works in airplane mode | A service worker precaches every built file |

What is stored, and where:

| Data | Where | Leaves the device? |
|---|---|---|
| Profiles (random id, animal, colour, age range, start stop, settings) | IndexedDB `profiles` | Only in a backup file a grown-up saves |
| Lesson results (lesson id, time, hints, attempts) | IndexedDB `results` | Backup file |
| Garden items, Word Book, checkpoint answers | IndexedDB `garden`, `wordbook`, `checkpointAnswers` | Backup file |
| Saved work (write-ups, code, models, charts) | IndexedDB `savedWork` | Backup file; portfolio file (scrubbed) |
| Last active profile | IndexedDB `meta` | No |

The parent-lock question is never spoken (`engines/parentGate.ts`; `ui/speech.ts` is never given it).

## Module map

```mermaid
flowchart LR
  subgraph Content["src/content (static data)"]
    path[path.ts<br/>96 weeks]
    weeks[sprouts/ builders/ labs/<br/>week files]
    extra[placement.ts<br/>checkpoints.ts<br/>stories.ts]
    val[schema.ts + validate.ts]
  end
  subgraph Data["src/data (on-device)"]
    store[store.ts<br/>Zustand]
    db[db.ts<br/>IndexedDB]
    pe[pathEngine.ts]
    div[division.ts]
    st[streak.ts]
    col[collections.ts]
  end
  subgraph UI["src/screens + src/ui"]
    app[App.tsx + nav.ts]
    screens[16 screens]
  end
  subgraph Lessons["src/lessons"]
    reg[registry.tsx]
    comps[24 activity components]
    py[pylite/]
  end
  eng[src/engines]
  contracts[src/contracts.ts]

  weeks --> path --> screens
  extra --> screens
  screens --> pe & div & st & col
  screens --> store --> db
  screens --> reg --> comps
  comps --> eng
  comps --> py --> eng
  val --> eng
  contracts -.types.-> Content & Data & UI & Lessons
```

| Module | Owns | Notes |
|---|---|---|
| [`src/contracts.ts`](../src/contracts.ts) | Every shared type: `Activity` union (24 types), `Week`, `Lesson`, `Profile`, `AppState`, `PathEngine`, `ActivityProps`, `Route` | Changed only additively; changes are logged in [HANDOFF.md](../HANDOFF.md) |
| [`src/content/`](../src/content/) | The path as typed data; zod schemas; validator; authoring helpers | Exports `content: ContentApi` from [`index.ts`](../src/content/index.ts). See [CONTENT-GUIDE.md](CONTENT-GUIDE.md) |
| [`src/data/db.ts`](../src/data/db.ts) | IndexedDB schema, open/upgrade, per-profile load/delete, wipe | Uses `idb` |
| [`src/data/store.ts`](../src/data/store.ts) | `useAppStore` (Zustand) implementing `AppState`; backup/import; portfolio export | Persists first, then updates memory |
| [`src/data/pathEngine.ts`](../src/data/pathEngine.ts) | Pure path rules: week/lesson status, current stop, pacing, weekly summary, plants, practice pockets, graduation | No React, no IndexedDB |
| [`src/data/division.ts`](../src/data/division.ts) | Which division a child is in; division-scoped status | Pure |
| [`src/data/streak.ts`](../src/data/streak.ts) | Labs weekly streak and freezes | Pure |
| [`src/data/collections.ts`](../src/data/collections.ts) | Workshop parts, machine modules, Lab Log, `scrubPersonal` | Pure; derived from existing records |
| [`src/engines/`](../src/engines/) | Prototype engines carried over with their tests | Behaviour is frozen (do not change) |
| [`src/lessons/`](../src/lessons/) | Activity components + `registry.tsx`; helpers `robot.ts`, `maze.ts`, `knn.ts`, `kit.tsx`, `bkit.tsx`, `LabKit.tsx` | `ActivityView` picks the component by `activity.type` |
| [`src/lessons/pylite/`](../src/lessons/pylite/) | Python-subset interpreter | See [below](#pips-python-pylite) |
| [`src/screens/`](../src/screens/) | 16 screens, one per route | Each reads nav + store itself |
| [`src/ui/`](../src/ui/) | Buttons, bubbles, top bar, characters, picture registry (`Picture.tsx`, 384 ids), certificate, speech, hooks | Emoji/SVG placeholder art |
| [`src/nav.ts`](../src/nav.ts), [`src/App.tsx`](../src/App.tsx) | Router and screen switch; sets `<html data-division>` | |

## Data flow

```mermaid
sequenceDiagram
  participant C as content (static)
  participant P as pathEngine / division
  participant S as Screen (PathMap, WeekStop)
  participant L as LessonPlayer + activity
  participant Z as useAppStore
  participant I as IndexedDB

  Z->>I: init(): load profiles, last profile, its records
  S->>C: allWeeks, getWeek, getLesson
  S->>P: weekStatus / divisionCurrentWeekId / practicePockets(profile, results, …)
  S-->>L: go({name:'lesson', lessonId})
  L->>P: canStartNewLesson (pacing, new lessons only)
  L->>L: ActivityView(activity) → onComplete({hintsUsed, attempts})
  L->>Z: completeLesson(result) / saveWork / recordCheckpointAnswer
  Z->>I: one transaction: results + garden (+ wordbook)
  Z-->>S: new state → path redraws (new plant / part / Lab Log entry)
```

1. **Content → path engine.** `content.allWeeks` is the flattened path (Sprouts 1–24, Builders 1–36, Labs 1–36).
   A week with `lessons: []` is "unbuilt" and drawn as fog (all 96 are authored now).
2. **Path engine → screens.** Screens call pure functions with `(profile, results, allWeeks)`. Statuses:
   week `done | current | open | fog | unbuilt`, lesson `done | next | open | fog`. Fog is never a padlock; every
   lesson in a reached stop can be opened (free pace).
3. **Screens → lessons.** `LessonPlayer` renders `ActivityView` with `ActivityProps` (`activity`, `host`,
   `onComplete`, `speak`, `reducedMotion`, `division`, `saveWork`).
4. **Lessons → store.** `completeLesson` records a result; on the first finish it also adds a garden item
   (`plantFor(lessonId)`, deterministic FNV-1a hash) and, for a Word lesson, the week's word to the Word Book.
   Replays add a result but no second plant (the garden key is `[profileId, lessonId]`).
5. **Store → IndexedDB.** Every action writes first, then updates memory. A write that finishes after the child
   switched profile is not applied to the new profile's in-memory state.

Collections are views over the same records: the Garden shows garden items of Sprouts lessons, the Workshop maps
Builders garden items to machine parts (`partFor`, 12 parts, modules of 12), and the Lab Log lists first-finished Labs
Mini projects plus every saved work entry, newest first.

## IndexedDB schema and migrations

Database `pip-and-logic`, version **2** ([`db.ts`](../src/data/db.ts)).

| Store | Key | Index | Value | Since |
|---|---|---|---|---|
| `profiles` | `id` (random UUID) | | `Profile` | v1 |
| `results` | auto-increment `id` | `profileId` | `LessonResult` + `profileId` | v1 |
| `garden` | `[profileId, lessonId]` | `profileId` | `GardenItem` + `profileId` | v1 |
| `wordbook` | `[profileId, text]` | `profileId` | `{profileId, text, addedAt}` | v1 |
| `checkpointAnswers` | auto-increment `id` | `profileId` | `{profileId, questionId, answer, correct, at}` | v1 |
| `savedWork` | auto-increment `id` | `profileId` | `SavedWork` | v2 |
| `meta` | out-of-line string | | e.g. `lastProfileId` | v1 |

Migration rules:

- `upgrade(db, oldVersion)` only **adds** stores (`if (oldVersion < 1) …; if (oldVersion < 2) …`). A v1 device keeps
  every profile, result and word when it upgrades.
- `blocking()` closes the old connection when a newer version opens in another tab; the next call reconnects.
- New profile fields are optional (`labsStreak?`, `labsTheme?`, `labsExtraFreezes?`, `pinnedDivision?`, `pinnedAt?`),
  so old records need no rewrite.
- To add v3: bump `DB_VERSION`, add an `if (oldVersion < 3)` block that creates stores or indexes, add the store to
  `ALL_STORES` (and `PROFILE_STORES` if it is per-profile), and extend the backup schema with an optional field.

Backup files (`BACKUP_VERSION = 2`) hold one profile and its records. Import validates with zod (unknown keys are
dropped), always assigns a fresh profile id (never overwrites), respects the 6-profile limit, and accepts v1 files.
The portfolio file (`PORTFOLIO_VERSION = 1`) holds the Lab Log, saved work and Word Book only: no id, animal,
colour, age or settings, and `scrubPersonal` drops keys that look personal (`name`, `email`, `phone`, `address`,
`birthday`, `dob`, `photo`, …) at any depth.

## State store

`useAppStore` ([`store.ts`](../src/data/store.ts)) implements `AppState` from the contracts.

| State | Meaning |
|---|---|
| `ready` | `init()` finished |
| `profiles`, `activeProfileId` | All profiles on the device (≤ 6), the current one |
| `results`, `garden`, `wordBook`, `checkpointAnswers`, `savedWork` | The active profile's records, hydrated on switch |
| `sessionStartedAt` | Start of the session for the wind-down timer |

| Action | Notes |
|---|---|
| `createProfile`, `deleteProfile`, `switchProfile` | Max 6; delete removes every per-profile record in one transaction |
| `setAgeRange` | Sets start stop from `content.suggestedStart(age)`, auto-voice (on for Sprouts only), clears a division pin |
| `setStartWeek`, `moveToDivision`, `markSectionDone` | Placement result, grown-up division move (pins the division), skip a section |
| `updateSettings` | Partial `ProfileSettings` |
| `completeLesson`, `recordCheckpointAnswer`, `saveWork` | `saveWork` skips an identical repeat and never overwrites an earlier version |
| `labsStreak()` | `StreakState` or `null` when off or the child is not in Labs |
| `exportBackup`, `importBackup`, `exportPortfolio`, `deleteAllData` | Files are JSON `Blob`s; the screen downloads them |

Time stamps come from a strictly increasing `stamp()` so two actions in the same millisecond keep their order.

## Routing

[`nav.ts`](../src/nav.ts) is a tiny in-memory router (a Zustand store with `route`, `history`, `go`, `back`,
`reset`). There are no URLs: a child cannot get lost through the address bar, and nothing depends on the server
serving deep links. A reload starts at the "Who's playing?" screen; the last profile is remembered in `meta`.

| Route | Screen | Behind the parent lock? |
|---|---|---|
| `who` | WhoIsPlaying (avatar picker) | No (switching is one tap) |
| `newProfile` | NewProfile (animal, colour, age, placement offer) | Yes |
| `placement` | Placement | Reached from NewProfile |
| `path` | PathMap | No |
| `week` | WeekStop | No |
| `lesson` (+ `returnTo`) | LessonPlayer | No |
| `checkpoint` | Checkpoint | No |
| `pocket` | PracticePocket | No |
| `graduation` | Graduation | No |
| `wordbook`, `garden`, `workshop`, `lablog` | Collections | No (portfolio export is) |
| `rest` | Rest (wind-down) | Leaving it is |
| `parentLock` (+ `then`) | ParentLock | — |
| `parent` (+ `tab`) | ParentArea: This week, Children, Settings, Lab (11–15), Data & privacy | Yes |

## Offline and the service worker

[`vite.config.ts`](../vite.config.ts) uses `vite-plugin-pwa` in `generateSW` mode:

- `globPatterns: ['**/*.{js,css,html,woff,woff2,svg,png,json,mp3}']`: every built file is precached (47 entries,
  ~1,500 KiB at the last build).
- `registerType: 'autoUpdate'`, `injectRegister: 'auto'`: the new version activates on the next open.
- Web app manifest: name "Pip & Logic", `display: standalone`, `orientation: any`, `icon.svg`.
- `base: './'`, so the build can be hosted at any path.

The content and engines are bundled into the JS, so there is nothing to fetch after the first load. Future recorded
audio placed in `public/audio/*.mp3` would be precached by the same pattern.

## Division awareness

A child's division is computed, not stored ([`division.ts`](../src/data/division.ts)):

1. Start from `settings.pinnedDivision` (set when a grown-up moves the child) or else the division of `startWeekId`.
2. Move up for each graduation finished after the pin (`pathEngine.graduation`).

Path statuses are computed inside one division (`scopedProfile`, `divisionWeekStatus`, `divisionCurrentWeekId`),
so a child who graduated from Sprouts gets the glowing stop in Builders week 1 even though `startWeekId` is in Sprouts.

The division then drives:

| Aspect | Sprouts | Builders | Labs |
|---|---|---|---|
| `<html data-division>` text size / touch target (CSS vars `--pip-text`, `--pip-tap`) | 20 px / 64 px | 18 px / 56 px | 17 px / 48 px CSS (`DIVISION_SCALE` says 44) |
| Which division sets it | The child's, except on a lesson or checkpoint screen, which use that content's own division (`routeDivision` in `App.tsx`) | | |
| Voice | Auto-plays | On tap | On tap |
| Robot code | Absolute arrows, Repeat ×2/×3 unrolled (engine band 3–6) | Relative blocks, LOOP ≤ 5, IF wall (band 7–8) | Python (pylite) with a blocks view |
| Collection | Garden | Workshop | Lab Log |
| Streak | Never | Never | Weekly, optional |
| Look | Sketchbook | Pegboard path | Graph paper; light/dark (`.labs-dark`) |
| Pip's look | `sprouts` | `builders` (after Sprouts graduation) | `labs` |
| Checkpoint | 3 picture questions | 5 | 6–8 (7 authored) |

`App.tsx` sets `data-division` only on child screens; grown-up screens (`who`, `newProfile`, `placement`,
`parentLock`, `parent`) keep the default look.

## Pip's Python (pylite)

[`src/lessons/pylite/`](../src/lessons/pylite/) is a from-scratch interpreter for a teaching subset of Python 3:
tokenizer (with INDENT/DEDENT) → parser (AST) → tree-walking evaluator. It does not use `eval`, the DOM or the network.

Supported:

| Area | Supported |
|---|---|
| Values | `int`, `float`, `str`, `bool`, `None`, lists, tuples, dicts, `range` |
| Operators | `+ - * / // % **`, chained comparisons, `and`/`or`/`not`, `in`/`not in`, `is`/`is not`, `a if c else b` |
| Statements | `if/elif/else`, `while`, `for … in`, `break`, `continue`, `pass`, `def` (defaults, keyword args, `return`, recursion), `global`, tuple unpacking, augmented assignment |
| Expressions | f-strings (`{x}`, `{expr}`, `{x:.2f}`), list comprehensions, indexing and slicing |
| Builtins | `print len str repr int float bool abs round range list tuple dict sum min max sorted reversed enumerate zip type isinstance chr ord`; `input()` exists but is switched off |
| Methods | Common list (`append extend insert pop remove index count reverse sort clear copy`), str (`upper lower strip split join replace startswith endswith find title capitalize isdigit isalpha …`) and dict (`get keys values items pop update copy clear`) methods |
| Robot API (when a level is given) | `step()`, `turn_left()`, `turn_right()`, `wall_ahead()`, `at_goal()`, plus `step_forward`, `obstacle_ahead`, `stop` |

Not supported (a calm "not in Pip's Python yet" message): `import`, `from`, `class`, `try/except/finally`, `with`,
`lambda`, `yield`, `raise`, `assert`, `async/await`, `nonlocal`, `del`, `as`, and attribute assignment (`a.b = 1`).

Limits and safety:

| Limit | Value |
|---|---|
| Statements per run | 10,000 (`DEFAULT_MAX_STEPS`) |
| Call depth | 100 |
| Output lines | 2,000 |
| Recorded steps for the step-through view | 2,000 |
| Sequence size | 100,000 items |
| Robot moves | 200 (robot engine `MAX_STEPS`) |

Every problem becomes a `PyError` with a line number and a calm sentence ("Line 3: Python expected ':' at the end of
the if line."). A JavaScript `RangeError` becomes "Your program went too deep…".

API ([`index.ts`](../src/lessons/pylite/index.ts)): `runPython(src, {robot, maxSteps, calls})`, `checkSyntax`,
`runChecks(code, checks, robot?)`, `contentCheckRunner` (used by the validator), `pythonFromBlocks`,
`blocksFromPython`. Robot calls are recorded as a flat engine `Program`, so `run(level, program, '7-8')` replays
them on the board.

Check conventions used by `codeLab` (see [CONTENT-GUIDE.md](CONTENT-GUIDE.md#the-24-activity-types)):
`expectOutput` = the whole stdout, trimmed; `call` = its printed output or the `str`/`repr` of its return value;
`expectVar` = `str` or `repr` of the global; robot lessons always check "Pip reaches the star" (`call: 'reach_goal'`).

## Engines

[`src/engines/`](../src/engines/) holds the tested prototype engines. They are pure and deterministic (randomness is
injected through `rng.ts`).

| Engine | Used by | What it does |
|---|---|---|
| `robotEngine.ts` | RobotWatch/Build/Fix, BlockCode, CodeLab, validator | Runs programs on a grid. Band 3–6: `MOVE` arrows only. Band 7–8: `STEP_FORWARD`, `TURN_LEFT/RIGHT`, `LOOP` (1–5), `IF_OBSTACLE`/else, `STOP`. 200-step limit; failure points at the block |
| `classifier.ts` | TeachPip | Naive Bayes over 4 features for the apple / bias / tomato labs; confidence %, 70 % threshold |
| `stats.ts` | WeatherCount, Spinner, validator | Tallies, mode (with ties), spins |
| `regression.ts` | TrendLine | Lemonade-stand linear fit in °F (°C is display only) |
| `temperature.ts` | SillinessDial, validator | `softmax(logits / τ)`, τ 0.1–1.5, five dial stops |
| `parentGate.ts` | ParentLock | Two-digit × one-digit question, 3 tries, never spoken |
| `regionFill.ts` | Not used by a screen yet | Colour-by-region fill for book pages |
| `schemas.ts` | Story cards, robot types | Zod models from the original SPEC (prompt-card enums, age bands) |

Lesson-side helpers: `lessons/knn.ts` (k-nearest, k = 3, for `trainModel` and its confusion matrix),
`lessons/maze.ts` (block tree editing, BFS shortest path for "Pip's helper", Python line map),
`lessons/robot.ts` (Sprouts strips: Repeat items expanded to MOVEs before running).

## Sound, speech and motion

Everything here is an enhancement: it is a no-op where the browser lacks the API, and nothing in it can stop a lesson.

| Module | What it does |
|---|---|
| [`ui/sound.ts`](../src/ui/sound.ts) | Sound effects synthesised with the Web Audio API (oscillators + filtered noise), so there are no audio files and it works offline. `play(name, arg?, delayMs?)` with 17 named sounds (`tap`, `success`, `tryAgain`, `step`, `bump`, `goal`, `celebrate`, `grow`, `land`, `graduate`, …). A set per division; volume falls with age. Same-sound repeats within ~120 ms are skipped (StrictMode, double taps). `unlockAudio()` runs on the first tap (iPad Safari needs a gesture) |
| [`ui/speech.ts`](../src/ui/speech.ts) | `speak(text)` (unchanged signature). Picks the best local English voice (`scoreVoice`), sets rate/pitch from the division and the grown-up's speed, and publishes `{ text, charIndex }` through `useSpeech()`. Word positions come from `onboundary`, or a timed estimate when the voice sends none. Toggles `<html class="pip-speaking">` |
| [`ui/SpokenText.tsx`](../src/ui/SpokenText.tsx) | Highlights the word being read when this text (or a text containing it) is spoken; plain text otherwise, so tests and screen readers see one string |
| [`ui/Sparkles.tsx`](../src/ui/Sparkles.tsx) | A few slow SVG pieces per division (petals, bolts, dots). `burst` for right answers, `rise` (drawn behind text) for lesson end and graduation. Nothing under reduced motion |
| [`ui/motion.ts`](../src/ui/motion.ts) | `useMotionOff`, `useDivisionAttr`, `useIdle(ms)` (the "tap here" hand) |
| [`ui/ui.css`](../src/ui/ui.css) "Motion system" | Keyframes and per-division timing variables (`--pip-screen-dur`, `--pip-pop-scale`, …): screen enter, list stagger, bounce, wiggle, blink, breathe, talk, hop, star spin, letter drop, path stop pop-in |

Wiring: `App.tsx` pushes the division and the profile's `sounds` / `voiceSpeed` into these modules, puts `.pip-reduce`
on `<html>` when motion is off, keys a `.pip-screen` wrapper per route (so each screen animates in once), and plays
`tap` for every button through one capture listener (`data-sound="off"` opts out). Feedback sounds are central:
`Feedback` (lessons/kit) and `LabNote` (LabKit) play by tone (`yay` → success, `oops` → tryAgain, `hint` → hint),
so most activities needed no changes. `RobotBoard` plays a rising note per step, a click per turn, a soft boing on a
bump and a tune at the star.

## Testing strategy

| Layer | How it is tested | Files (tests, measured 2026-11-29) |
|---|---|---|
| Engines | Unit tests carried over from the prototype | robotEngine 16, schemas 13, regionFill 10, stats 10, classifier 9, temperature 8, regression 7, parentGate 5 |
| Data | Store against `fake-indexeddb`; pure path rules; platform (streak, division, collections, backup v2, portfolio) | pathEngine 21, platform 26, store 18, practicePockets 14 |
| Lessons | Components in jsdom with Testing Library | builders 30, labs 15, lessons 9, registry 3 |
| pylite | Interpreter, errors, limits, blocks ↔ Python, check runner | 71 |
| UI | Platform UI, Sprint 5 screens, sound/speech/motion (fake Web Audio and speech) | ui/platform 12, ui/sprint5 4, ui/engagement 15 |
| Content | `npm run validate:content`: zod + structural + solvability + copy rules + runs every Python starter | 576 lessons |

Total: 20 files, 316 tests, all passing. Vitest runs in jsdom (`vite.config.ts` › `test`).

Content is also validated on import in dev mode (`import.meta.env.DEV` in `content/index.ts`), so a broken week
fails `npm run dev` loudly; that path skips the Python starter checks, which only the script runs.

Not automated yet: end-to-end runs on WebKit, an axe-core accessibility audit, a network-off test, and a real iPad
pass. All 576 lessons were played end to end headless with Playwright (Sprouts in Sprint 5, Builders and Labs in
Sprint 7; 0 failures); see
[STATUS.md](STATUS.md).
