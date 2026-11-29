# Decisions and assumptions

What the build follows, what it assumed, and what still needs the founder or counsel. Every decision in the product
documents is still marked **Pending** (not signed off); the build uses the recommended option unless noted.

Sources: `kidsapp-main/final/src/pip-logic-requirements.md` §1.1 (D1–D20), `pip-labs-requirements.md` §1.2 (Labs
D1–D16), `kidsapp-main/docs/CURRICULUM.md` (P1–P12, C1–C7), [HANDOFF.md](../HANDOFF.md) (A1–A9).

Status key: **Built** as recommended · **Partly** built · **Differs** from the recommendation · **Not built**.

## App decisions D1–D20 (Sprouts, Builders, app)

| # | Decision (recommended) | As built | Where |
|---|---|---|---|
| D1 | Three divisions in one app; age suggests a start, skill decides | Built | `content/path.ts`, `content/index.ts` (`suggestedStart`) |
| D2 | Free: no paywall or purchases | Built (no payment code) | |
| D3 | T1 (path + Sprouts weeks 1–4), then v1 = 24 Sprouts weeks, then Builders by section, then Labs | **Differs**: all 96 weeks (576 lessons) were drafted in one build; the Sprouts path was played end to end first. Builders and Labs are unreviewed drafts | [STATUS.md](STATUS.md) |
| D4 | No live AI for any age; cards and pre-written answers | Built: no network code at all | `content/stories.ts`, `promptLab`, `factCheck` |
| D5 | Teach Pip learns from the child's **drawings**, ≥ 3 examples per basket | **Partly**: Teach Pip uses preset picture examples (3 per basket) through the classifier engine. No drawing canvas | `lessons/TeachPip.tsx` |
| D6 | Guided apple bias lab (9 red + 1 green) | **Partly**: `teachPip` mode `bias` trains on 3 red apples + 3 not-apples, tests a green apple, then a second round adds green apples | `lessons/TeachPip.tsx` |
| D7 | "Pip is fooled by the tomato" | Built (`teachPip` mode `tomato`) | Sprouts w8, w19 |
| D8 | Static offline web app (Vite + React), no server | Built | [ARCHITECTURE.md](ARCHITECTURE.md) |
| D9 | Book optional; scanning never unlocks content | Built in the sense that nothing is locked; scanning and colouring pages are **not built** | `engines/regionFill.ts` unused |
| D10 | Checkpoint per 12-week section; answers for grown-ups; no score | Built (3 / 5 / 7 questions) | `content/checkpoints.ts`, `screens/Checkpoint.tsx` |
| D11 | Parent lock: two-digit × one-digit, never spoken, 3 tries | Built (30 s wait after 3 misses) | `engines/parentGate.ts`, `screens/ParentLock.tsx` |
| D12 | English first; ready for translation | **Partly**: English only; copy lives in content files and component strings, no translation files (FR-52) | |
| D13 | Path map of weekly stops; 6 lessons a week | Built (Labs too) | `screens/PathMap.tsx`, `content/validate.ts` |
| D14 | Free pace; optional "one new lesson a day" | Built | `pathEngine.canStartNewLesson` |
| D15 | Collections that only grow; no streaks for 3–10 | Built (Garden, Workshop) | `data/collections.ts` |
| D16 | Up to 6 nameless avatar profiles **[COUNSEL]** | Built | `data/store.ts` |
| D17 | Age range suggests a start; placement check; test out (Builders) or mark a section done (Sprouts) | **Partly**: age range, placement and "mark a section done" (offered for every division) are built; "Show what you know" test-out is not | `screens/Placement.tsx`, `screens/ParentArea.tsx` |
| D18 | Practice pockets, optional, never block | Built | `pathEngine.practicePockets`, `screens/PracticePocket.tsx` |
| D19 | Bridge week, graduation project, final checkpoint, calm ceremony, new look, certificate with a blank name line | Built | `screens/Graduation.tsx`, `ui/Certificate.tsx` |
| D20 | Maze solver in Builders B2 weeks 19–23 | Built (weeks 19–23 incl. Pip's BFS helper in w22 and the buggy maze bot in w23) | `content/builders/w19.ts`–`w23.ts`, `lessons/maze.ts` |

## Labs decisions (pip-labs-requirements §1.2)

| # | Decision (recommended) | As built |
|---|---|---|
| D1 | Start Labs after Builders is complete | **Differs**: drafted in the same build |
| D2 | Free | Built |
| D3 | 36 weeks: L1 Lab Starter, L2 Lab Maker, L3 Lab Pro | Built |
| D4 | Closed sandbox chatbot for every age | Built (`promptLab`, `factCheck`, `tokenLab`, `sillinessDial` with τ values) |
| D5 | Train on device; small bundled image model [VERIFY] | **Differs**: `trainModel` uses k-nearest (k = 3) on authored feature vectors; no image model, camera or drawings |
| D6 | Own Python subset ("Pip's Python") | Built (`lessons/pylite`, 71 tests; all 55 `codeLab` starters run in it) |
| D7 | No accounts for children or teachers | Built |
| D8 | Classroom: local class code + project files **[COUNSEL]** | **Not built** (FR-26–28) |
| D9 | Part of the one web app | Built |
| D10 | No analytics | Built |
| D11 | Same characters in an older style; never AI | Built (`Character look='labs'`: taller, goggles, tool belt; drawn shapes) |
| D12 | Weekly streak, 2 free freezes per section, Labs path only, calm reset copy, grown-up off switch **[COUNSEL: default for 11–12]** | Built; default OFF for 11–12 pending counsel (see below) |
| D13 | L3 content for 13–15 (model cards, fairness audit, prompt evaluation, AI and jobs, privacy by design, AI rules, capstone, portfolio) **[COUNSEL]** | Built as draft content; portfolio export built |
| D14 | Maze solver in Builders; Labs code starts with editable Python | Built (editable Python from Labs week 1) |
| D15 | "Show what you know" test-out every Labs week (FR-40) | **Not built** |
| D16 | Microphone in Labs only | Not used anywhere (no microphone or camera in the build) |

## Build assumptions A1–A9 (from HANDOFF)

| # | Assumption |
|---|---|
| A1 | D1–D20 taken as recommended in pip-logic-requirements §1.1. Not signed off |
| A2 | No backend, server or database server: the privacy design (D4, D8, D16) rules it out. "Database" = IndexedDB on the device |
| A3 | Stack: Vite + React + TS + Tailwind v4 + Zustand. SPEC.md's Next.js and paywall are superseded |
| A4 | Scope: T1 first (Sprouts weeks 1–4), then more Sprouts weeks; Builders/Labs as titles only. **Overtaken**: Phase 2 authored all Builders and Labs weeks |
| A5 | Lesson text written by Claude from CURRICULUM §3/§10, a draft for the content team (C5/C7). Now applies to all 576 lessons |
| A6 | Audio: recorded computer voice (Kokoro-82M, Apache-2.0, rendered offline; voices `af_heart` and `af_bella` chosen by the founder on 2026-11-29 from an audition), with the device voice (`speechSynthesis`) as backup for lines that cannot be pre-recorded. The parent-lock question is never spoken or recorded |
| A7 | Art: emoji and simple inline SVG placeholders until an illustrator delivers. Characters are drawn shapes, never "AI" |
| A8 | Stories: a small set of pre-written stories (41) in content; the 768-story build-time pipeline is not run |
| A9 | React 18 (not 19) for stability; TypeScript 7 |

## Decisions made during the build

| Topic | Decision | Why / where |
|---|---|---|
| No backend | No server, accounts, sync or analytics; no `fetch` in `src/` | A2; [ARCHITECTURE.md](ARCHITECTURE.md#no-server-privacy-architecture) |
| Repeat for ages 3–6 | Sprouts Repeat ×2/×3 is authored as a `LOOP` of one arrow and **unrolled** into plain moves before running (engine band 3–6 allows only `MOVE`). Repeat only in S2; strips ≤ 4 items (S1) / ≤ 5 (S2) | Engine behaviour is frozen; `lessons/robot.ts`, `content/validate.ts` |
| Labs streak defaults | OFF for 11–12 and any age under 13 (or no age); ON for 13–15; the grown-up switch always wins | CURRICULUM §8 [COUNSEL C1]; `data/streak.ts` |
| Streak mechanics | Local Monday-start weeks; replays count; the week in progress never breaks a streak; freezes belong to the section of the latest Labs lesson and reset with a new section; a broken streak shows `restarted` (no number) until the next lesson, then 1 | `data/streak.ts` |
| Placement sets | `placementItemsFor(age)` selects items by id prefix (`PLACEMENT_PREFIX`); 3–4 has none; 5–6 uses S1 + S2 items; each age set 5–10 items over ≥ 3 strands. Pass = ≥ 75 % of a target stop's items right first time | `content/placement.ts`, `screens/Placement.tsx` |
| codeLab check conventions | `expectOutput` = whole stdout trimmed; `call` = printed output or `str`/`repr` of the value; `expectVar` = `str` or `repr`; robot lessons always check "Pip reaches the star" (`call: 'reach_goal'`); edit/debug starters must not already pass | `lessons/pylite/index.ts`, `content/validate.ts` |
| Labs lesson 6 | May be a `writeUp` reflection instead of a `talkCard` | `content/validate.ts` |
| Copy limits by division | Labels 5/5/12 words, intros 2/3/4 sentences, titles 5/5/8 words; "fail", "error", "perfect" allowed in Labs only | [CONTENT-GUIDE.md](CONTENT-GUIDE.md#copy-rules-by-division) |
| Practice pocket rules | "Most" = more than half of the latest answers per (section, strand); "full hint 3 times" = 3 results with hints on the same Fix it lesson; pocket = first 3 try/fix lessons of that strand in the section; done once each was replayed after the need appeared | `data/pathEngine.ts` |
| Division | Computed from a grown-up pin or the start stop, moved up by graduations after the pin; path statuses scoped per division | `data/division.ts` |
| Routing | In-memory router with no URLs; reload returns to "Who's playing?" | `nav.ts` |
| IndexedDB migrations | Additive only (v1 → v2 adds `savedWork`); backup v2 still imports v1 files; import always creates a new profile id | `data/db.ts`, `data/store.ts` |
| Portfolio | Projects only; personal-looking keys scrubbed at any depth | `data/collections.ts` `scrubPersonal` |
| Saved work | Never overwritten; an identical repeat save is skipped | `data/store.ts` |
| Voice default | Auto-play for Sprouts; on tap for Builders and Labs; set when the age range or division changes | `store.autoVoiceDefault` |
| Reduced motion | Profile toggle defaults off; the device setting is read live and OR-ed with it. Either one puts `.pip-reduce` on `<html>`, which stops every CSS animation | `ui/hooks.ts`, `App.tsx`, `index.css` |
| Sound effects | Synthesised with Web Audio (no audio files, offline). Soft, never a buzzer (DESIGN §4.3): a miss is a quiet two-note "hmm". A set per division (Sprouts bubbly, Builders wooden clicks, Labs quiet); the grown-up area uses the quiet set. Grown-up switch `settings.sounds` (absent = on) | `ui/sound.ts` |
| Read-aloud | Best on-device English voice (works offline); rate/pitch per division (Sprouts 0.86/1.12, Builders 0.94/1.05, Labs 1.0/1.0) × grown-up speed (0.82 / 1 / 1.15). Words light up as they are read (voice word events, or a timed estimate when a voice sends none); the host next to the bubble moves its mouth | `ui/speech.ts`, `ui/SpokenText.tsx` |
| Motion in lessons | Changed from "no motion in lessons": hosts blink and talk; motion marks feedback only (right = bounce + a few sparkles, look again = small wiggle, Pip hops per step). Lesson end: chime, plant grows, "+1" at the basket, slow sparkles drawn behind text. Still no flashing and no confetti storm. Screen changes spring in (Sprouts), slide (Builders) or fade quickly (Labs) | `ui/ui.css` "Motion system", `ui/Sparkles.tsx` |
| "Tap here" hand | Sprouts and Builders: after 7 s without a tap, a pointing hand appears on the glowing path stop and the Next lesson card. Not in Labs | `ui/motion.ts` `useIdle` |
| Wind-down timer | Options Off / 15 / 30 / 45 / 60 min, default 30 for new profiles, as FR-49. Older profiles set to 10 or 20 keep that value and still see it as an option | `screens/ParentArea.tsx`, `data/store.ts` |
| Touch targets | 64 / 56 / 48 px CSS for Sprouts / Builders / Labs (Labs requirement says ≥ 44 pt [VERIFY]) | `index.css` |
| AI-made pictures | Any `ai-*` picture id always shows an "AI-made" badge | `ui/Picture.tsx` |
| Teach Pip / trainModel data | Preset pictures and authored feature vectors instead of drawings or photos | D5 / Labs D5 above |

## Open items for the founder or counsel

### Counsel

| # | Question | Affects |
|---|---|---|
| C1 | Is the Labs weekly streak acceptable (UK Children's Code, EU DSA Art. 28, Apple rules)? Default for 11–12? | `data/streak.ts` default; Labs D12 |
| C2 | Do nameless on-device avatar profiles and an on-device age range keep the no-personal-data position? | D16, NFR-06 |
| C3 | App Store Kids Category age band for a 3–15 app [VERIFY] | Native listing (not started) |
| C4 | Anything to change for 13–15 (outside COPPA, inside UK Children's Code and GDPR Art. 8)? | Labs D13, L3 content |
| Labs D8 | Does a local class code plus exported files stay outside COPPA collection rules? | Classroom mode (not built) |
| Labs §6.1 | Under what conditions could a live model ever be offered? | D4 (no live AI today) |

### VERIFY items still open

| Item | Source |
|---|---|
| Camera light off right after a photo on iPadOS (no camera used yet) | NFR-05 |
| Train + guess within 100 ms; 60 fps path scroll with 96 stops on a base iPad | NFR-08, NFR-09 |
| Size and speed of a bundled image model; sound models in iPad Safari | Labs D5, §5 |
| Touch target minimum for 11–15 (44 pt) | Labs NFR |
| Rights-cleared "Real or AI-made?" items (current `ai-*` pictures are emoji placeholders) | Labs FR-24, app Q3 |
| Python subset covers what intro courses use | Labs §6 risk |
| App Store Kids age bands | C3 |

### Founder and content

| Item | Notes |
|---|---|
| Content review of all 576 draft lessons | Written by Claude (A5). Needs a teacher review per division (C5, C7, Q9). Questions raised during the build: Sprouts week 2 tagged Data (feeds the S1 Data pocket) — intended? Sprouts week 13 Try it has no Repeat button — intended? `writeUp` in Builders weeks 32/36 needs a reading-level review |
| Story and answer-bank review | FR-36 / Labs FR-20 require a reviewer sign-off per story and answer; there is no sign-off field yet |
| Art | Emoji placeholders for 384 picture ids; characters are simple drawn shapes; Labs dark mode keeps ink-outlined characters |
| Audio | Computer voice recorded (A6), not yet reviewed by ear line by line; a human voice actor is still an option (Q2) |
| Real-iPad test | Safari / Home Screen install, offline, storage persistence, WebKit run, accessibility audit (M4) |
| Business model, languages, book mapping | Q1, Q8, Q6 |
