# Pip & Logic web app — Context handoff

**Read this first if you are picking this up in a new session or account.**

## Where things are
- The app is `app/` inside the workspace (no node_modules checked in). To resume: `cd app && npm install && npm run dev`.
  (Earlier sessions worked in `/home/claude/pip-app/` and synced to `/mnt/project-files/kidsapp-main/app/` with a script
  that has since been removed.)
- Plan and status: `SPRINTS.md`. Contracts between workstreams: `src/contracts.ts`.
- Source docs (read-only): `docs/CURRICULUM.md` (source of truth for the path), `final/src/pip-logic-requirements.md`,
  `final/src/pip-logic-design.md`, `stakeholder/mockups/pip-logic-sprouts-builders/index.html` (visual reference).

## Architecture (requirements §5)
Static offline web app. No server, no accounts, no analytics, no network calls at runtime.
- `src/engines/` tested prototype engines (do not change behaviour; 78 tests)
- `src/content/` the path as typed data, validated by zod at build/test time
- `src/data/` on-device data layer: IndexedDB (idb) + Zustand store + pure path engine. This is the "backend/database".
- `src/lessons/` activity components, one per `Activity['type']`, via `registry.ts`
- `src/screens/` + `src/ui/` screens, UI kit, picture registry, characters
- `src/nav.ts` in-memory router; `src/App.tsx` screen switch

## Assumptions (decisions D1–D20 are still "Pending"; we built on the recommended defaults)
- A1 D1–D20 taken as recommended in `final/src/pip-logic-requirements.md` §1.1. Not signed off.
- A2 No backend/server/database server: the privacy design (D4, D8, D16) rules it out. "Database" = IndexedDB on the device.
- A3 Stack: Vite + React + TS + Tailwind v4 + Zustand (SPEC.md's Next.js and paywall are superseded).
- A4 Scope tonight: T1 first (Sprouts weeks 1–4), then more Sprouts weeks. Builders/Labs weeks exist as titles only (fog).
- A5 Lesson text for weeks 1–4 written by Claude from CURRICULUM §3/§10 — draft for the content team (C5/C7).
- A6 Audio: device voice (speechSynthesis) until recorded audio exists. Parent-lock question is never spoken.
- A7 Art: emoji + simple inline SVG placeholders until an illustrator delivers. Characters are drawn shapes, never "AI".
- A8 Stories: a small set of pre-written stories in content; the 768-story build-time pipeline is not run.
- A9 React 18 (not 19) for stability; TypeScript 7.

## Log
- 2026-11-29 04:50Z Sprint 0 done (scaffold, contracts, engines). Sprint 1 started with 4 parallel workstreams.
- 2026-11-29 ~05:10Z Data layer done (src/data: db.ts, pathEngine.ts, store.ts; 37 tests). Notes for integration:
  lessonStatus takes optional 5th arg `all` to return 'fog'; callers skip canStartNewLesson for replays (lesson already done);
  WeeklySummary lacks practice-pocket field (pockets not in T1).
- ~05:20Z Content S1 done: weeks 1–12 authored (72 lessons), 96 week stubs, 8 placement items, 6 checkpoint Qs, 41 stories; `npx tsx scripts/validate-content.ts` passes.
- ~05:20Z Lessons done: 11 activity components + RobotBoard + registry (10 tests). Repeat blocks are unrolled for ages 3–6 (engine allows MOVE only for that band) — decision: keep.
- ~05:20Z Contract: added Activity types 'weatherCount' and 'sillinessDial' for Sprouts S2. Content agent #2 authoring weeks 13–24; lessons agent adding the 2 components.
- ~05:35Z Lessons: WeatherCount + SillinessDial built and registered; robotWatch hides the goal star. 12 lesson tests.
- ~05:50Z Screens + UI kit done (12 screens, Picture registry ~300 ids, characters, celebration). Integration check: `tsc` 0 errors, `vitest` 12 files / 127 tests pass, `vite build` OK with service worker (35 precached files, ~835 KB).
  Known gaps: no practice-pocket side stops or graduation ceremony data yet; plant flight uses fixed offset; emoji art placeholders.
- ~06:15Z Content S2 done: Sprouts weeks 13–24 authored → full Sprouts path, 24 weeks / 144 lessons; validator passes (Repeat only in S2, unrolled like the Fix screen).
- 2026-11-29 ~05:15Z Sprint 5 (integrator polish): Playwright playthrough of all 144 Sprouts lessons (weeks 1–24) at 1180×820 + 820×1180,
  both checkpoints, a practice pocket, graduation and the certificate: 0 failures, 0 overflow, 0 ❓ pictures, 0 console errors, no child target <64px.
  Fixes: S2 final checkpoint was unreachable (gate only shown for kind 'checkpoint'; now also 'graduation' weeks); picture `question` was ❓
  (looked like the broken fallback; now 🤔); Bubble speaker 60→64px, top-bar Grown-ups 52→64px; added `tropical-fish`, `shark`, `wrench`, `hammer`, `toolbox`.
  New: graduation moment (screens/Graduation.tsx, route `graduation`) after the graduation week's last lesson; `Character look='sprouts'|'builders'|'labs'`
  (Pip's look follows graduation on path/week/pocket screens); printable certificate in ParentArea (avatar, blank name line, division, date; `window.print` +
  `@media print` in index.css). Practice pockets: `pathEngine.practicePockets(results, checkpointAnswers, all, questions)` (+ `lessonStrand`, `graduation`),
  side stop under the section checkpoint on the path map, card in WeekStop, screens/PracticePocket.tsx (route `pocket`), grown-up summary card.
  Reduced motion: profile default is now `false`; the device setting is read live by useReducedMotion (OR the toggle); ParentArea switch shows when the iPad forces it.
  **Contract changes (additive):** `PracticePocket` type; `PathEngine.practicePockets` (4th arg `questions` = content.checkpoints, needed to map answers to strand);
  Route `{name:'pocket'}`, `{name:'graduation'}`, and optional `returnTo` on `{name:'lesson'}`.
  Checks: `tsc` 0 errors, `vitest` 14 files / 145 tests, `vite build` OK (35 precached, ~880 KB), content validator OK.
  Pocket rule decisions: "most" = more than half of the latest answers per (section, strand); "full hint 3 times" = 3 results with hintsUsed>0 on the same
  Fix it lesson; pocket = first 3 try/fix lessons of that strand in the section; it is `done` (hidden) once each was replayed after the need appeared.
- ~06:30Z Sprint 5 done: all 144 Sprouts lessons played end to end headless (0 failures), graduation + printable certificate, practice pockets, reduced motion follows device.
  Verified by integrator: tsc 0 errors, vitest 14 files / 145 tests pass, content validator passes, vite build OK. Built app copied to kidsapp-main/app-build/.
  NEXT (when Leo asks): test & validation pass on a real iPad / WebKit, axe-core accessibility audit, content review of the 144 draft lessons, recorded audio, real art. Then Builders B1 (weeks 1–12) — needs new activity types (turns, IF/ELSE, sliders).
  Content questions: week 2 tagged Data (feeds S1 Data pocket) — intended? w13 Try it has no Repeat button — intended?
- ~06:40Z Published private preview: https://claude.ai/artifact/3WytJe3qQrc4D1ePts9Z2d (republish from dist/index.html with all dist files).
- 05:25Z Phase 2 started: Builders + Labs. Contracts extended (see SPRINTS.md Phase 2). Commit 'Sprouts complete' is the rollback point (local git in working copy only).
- 2026-11-29 ~06:05Z Content infra (Sprint 6): zod schemas for all 11 new Activity types + teachPip edge/showPercent + dial dialLabels (tsc drift check passes); build.ts adds fwd/left/right/loop/ifWall/maze/blockCount (documented at top); validator is division-aware (COPY_LIMITS: labels 5/5/12 words, intro 2/3/4 sentences, titles 5/5/8; banned everywhere genius/Pip thinks/magic/wrong!, plus fail/error/perfect for Sprouts+Builders; deep scan of all copy incl. placement/checkpoints), Labs lesson 6 may be talkCard or writeUp, rules for blockCode/codeLab/trainModel/chartLab/promptLab/factCheck/spinner/trendLine/tokenLab; codeLab starter checks use src/lessons/pylite when it exports runChecks or run (skipped with a WARN until then). Placement: 24 new items (6 each for 7-8, 9-10, 11-12, 13-15) + `placementItemsFor(age)` export (ids prefixed by age set; Placement screen should use it). Checkpoints: B1–B3 ×5, L1–L3 ×7 (42 total). Validator OK at 36 authored weeks.
- 05:28Z Content B3 done (builders w25–36, 72 lessons). Python starters to be verified once pylite lands (Sprint 7). writeUp used in Builders w32/w36 — reading-level review.
- 05:28Z Content infra done (schemas, division copy limits, 32 placement items via placementItemsFor(age), 42 checkpoint Qs). Content L2 done (labs w13–24); Python checked in CPython, re-check with pylite in Sprint 7.
- 05:29Z Content B1 done (builders w01–12). Wanted pictures: jam, traffic-light, sensor, stairs, ai-picture (asked platform).
- 05:29Z Content B2 done (builders w13–24); all puzzles independently checked. Validator: 96 weeks / 576 lessons at that moment (labs L1/L3 pending).
- 05:30Z Content L3 done (labs w25–36 incl. graduation); no named laws, balanced AI-and-jobs copy.
- 05:30Z Content L1 done → ALL 96 weeks / 576 lessons authored; validator passes (pylite starter checks pending).
- 2026-11-29 ~05:35Z Lessons-B done: BlockCode (relative blocks, Repeat/IF bodies, fix/watch, Python code view with running line, BFS helper compare), Spinner, TrendLine, TrainModel (k-NN k=3, matrix, balance nudge, saveWork), ChartLab (build/spotTrick/meanMedian/scatter), PromptLab (closed sandbox), FactCheck; TeachPip 'edge'; SillinessDial named/value labels; RobotBoard facing/maze/routes props (Sprouts default unchanged); helpers maze.ts, knn.ts, bkit.tsx. registry imports CodeLab/TokenLab/Rubric/WriteUp from lessonsL. src/lessons/builders.test.tsx 29 tests.
- 2026-11-29 ~05:38Z Lessons-L (Sprint 6) done: src/lessons/pylite/ (Pip's Python: tokenizer with INDENT/DEDENT, parser, tree-walking evaluator, 10k step / 100 depth / 2k output limits, friendly 'Line N:' errors, robot API recorded as a flat engine Program, blocksFromPython/pythonFromBlocks, runChecks + contentCheckRunner for validate.ts), CodeLab/TokenLab/Rubric/WriteUp + shared LabKit.tsx (graph paper, light + .labs-dark tokens). Check convention: expectOutput = whole stdout trimmed; call = printed output OR str/repr of the return value; expectVar = str or repr; robot lessons always check 'Pip reaches the star' (call 'reach_goal' is the same check). writeUp saveWork data = {fields:[{id,label,text}], checklist:[{item,checked}]}; code saveWork data = {code, output, mode}. Tests: pylite 71, labs.test.tsx 15. Found builders-w34 'try' read lesson calling step() without a robot level (told contentB3).
- 05:38Z Lessons-B and Lessons-L done (pylite interpreter: 71 tests; all 55 codeLab starters run). tsc 0 errors; validator passes with all 96 weeks. Waiting on platform.
- 2026-11-29 ~05:45Z Platform (Sprint 6) done: data + screens + UI kit now serve all three divisions.
  **Data:** IndexedDB v2 (additive `upgrade(db, oldVersion)`; v1 devices keep everything; `blocking` closes the old connection) with a `savedWork`
  store; `saveWork` (skips identical repeats, never overwrites), `exportPortfolio` (Lab Log + saved work + Word Book; no id/animal/colour/age/settings;
  personal-looking keys scrubbed), `labsStreak()`, `moveToDivision`. Backup file v2 carries `savedWork` + Labs settings; v1 files still import.
  New pure modules: `data/streak.ts` (CURRICULUM §8: local Mon-start weeks with ≥1 Labs lesson, 2 free freezes per section + grown-up extras,
  used automatically; broken → current 0 + `restarted` until the next lesson; default OFF for 11–12 (C1) and any age <13, ON for 13–15; switch wins),
  `data/division.ts` (division = pinned/start division, moved up by graduations after the pin; division-scoped week status/current stop),
  `data/collections.ts` (12 machine parts, `partFor`, Workshop, machine modules, Lab Log, `scrubPersonal`). `setAgeRange` sets autoVoice
  (on for Sprouts, off for Builders/Labs) and clears a division pin.
  **UI:** `<html data-division>` (set by App.tsx on child screens only) drives text/target sizes via CSS vars (--pip-text 20/18/17, --pip-tap 64/56/48)
  used by Button/Bubble/TopBar; `.labs-dark` re-tokens the palette (pip-labs-design §4 dark values); Labs screens use graph paper, Builders the
  path uses a pegboard. PathMap renders the profile's division (Builders parts on done stops, Labs ✓ teal), fog unchanged, calm "Coming up /
  Been there / Earlier on the path" strip; Labs top bar: streak chip (flask + "N weeks" + ❄ tokens, "New streak" when restarted, no numbers
  going down, no red) + light/dark toggle; restarted copy card in the aside. New screens Workshop (pegboard, Pip's machine, link to the Garden
  "view from the Workshop") and LabLog (entries newest first, saved work viewable, "Export portfolio" behind the parent lock → parent tab 'lab').
  Garden after graduation = "The view from the Workshop". Celebration: plant / machine part / Lab Log. Character look 'labs' (taller teal body,
  goggles, tool belt). Graduation copy builders → "You're in the Lab now! Pip got a tool belt." Certificate generalised (ui/Certificate.tsx).
  Checkpoint copy per division (3 picture / 5 / 6–8 questions). Placement uses `placementItemsFor(ageRange)`; suggestFromPlacement unchanged
  (handles back-to-B1 for 9–10, L2/L3 for 13–15). LessonPlayer passes `division` (the lesson's own) and `saveWork` (adds lessonId). ParentArea:
  division move per child, new "Lab (11–15)" tab (streak switch with counsel note, + freezes, theme, portfolio export, saved work view), privacy copy kept.
  Picture ids added for content (parts, lab things, ai-* with an "AI-made" badge, jam, traffic-light, sensor, stairs, maze, spinner, thermometer,
  puddle, helper-path, compass, equal, ruler, lemonade).
  **Contract changes (additive, plus one fix):** `division`/`saveWork` were inside ProfileSettings by mistake → moved to ActivityProps;
  ProfileSettings `labsExtraFreezes`, `pinnedDivision`, `pinnedAt`; StreakState `restarted?`, `freezesTotal?`; AppState `moveToDivision`;
  Route `{name:'workshop'}`, `{name:'lablog'}`, `{name:'parent', tab?}`.
  Checks: tsc 0 errors; `vitest run src/data src/ui` 6 files / 92 tests (new: data/platform.test.ts 26, ui/platform.test.tsx 11); full vitest
  19 files / 297 tests; vite build OK. practicePockets real-content test now scoped to Sprouts sections (B/L checkpoints have several Qs per strand).
  Screenshots (Builders 7–8, Labs 13–15 light/dark/restarted, Workshop, Lab Log, parent Lab tab, graduation, checkpoint, placement):
  /tmp/claude-0/-home-claude/abe68d8a-c387-5456-a42c-9db4ab7710d8/scratchpad/platform/*.png (scratch, not durable).
  Open: "Show what you know" weekly challenge (FR-40) and classroom mode (FR-26–28) not built; Labs dark mode keeps ink-outlined character art.
- 05:54Z Sprint 8 docs written: README.md, docs/ARCHITECTURE.md, CONTENT-GUIDE.md, USER-GUIDE.md, CURRICULUM-MAP.md (+ docs/tools/curriculum-map.ts), DECISIONS-AND-ASSUMPTIONS.md, STATUS.md.
- 2026-11-29 ~06:08Z **Sprint 7 (integrator) done: all 432 Builders + Labs lessons played end to end** in headless Chromium through the real UI
  (profiles 7–8 and 13–15 created in NewProfile, parent-lock answer read from the DOM, timer set Off in the grown-up area), at 1180×820 and
  820×1180: **432/432 fully played, 0 partially driven, 0 failures, 0 console errors/warnings, 0 overflow, 0 ❓**, Builders child targets ≥56 px,
  Labs ≥44 px. Plus checkpoints B1–B3 and L1–L3 (all correct answers), placement for 9–10 (→ Builders w25) and 13–15 (→ Labs w25), Builders →
  Labs graduation (path switches to Labs, Lab Log carries Builders write-ups), Labs graduation, Lab Log + portfolio export (download checked:
  59 saved works, 95 log entries, no profile id/animal/colour/age), Labs streak chip light + dark (Labs weeks 19–36 played in the dark lab).
  Driver: scratchpad/play2/ (dump2.ts plans: blockCode build = BFS paths compressed into Repeat blocks incl. "loop past the goal", fix = BFS
  over the UI's own edits (replace/remove/times/append, ≤3); watch = engine end cell; codeLab edit/debug = 29 hand-written reference fixes
  (scratchpad/play2/fixes.json) + 8 robot fixes generated as BFS → pythonFromBlocks, typed into the editor and Run until every check is green).
  **Fixes:** Labs dark mode: character outlines follow `--color-ink` (light in `.labs-dark`), faces/details on light fills stay dark (ui/Characters
  INK/FACE, lessons/kit PipFigure board token had invisible eyes); Home/Lock/Speaker icons use ink/sheet tokens; ChartLab bar value labels were
  black on the dark chart (SVG text now `fill=var(--color-ink)`), chart plot areas use `--color-paper`. Monospace: bundled `@fontsource/jetbrains-mono`
  (latin 400/700, offline-precached); `--font-mono` in index.css @theme, LabKit `--lab-mono` uses it (Builders code view + Lab Log too).
  Targets: BlockCode "Add to main", Repeat header and IF then/else labels → division target (were 44/52); TrainModel "Take out", ChartLab
  "Take one off", FactCheck "Hear the fact card" → division target (were 44); LabKit buttons/speak/question choices and WriteUp/Rubric checkbox rows use
  `--lab-tap = max(48px, --pip-tap)` so Builders' read-only Python and write-ups get 56 px; Placement "Skip the check" sm→md. FactCheck question
  glyph ❓→🤔 (looked like the broken-picture fallback). TokenLab "1 tokens/1 words" pluralised.
  **Content:** labs-w17-try trendLine had °C numbers in `tempF` (showed −9 °C lemonade days) → converted to °F (59…81, predict 86 = 30 °C, line
  predicts 39 ≈ "close to 40"); validator now rejects tempF outside 32–115. labs-w03-try intro said "Python on the right … drag blocks" → matches
  the layout (Python above, tap blocks).
  **Coordinator items:** FR-49 wind-down timer Off/15/30/45/60, default 30 for new profiles (contract: `timerMinutes` adds 45 | 60 additively; 10/20
  kept valid for old profiles and still shown when selected); `navigator.storage.persist()` asked once after the first profile (guarded,
  `requestPersistentStorage()` in data/store.ts, +1 test); `npm run build` = validate-content → tsc → vite build; code split via rolldown
  `codeSplitting.groups` (vendor / content-sprouts / -builders / -labs / content / lessons): main chunk 1,004 kB → 132 kB, largest 236 kB, all
  chunks precached (offline reload checked with the built app: SW active, app renders offline, JetBrains Mono loads).
  Checks: tsc 0 errors; vitest 19 files / 298 tests; content validator OK; `npm run build` OK (47 precached entries, 1,496 KiB).
  Open (not fixed): the lesson screen shows the intro bubble AND the activity prompt (two instructions) for every Builders/Labs lesson — design call;
  a few Lab Log titles repeat the week name ("Capstone 3: fix and reflect: Write what changed"); Builders still has no streak by design; a
  graduated 7–8 profile replaying Builders lessons gets Labs-size targets (html data-division follows the profile, not the lesson).
- 06:11Z Sprint 7 verified by integrator (298 tests, build w/ validator OK). docs/STATUS.md + USER-GUIDE refreshed. App preview republished (v2).
- 06:13Z Build report published: https://claude.ai/artifact/Av9EsUR9aTuoeGqENoKJkY (source docs/build-report.html). Phase 2 complete; next = test & validation pass when Leo asks.
- 2026-11-29 **Validation + bug-fix pass** (clean `npm install`, Node 22.22): validator OK (96 weeks / 576 lessons), tsc 0 errors,
  vitest 19 files / 298 → **301** tests, `npm run build` OK (47 precached). Fixes, each with a regression test:
  (1) `<html data-division>` now follows the lesson's or checkpoint's own division (`routeDivision` in App.tsx), so a graduated
  child replaying an earlier division's lessons gets that division's text and target sizes (and no Labs dark theme on Builders lessons);
  (2) `recordCheckpointAnswer` no longer adds an answer to another child's in-memory list when the profile switched mid-write;
  (3) FactCheck: fact-card lines ending in ':' (source names, e.g. labs-w20) are headings without a ✓;
  (4) Lab Log project titles use ' · ' between week and lesson ("Capstone 3: fix and reflect · Show the new version").
  Clean-up: removed byte-identical copies (root copies of the app docs, `prototype/` = `src/engines/`, the unpacked
  Google Sites kit and its zip outside the Final Pack, unreferenced mockup `screens/` PNGs = `final/img/`), the stale
  `app-build/` (rebuild with `npm run build` → `dist/`) and `scripts/sync-to-project.sh`. Moved to
  `~/Downloads/kidsapp-main-2-removed-2026-11-29/`, not deleted. `npm audit`: 4 moderate, build-time only (workbox-build glob).
- 2026-11-29 **Engagement pass: sound, read-aloud and motion** (all within DESIGN §4.3: no buzzer, no flashing, no confetti
  storm; reduced motion stops everything). New: `ui/sound.ts` (Web Audio synth, 17 sounds × 3 division sets, grown-up switch),
  `ui/speech.ts` rewrite (best local voice, per-division rate/pitch, voice speed, word-boundary state + timed fallback,
  `html.pip-speaking`), `ui/SpokenText.tsx` (word highlighting), `ui/Sparkles.tsx`, `ui/motion.ts`, ui.css "Motion system".
  Wired centrally: App (tap sound for every button, route enter animation, `.pip-reduce`), Feedback/LabNote (tone sounds +
  bounce/wiggle/sparkles), Bubble/Prompt/notes (read-along), Characters (blink, breathe, talk, cheer hop), RobotBoard (step
  notes, hops, bump, star spin), Celebration (chime, grow, land "+1", rising sparkles behind text), WordCard (letters drop
  in), PathMap (Pip on the current stop, stop pop-in, fog puff, idle "tap here" hand), WeekStop (hand on Next), Graduation
  (fanfare), Who's playing ("Hi, Blue Fox!"), Word Book, Scene/Story pages, Sort/Sequence/TeachPip/Weather/Spinner/Dial/
  TrainModel/ChartLab action sounds. Settings (additive, optional): `sounds`, `voiceSpeed`; ParentArea "Voice, sound and
  motion" card with "Hear Pip". Checks: tsc 0, vitest 20 files / 316 (new ui/engagement.test.tsx 15), build OK (47 precached);
  headless Chrome walkthrough (Sprouts, Builders, Labs, reduced motion): no console errors, screenshots reviewed.
  Not done: listening test on a real iPad (volume balance, Safari voices, word events), sound designer review.

