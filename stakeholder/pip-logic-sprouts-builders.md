# Pip & Logic (app, Pip Sprouts 3–6 and Pip Builders 6–10): stakeholder concurrence

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** draft for sign-off
**Sources:** `docs/CURRICULUM.md` (learning path), `final/src/pip-logic-requirements.md` and `pip-logic-design.md` v2, `docs/SPEC.md` v2, `docs/DESIGN.md` v2, `prototype/src`. Where this document differs from the SPEC or DESIGN, **this document and CURRICULUM.md win** (founder decisions, 29 Nov 2026).

## 1. Summary & decisions for sign-off

- Pip & Logic is now **one** free, offline iPad web app with **one learning path in three divisions**: **Pip Sprouts** (3–6), **Pip Builders** (6–10) and **Pip Labs** (11–15). Labs has its own concurrence document (`stakeholder/pip-labs-11-15.md`).
- Children follow a week-by-week path map; every week has the same 6 lessons, and children graduate from one division to the next.
- v1 has no accounts, no payments, no cloud AI and no data leaving the device. All "AI" runs on the iPad.
- Build order: **T1** test build (path + Sprouts weeks 1–4) → v1 launch (all 24 Sprouts weeks) → Builders one section at a time → Labs.
- We ask stakeholders to approve the 20 decisions below so the build can start at M0. D13–D20 are new in v2; D1, D3 and D10 have changed.

| # | Decision | Recommendation | Approve? |
|---|---|---|---|
| D1 | Ages | **Three divisions in one app:** Sprouts 3–6 (sections Little 3–4, Big 5–6), Builders 6–10 (Starter, Maker, Senior), Labs 11–15. Age only suggests a start; skill decides. | [ ] |
| D2 | Price | Completely free: no paywall, subscriptions or purchases in v1 | [ ] |
| D3 | Scope and order | **T1** test build (path plus Sprouts weeks 1–4), then **v1 launch = the full Sprouts path (24 weeks)**, then Builders one section at a time (36 weeks), then Labs | [ ] |
| D4 | Live AI | None for any age: card prompts and pre-written, human-reviewed stories and answers only | [ ] |
| D5 | Teach Pip | Pip learns on the iPad from the child's drawings; at least 3 examples per basket | [ ] |
| D6 | Guided bias lab | Keep the built-in apple lab (9 red + 1 green) as the guided version | [ ] |
| D7 | Tomato lesson | Accept "Pip is fooled by the tomato": sure is not the same as right | [ ] |
| D8 | Tech | Static offline web app (Vite + React); no server needed in v1 | [ ] |
| D9 | Book | Optional: every activity works by drawing in the app; scanning never unlocks content | [ ] |
| D10 | Checkpoints | A checkpoint at the end of every 12-week section. Answers are kept on the iPad for grown-ups; no score, stars or "wrong" sound shown to the child | [ ] |
| D11 | Parent lock | Random two-digit × one-digit sum, never read aloud, 3 tries | [ ] |
| D12 | Language | English first; ready for translation from day one | [ ] |
| D13 | Path | A path map of weekly stops: 24 weeks (Sprouts) and 36 weeks (Builders), in 12-week sections. Every week has the same 6 lessons (Word, Watch Pip, Try it, Fix it, Mini project, Unplugged + talk card). | [ ] |
| D14 | Pacing | Free pace; a week is a content unit, not a calendar lock. Optional grown-up setting: "one new lesson a day". | [ ] |
| D15 | Motivation | A collection that only grows: **Pip's Garden** (Sprouts) and **Pip's Workshop** (Builders). **No streaks**, hearts, XP, leaderboards or notifications for ages 3–10. (Labs has a weekly streak; see the Labs document.) | [ ] |
| D16 | Profiles | Up to 6 nameless avatar profiles per iPad (animal + colour); no names, birthdates or photos **[COUNSEL]** | [ ] |
| D17 | Placement | A grown-up's age range suggests a start; an optional placement check can move the child; children can test out of weeks (Builders) or a grown-up can mark a section done (Sprouts) | [ ] |
| D18 | Practice pockets | 2–3 short extra lessons appear where a child struggles; optional, and they never block the path | [ ] |
| D19 | Graduation | Bridge week, graduation project, final checkpoint, calm ceremony, Pip's new look, printable certificate with a blank name line | [ ] |
| D20 | Maze solver | Moves from Pip Labs into **Builders section 2 (weeks 19–23)**, after the coding basics and prompt weeks | [ ] |

## 2. Product scope

| In scope (T1 → v1 → Builders) | Later | Never |
|---|---|---|
| Path map, weekly stops, sections, checkpoints, graduation | Labs division (own document) | Child accounts, names, photos or any child personal data |
| Nameless avatar profiles, age range, placement check | Sync between devices (other than backup files) | Open chat or free typing for children |
| Weekly pattern of 6 lessons; Word Book | Image generation (Magic Fog) | Ads, analytics or tracking |
| Pip's Garden and Pip's Workshop (collections that only grow) | Translation lab, multilingual dictionary | **Streaks**, hearts, XP, leaderboards, loot, push notifications, guilt messages (ages 3–10) |
| Code: arrows → Repeat → turns, IF/ELSE, loops → read-only Python, variables, functions | More than 2 baskets per Teach Pip activity | Content locked behind buying a book or scanning a code |
| Maze solver (Builders B2) | Online AI, live story generation | Microphone or speech recognition |
| Teach Pip, apple bias lab, confidence meter, edge cases | Native App Store app | Drawings or scans sent off the iPad |
| On-device 2-class model (Builders B3; drawing or camera) | Languages beyond English | Characters presented as thinking or feeling AI |
| Weather counts, probability spinner, lemonade trend line, surveys and charts | Bundled image model [VERIFY size and speed] | |
| Picture story cards, 4-card story recipe, Silliness dial (pre-written, reviewed stories) | | |
| Prompt cards with a reviewed answer bank; "check the answer" | | |
| Tomato, Real or AI-made? (Builders), Ask a grown-up, fairness and privacy cards | | |
| Talk card every week; read-aloud audio for every child-facing word | | |
| Parent area behind a math lock: weekly summary, pacing, start, timer, backup, delete | | |
| Works offline; storage on the iPad only | | |

## 3. Learning design

The full week-by-week path (96 weeks, words of the week, placement table, graduation) is in `docs/CURRICULUM.md` §10.

### 3.1 Three divisions, four strands

| | Pip Sprouts (3–6) | Pip Builders (6–10) | Pip Labs (11–15) |
|---|---|---|---|
| Path | 24 weeks · Little Sprouts (3–4), Big Sprouts (5–6) | 36 weeks · Starter (6–7), Maker (7–9), Senior (9–10) | 36 weeks · Starter (11–12), Maker (12–14), Pro (13–15) |
| Lesson length | 3–5 min | 5–8 min | 10–15 min |
| **Code** | Arrows, First/Next/Last, Repeat ×2/×3 | Turns, IF/ELSE, loops, debugging, **maze solver**, read-only Python | Editable Python, functions, lists, games |
| **Data & learning** | Sorting, Teach Pip, apple bias lab, weather counts | Confidence %, edge cases, spinner, trend line, 2-class model, charts | 3–4-class models, confusion matrix, misleading charts, fairness audit |
| **AI language** | Picture story cards, 4-card recipe, Silliness dial | Prompts as instructions, checking made-up answers, next-word machine | Tokens, temperature, prompt context and evaluation |
| **AI & me** | Pip can be wrong, Ask a grown-up | Real or AI-made?, fairness, privacy | Responsibility, AI and jobs, privacy by design, AI rules |
| Collection | Pip's Garden | Pip's Workshop | Lab Log + weekly streak |

The four strands repeat in every division, each time in more depth. That's what makes graduation a step up rather than a fresh start.

### 3.2 The weekly pattern

Every week, in every division, has the same six lessons:

| # | Lesson | What the child does | Sprouts week 4 "First, next, last" | Builders week 4 "If there's a wall" |
|---|---|---|---|---|
| 1 | Word of the week | Hears and sees one new word; it goes into the Word Book | "Step" | "Condition" |
| 2 | Watch Pip | Watches Pip and predicts what happens | Where will Pip stop after 3 arrows? | Will Pip turn at the wall? |
| 3 | Try it | Does it with full hints | Put 3 arrows in order | Add IF wall → turn |
| 4 | Fix it | Finds and fixes Pip's planted mistake | Swap the wrong arrow | Fix the IF that turns the wrong way |
| 5 | Mini project | Makes something small | A path to Pip's garden | A traffic-light robot |
| 6 | Unplugged + talk card | Paper activity and a grown-up question | "What do you do first, next, last when you brush your teeth?" | "What rule keeps you safe at a road?" |

Rules for every lesson: each logic colour has a shape (◆ IF, ▶ move, ↻ loop, ● start, ✕ bug). Mistakes get calm words ("Let's try again"), never alarms. The app says "the computer found a pattern", never "Pip thinks". Coding ideas start from real life (recipes, brushing teeth, traffic lights) before the screen.

### 3.3 Where the original three units went

| Original unit (v1.0) | Sprouts | Builders |
|---|---|---|
| 1. Rules | S1 weeks 3–4 (arrows, strips); S2 weeks 13–15 (code, loops, everyday algorithms) | B1 weeks 1–6 (turns, IF/ELSE, loops); B2 weeks 13–14, 19–23 (debugging, maze solver) |
| 2. Teach Pip | S1 weeks 5–7 (sorting, teach apples); S2 weeks 17–18 (two kinds, apple bias lab) | B1 weeks 7–8 (confidence %, edge cases); B3 weeks 27–28 (a real 2-class model) |
| 3. AI can be wrong | S1 weeks 8, 10 (tomato, Ask a grown-up); S2 week 19 (sure is not right) | B1 week 9 (Real or AI-made?); B2 week 16 (check the answer) |

### 3.4 The guided apple bias lab (Sprouts week 18)

| Test item | Trained on red apples only | Trained on red + green apples |
|---|---|---|
| Red apple | Apple, ≈98% | Apple, ≈98% |
| Green apple | Not sure, ≈61% | Apple, ≈87% |
| Red ball | Not sure, ≈33% | Not an apple, ≈18% |
| Tomato | Apple, ≈97% (fooled) | Apple, ≈95% (still fooled) |
| Penguin | Not an apple, <1% | Not an apple, <1% |

Two lessons on purpose: missing data causes bias (adding green apples fixes the green apple), and confident is not the same as correct (fair data does not fix the tomato). Numbers come from the tested prototype engine. Sprouts sees the 3-face meter; Builders (week 7–8) sees the % bar and the edge cases.


Rules for every lesson:
- Every logic colour has a shape glyph (◆ IF, ▶ move, ↻ loop, ● start, ✕ bug), on screen and in print.
- Mistakes get calm copy ("Let's try again"), never red alarms or sad characters.
- Copy says "the computer found a pattern", never "Pip knows" or "Pip thinks".
- Coding ideas start from real life (recipes, brushing teeth, traffic lights) before the screen.
- Week titles, words, talk-card and checkpoint wording are a draft for the content team.

## 4. User flow

| Step | What happens |
|---|---|
| 1. Pick an avatar | The child taps an animal and a colour. No name. |
| 2. Grown-up start | Behind the parent lock: age range, then the suggested start stop. Optional placement check. |
| 3. Path map | One stop glows: "next". Earlier stops show plants (Sprouts) or parts (Builders). |
| 4. A week's stop | Six lesson bubbles in order; finished ones are filled in. |
| 5. Lesson end | A short calm celebration; one plant or machine part is added to the collection. |
| 6. Section end | Checkpoint gate; practice pockets appear as small side stops if needed. |
| 7. Division end | Bridge week, graduation project, ceremony, certificate (grown-up), Pip's new look. |

Side paths: avatar → switch profile; Home → Parent gate → Parent area; wind-down timer → Rest screen at any point; Word Book and collection from the path map's top bar.

FLOW: Pick avatar -> Grown-up: age range -> Suggested start (optional placement check) -> Path map -> Week stop -> [Word -> Watch Pip -> Try it -> Fix it -> Mini project -> Unplugged + talk card] -> Collection grows -> next stop ...; Section end -> Checkpoint -> (struggling? -> Practice pocket) -> next section; Division end -> Bridge week -> Graduation project -> Ceremony -> next division

## 5. System requirements

55 requirements, 50 of them Must. "T1" marks what the first test build needs.

### 5.1 App, path and profiles

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-01 | Home is the **path map**: one stop per week, grouped in 12-week sections, with a checkpoint gate at each section end and a graduation stop at the end of each division. Stops not reached yet are shown as fog, never as a padlock or price. (T1) | Must | A new profile shows its start stop highlighted; no lock or price icon appears anywhere on the map |
| FR-02 | Up to 6 **nameless profiles**: the child picks an animal and a colour; there is no name, birthdate or photo field (T1) | Must | The profile schema rejects name and date fields; a 7th profile can't be added |
| FR-03 | Switch profile with one tap on the avatar; profile settings and deleting a profile sit behind the parent lock (T1) | Must | Switching keeps each profile's path, collection and Word Book separate |
| FR-04 | A grown-up picks an **age range** (3–4, 5–6, 7–8, 9–10, 11–12, 13–15) behind the lock; the app suggests the start stop from the table in CURRICULUM §6 (T1) | Must | Each age range highlights the suggested stop; the range is stored only on the iPad |
| FR-05 | Optional **placement check**: 6–10 voiced, interactive items across the four strands, about 5 minutes; it suggests a stop and the grown-up confirms (T1: Sprouts items) | Must | Scripted answers place a test profile at the expected stop; nothing moves without the grown-up confirming |
| FR-06 | Each stop has **6 lessons in a fixed order**: Word of the week, Watch Pip, Try it, Fix it, Mini project, Unplugged + talk card (T1) | Must | A content check fails the build if a week lacks any lesson type |
| FR-07 | **Free pace**: any open lesson can be done in any sitting. Optional grown-up setting "one new lesson a day" opens one new lesson per day; review lessons stay open (T1) | Must | With the setting on, a second new lesson on the same day shows "See you tomorrow!" calmly; with it off, all lessons in reached stops open |
| FR-08 | The Word of the week goes into the child's **Word Book**, which can be browsed any time, with a picture and audio for each word (T1) | Must | After week 1, "Robot" is in the Word Book with its audio |
| FR-09 | **Collections that only grow**: Pip's Garden (Sprouts) adds one plant and Pip's Workshop (Builders) adds one machine part per finished lesson. Nothing is ever removed, reset or counted down (T1: Garden) | Must | Pausing for any length of time and coming back removes nothing; no number on screen ever goes down |
| FR-10 | **Checkpoint** at the end of each section: 3 picture questions (Sprouts) or 5 (Builders); answers saved for grown-ups | Must | No score, stars or "wrong" sound; the answers appear in the parent area |
| FR-11 | **Practice pockets**: when a child misses most checkpoint questions on one strand, or needs the full hint 3 times in a week's Fix it lesson, 2–3 extra lessons for that skill appear as a side stop | Must | Scripted misses create the pocket; the main path stays open; a grown-up can skip it |
| FR-12 | **Testing out**: in Builders each week has a "Show what you know" challenge (that week's Mini project, without hints) that marks the week done; in Sprouts a grown-up can mark a section done | Should | Passing the challenge marks all 6 lessons done; skipped weeks stay open |
| FR-13 | **Graduation**: bridge week, graduation project, final checkpoint, a calm ceremony (a still picture with reduced motion on), and Pip's new look. The Word Book, projects and collection carry over to the next division. | Must | After graduating from Sprouts, the profile starts Builders week 1 with its Word Book and Garden intact |
| FR-14 | Printable **certificate** behind the parent lock, showing the avatar and a blank line for a grown-up to write the name by hand | Should | The certificate never asks for or prints a name |
| FR-15 | Interaction by section: Sprouts S1 single tap only; Sprouts S2 and Builders add drag with a tap-to-place alternative; Builders labels are 5 words or fewer | Must | Every S1 screen works with taps only |
| FR-16 | Every child-facing word has a read-aloud clip; Sprouts instructions play once automatically, Builders on tap (T1) | Must | A script finds no text without audio |

### 5.2 Code strand

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-17 | Sprouts: arrows, Go, step-by-step animation; First/Next/Last strips of up to 3 steps (S1); Repeat ×2/×3 (S2) (T1: arrows and strips) | Must | Ported `robotEngine.test.ts` passes |
| FR-18 | Builders: Step, Turn left/right, Repeat ×2–5, IF wall / ELSE, Stop; safety limit of 200 steps | Must | An endless loop stops with a calm message |
| FR-19 | The block where a run went wrong gets the ✕ mark (T1) | Must | A failing program highlights the first wrong block |
| FR-20 | Builders B2: block-to-code preview (Python-style, read-only); B3: Python view beside the blocks, read-only, with variables and functions | Must | Every block program has a matching Python view |
| FR-21 | **Maze solver** (Builders weeks 19–23): solve on paper first, block maze bot, the wall-follow rule with IF and loops, comparison with Pip's automatic helper (which sometimes picks a worse route), and "fix my buggy maze bot" with 2 planted bugs | Must | Each maze has a known shortest path; the helper's worse route is shown and explained |

### 5.3 Data & learning strand

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-22 | Teach Pip: drawing canvas with a few crayon colours, eraser, clear | Must | Works with finger and Apple Pencil |
| FR-23 | Two baskets per activity; preset pairs (apple / not apple, cat / fish) | Must | Each picture is saved to the chosen basket in IndexedDB |
| FR-24 | The "Teach Pip" button waits until each basket has 3+ examples | Must | With 2 in a basket it says "Draw 1 more" |
| FR-25 | Features: 16×16 grayscale shape + 8-bin hue histogram + fill ratio | Must | Unit test: the same input always gives the same vector |
| FR-26 | Classifier: k-NN, k=3, confidence = similarity-weighted vote | Must | Fixture drawings give pinned labels and confidences |
| FR-27 | Bias shows when examples are missing (only red apples, so a green apple fails) | Must | Red-only training gets the green apple wrong or unsure |
| FR-28 | Confidence meter: Sprouts = 3 faces; Builders = bar with % | Must | Visual check in both divisions |
| FR-29 | After a wrong guess, a calm hint suggests adding the missing kind | Should | The hint appears on wrong results only |
| FR-30 | The guided apple bias lab uses the tested prototype engine | Must | Ported `classifier.test.ts` passes |
| FR-31 | Scan: one photo, find the 4 corner marks, flatten and crop the drawing | Must | Scan tests pass; the camera turns off right after the photo |
| FR-32 | If the camera is refused: "Use a photo" or "Draw instead" | Must | Both work with the camera denied |
| FR-33 | Weather counts (Sprouts), probability spinner and lemonade trend line (Builders B2) use the tested stats and regression engines | Must | Ported `stats.test.ts` and `regression.test.ts` pass; a tie is shown as a tie |
| FR-34 | Builders B3: train a 2-class model on the iPad from drawings or camera photos of objects; show unbalanced vs balanced data; delete any sample; camera on only while collecting. No microphone. | Must | Training works offline; deleted samples are gone after reload |
| FR-35 | Builders B3: tally table to bar and picture charts; "Is this chart fair?" picture tricks, each with a fix | Must | Charts redraw from the table; each trick has a fix |

### 5.4 AI language strand

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-36 | Sprouts: picture story cards (S1) and a 4-card story recipe (S2); every story is pre-written and reviewed by a person (SPEC §6 build-time library) | Must | The build fails if any story lacks a reviewer sign-off |
| FR-37 | Sprouts S2: Silliness dial with 5 picture stops, no numbers | Must | Each stop changes the story's word choices |
| FR-38 | Builders: prompts built from cards only; clear vs vague card sets give weaker and better answers side by side, from a reviewed answer bank | Must | No text field feeds any model; every template has both versions |
| FR-39 | Builders: "Check the answer": a fluent but made-up answer and a fact card to check it | Must | The demo always reaches the "check it" step |
| FR-40 | Builders B3: next-word machine with a dial of named stops | Must | Low stop picks the top word; high stop spreads choices |

### 5.5 AI & me strand

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-41 | Tomato demo; "What clue could help Pip?" from Sprouts S2 | Must | The tomato is labelled apple; the clue extension shows from S2 |
| FR-42 | "Real or AI-made?" cards (Builders only), bundled, each with a reveal and a clue | Must | Hidden in Sprouts; every card has a recorded source |
| FR-43 | "Ask a grown-up" scenarios with 2–3 picture choices; the safe choice is praised | Must | Every scenario has one safe answer and a grown-up note |
| FR-44 | Builders fairness and privacy cards; answers saved on the iPad and deletable | Must | Answers survive reload and can be deleted |
| FR-45 | Talk card in every week's lesson 6, with read-aloud (T1) | Must | Every week ends on its card; text matches the book |

### 5.6 Parent area and data

| ID | Requirement | Priority | Acceptance test |
|---|---|---|---|
| FR-46 | Parent lock: two-digit × one-digit, number pad, never spoken, 3 tries (T1) | Must | Ported `parentGate.test.ts` passes; the speaker only says "Ask a grown-up to help" |
| FR-47 | Lock before: parent area, outside links, more time, delete data, profile settings, age range, certificate (T1) | Must | Each path shows the lock first |
| FR-48 | Parent area per profile: **weekly summary** (weeks done, words learned, practice pockets, checkpoint answers), pacing setting, start stop, move back a division (T1: summary and pacing) | Must | The summary matches what was done |
| FR-49 | Wind-down timer 15 / 30 (default) / 45 / 60 min / Off, shown as a sand timer (T1) | Must | At time-up the action finishes, then the rest screen shows |
| FR-50 | Delete one profile, or delete all data, after a confirm step (T1) | Must | Afterwards that profile, or all iPad storage, is empty |
| FR-51 | Add-to-Home-Screen guide and a request to keep storage (grown-ups) | Should | The guide shows until installed |
| FR-52 | All words come from translation files; none typed into code | Must | Lint rule fails on string literals in JSX |
| FR-53 | Progress, drawings and collections save automatically and survive a reload (T1) | Must | Close and reopen: everything is still there |
| FR-54 | Backup export and import (grown-ups), including moving one profile to another iPad | Should | A backup restores on a clean install |
| FR-55 | Path content (divisions, sections, weeks, lessons, words) comes from checked content files | Must | Adding a week needs no code change; Zod 4 content validation passes at build time |

## 6. Non-functional requirements

| ID | Area | Requirement | Measure |
|---|---|---|---|
| NFR-01 | Privacy | No child PII; no accounts; profiles are an avatar only | Data inventory shows only avatars, the age range, path progress, drawings, checkpoint answers, collections and settings, all on device |
| NFR-02 | Privacy | No request carries child data; no runtime AI calls | CSP `connect-src 'self'`; network log of a full session shows only same-origin static files |
| NFR-03 | Privacy | No third-party scripts, ads, analytics or trackers | Build check: zero external script origins |
| NFR-04 | Privacy | Scanned and drawn images never leave the device | Code review + network log during scan and train |
| NFR-05 | Privacy | Camera on only while capturing | Camera indicator off right after capture [VERIFY on iPadOS] |
| NFR-06 | Compliance | COPPA no-PI position incl. avatar profiles and the age range; Apple Kids 1.3 and 3.1.1 followed; Kids Category age band for a 3–15 app | Counsel sign-off [COUNSEL] [VERIFY]; checklist in M4 |
| NFR-07 | Offline | Every feature works in airplane mode after first load | Playwright WebKit run with network off passes |
| NFR-08 | Offline | Service worker precaches app shell, art and audio | Workbox manifest lists all assets; update prompt for grown-ups only |
| NFR-09 | Performance | Teaching and testing Pip feels instant; path map scrolls smoothly with 96 stops | Train + predict ≤100 ms on iPad A16 with 20 examples; 60 fps path scroll [VERIFY] |
| NFR-10 | Performance | Touch response | Visual feedback ≤100 ms after a tap [VERIFY on device] |
| NFR-11 | Performance | First-load size | Precache budget set in M0 [VERIFY figure] |
| NFR-12 | Accessibility | Contrast WCAG 2.x AA | ≥4.5:1 normal text, ≥3:1 large text and UI parts (DESIGN §4.4) |
| NFR-13 | Accessibility | Touch targets | ≥64 pt Sprouts, ≥56 pt Builders |
| NFR-14 | Accessibility | Colour is never the only cue | Every logic colour has a glyph; word labels and patterns in the apple lab |
| NFR-15 | Accessibility | Reduced motion respected | With the OS setting on, only still-step changes, including the graduation ceremony |
| NFR-16 | Accessibility | Pre-readers can use every Sprouts screen | Audio + icons on every instruction; usability test with 3–5-year-olds in T1 |
| NFR-17 | Safety | No free text, no chat, no ungated external links | Code review; automated test on every outbound link |
| NFR-18 | Safety | Calm design for ages 3–10: no streaks, daily counters, hearts, XP, leaderboards, countdowns, guilt copy, red alarms or notifications (the Labs weekly streak is specified in the Labs document) | Copy review against the DESIGN §10 calm-copy table; no notification permission requested |
| NFR-19 | Compatibility | iPad Safari landscape 1180×820 is primary | No scroll, clipping or overlap at 1180×820 |
| NFR-20 | Compatibility | Other iPad sizes | Checked at 1024×768 and 1366×1024; portrait folds to one column |
| NFR-21 | Compatibility | Browsers | Current and previous iPadOS Safari [VERIFY versions]; desktop Chrome/Edge secondary |
| NFR-22 | Storage | Data survives Safari's 7-day storage deletion | Home Screen install + `navigator.storage.persist()` + backup export |
| NFR-23 | i18n | A new language needs no code change | Pseudo-locale build renders all screens |
| NFR-24 | Content | Every week has all 6 lessons, audio, a talk card and a reviewed word | Zod 4 content check at build time |
| NFR-25 | Screen time | A Sprouts week fits about 20–30 minutes and a Builders week about 30–50 | Timed sessions in T1 and later tests |

## 7. Architecture & tech stack

**Components** (all client-side; hosting only serves static files)

| Component | Responsibility | Built with |
|---|---|---|
| App shell | Routing, path map, division looks, layout | React + TypeScript, Tailwind v4 `@theme` tokens |
| Path engine | Progress, placement suggestion, pacing, practice-pocket rules, checkpoints, graduation | Plain TypeScript, unit-tested |
| State store | Avatar profiles, age range, pacing, timer, settings | Zustand (`persist` → localStorage for settings) |
| Local data store | Drawings, training sets, checkpoint answers, collections, Word Book, backups | IndexedDB (`idb-keyval` or similar), keyed by a random local profile ID |
| Robot engine | Runs arrow / block programs deterministically | Ported `prototype/src/robotEngine.ts` |
| Drawing canvas | Finger / Pencil drawing, eraser, save as image | HTML canvas, `touch-action: none` |
| Scanner | One-frame capture, marker detection, warp, crop | `getUserMedia`, homography, small marker library [VERIFY licence] |
| Feature extractor | 16×16 grayscale + 8-bin hue histogram + fill ratio | Plain TypeScript, unit-tested |
| Teach-Pip classifier | k-NN (k=3), weighted-vote confidence | Plain TypeScript, unit-tested |
| Apple bias lab | Guided bias and tomato demos | Ported `prototype/src/classifier.ts` |
| Parent gate | Math-gate logic | Ported `prototype/src/parentGate.ts` |
| Content packs | Divisions, sections, weeks, lessons, words, talk cards, checkpoints, scenarios, Real-or-AI cards, stories, answer bank | Static JSON, validated with Zod 4 at build time |
| Stats, regression, temperature | Weather counts, spinner, lemonade stand, Silliness dial, next-word machine | Ported `prototype/src/stats.ts`, `regression.ts`, `temperature.ts` |
| 2-class model (Builders B3) | On-device training from drawings or photos | Shared with Pip Labs [VERIFY size/perf] |
| Audio player | One shared audio element, unlocked on first tap | Pre-recorded clips; speech synthesis as fallback only |
| i18n | String catalogues, language switch | Client-side i18n library [VERIFY choice] |
| Offline | Precache and updates | Workbox service worker (e.g. via `vite-plugin-pwa` [VERIFY]) |
| Tests | Unit, end-to-end, accessibility | Vitest, Playwright WebKit, axe-core |

**Decisions**

| Decision | Why | Alternative rejected |
|---|---|---|
| One app, one path, three divisions | Graduation is real; progress and the Word Book carry over; one codebase | Two or three separate apps |
| Path defined in content files | 96 weeks can be written and reviewed without code changes | Weeks hard-coded in screens |
| Static PWA built with Vite | No server in v1; simpler build, hosting and offline | Next.js 16 App Router (SPEC v2): server features unused, Serwist/Turbopack friction |
| No runtime AI | Child data stays on device; works offline; no per-child cost | Cloud LLM / image models (deferred, counsel-gated) |
| k-NN on simple features | Works from 3 examples, explainable, tiny, deterministic | Bundled embedding model (maybe later [VERIFY size/perf]); cloud vision API |
| Keep naive Bayes for the apple lab | Already built and tested; pinned results make the lesson repeatable | k-NN for the guided lab (results would vary with each drawing) |
| IndexedDB, local only; nameless profiles | No accounts, no PII | Cloud sync; named profiles |
| Zustand | Small, simple store | Redux |
| Workbox service worker | Mature precache and update handling | Hand-written service worker |
| Pre-recorded audio | Consistent voice for pre-readers | Device text-to-speech only (quality varies) |
| Free, no entitlements | Founder decision; removes paywall code and purchase paths | SPEC FR-1101–1106 licence and paywall |

## 8. Visual design

Style: "Warm Sketchbook & Tactile Crayon" (DESIGN.md §4): paper-like surfaces, black line art, calm feedback. Sprouts is brighter and "poppier"; Builders adds workshop details; Labs uses the maker-lab look. Division colours: Sprouts green, Builders blue, Labs teal.

**Palette** (hexes unchanged from DESIGN.md)

| Token | Fill hex | Text-safe hex | Meaning | Glyph |
|---|---|---|---|---|
| `paper` | #FCFBF7 | — | App background | — |
| `sheet` | #FFFFFF | — | Cards, drawing area | — |
| `ink` | #18181B | — | Text, borders, icons | — |
| `outline` | #000000 | — | Colouring line art | — |
| `crayon-green` | #22C55E | #15803D | Start, run, success | ● |
| `crayon-blue` | #2563EB | #1D4ED8 (optional) | Move / action | ▶ |
| `crayon-purple` | #9333EA | #7E22CE (optional) | Loop / repeat | ↻ |
| `crayon-amber` | #F59E0B | #B45309 | IF / decision; bias alert (⚖ icon) | ◆ |
| `crayon-coral` | #F43F5E | #BE123C | Bug / stop | ✕ |
| `crayon-teal` | #0D9488 | #0F766E | Sensors, confidence meter | — |

Rules: crayon fills get a 2 px `ink` border; ink text on green, amber, coral and teal fills; white text on blue and purple fills.

**Type:** Fredoka (titles, card labels) · Nunito (body, instructions, parent area), both self-hosted for offline. Body ≥20 px Little, ≥18 px Big; Little labels are icon + voice first.

**Characters** (human-drawn master art; never presented as AI; Pip's look changes at each graduation)

| Character | Who | Role |
|---|---|---|
| Pip | Friendly robot who makes mistakes and tries again. Sprouts: small and round. Builders: tools and a backpack. Labs: taller, with a tool belt. | Hosts the path, Watch Pip and Fix it |
| Logic | Calm cat who likes rules and asks "why?" | Explains IF, the apple bias lab and the Word of the week |
| Data Duck | Duck who counts | Hosts data weeks and the checkpoints |
| Byte Bunny | Playful rabbit | Hosts stories, Real or AI-made? and Ask a grown-up |

**Screens** (match the mockups)

| Screen | Purpose | Key elements |
|---|---|---|
| Avatar picker | Choose who is playing | Up to 6 animal avatars, "+" for a new one (grown-up), no names |
| Path map (home) | See where you are; start the next lesson | Winding path, glowing "next" stop, section gates, fog ahead, Word Book and collection buttons, small grown-up button |
| Week stop | Six lessons for the week | Six lesson bubbles in order, week title, word of the week |
| Lesson screens | Watch, try, fix, make | Rules lab, Teach Pip, data and story activities, one instruction strip, speaker icon |
| Lesson end | Celebrate effort | One new plant or part flies into the collection; "You found the pattern!" |
| Word Book | Review words | Picture cards with audio |
| Pip's Garden / Workshop | See the collection | Grows only; tap a plant or part to replay that lesson |
| Checkpoint | Gentle section check | 3 or 5 picture questions, no score |
| Practice pocket | Extra help | 2–3 small lessons, smaller steps, optional |
| Graduation | Move up | Ceremony, Pip's new look, "Ask a grown-up to print your certificate" |
| Talk card | Grown-up conversation | One question, tip, read-aloud, "We talked!" |
| Parent lock | Keep children out | Math question, number pad |
| Parent area | Grown-up controls | Profiles, age range and start, placement check, weekly summary, pacing, timer, certificate, backup, delete data |

**Calm feedback**

| Situation | Say | Never say |
|---|---|---|
| Program hits a wall | "Oops! Pip bumped the wall at step 3. Which arrow should change?" | "Wrong!" / buzzer sound |
| Pip guesses wrong | "Hmm, Pip only saw red apples. Let's show it some green ones!" | "Error" / red warning |
| Checkpoint miss | "Let's look again." | Scores, stars, "You lost" |
| Practice pocket appears | "Want to practise this with Pip?" | "You failed this part" |
| Lesson finished | "You found the pattern! A new flower grew." | "Perfect! You're a genius!" |
| Daily pacing limit reached | "That's today's new lesson. See you tomorrow! You can replay any lesson." | "Come back tomorrow or lose your progress!" |
| Coming back after a break | "Welcome back! Your garden is just as you left it." | "You missed 5 days!" |
| Graduation | "You're a Builder now! Pip got a new backpack." | "Level up! +500 XP" |
| Time is up | "Time to rest. Let's colour on paper!" | Countdown numbers |

## 9. Risks, open questions & milestones

**Risks**

| Risk | Impact | Mitigation |
|---|---|---|
| 3–5-year-olds can't find their way on the path map | Drop-off | Auto-play audio, one glowing "next" stop, T1 tests with families |
| Content volume: 60 weeks = 360 lessons for Sprouts and Builders | Delay | Content files and templates; ship Sprouts first, then Builders by section |
| Pip gives confusing guesses on children's drawings | Core lesson fails | Fixed drawing frame, tested sample drawings, preset pairs; test with real drawings |
| Story library and answer bank need human review | Delay | Build-time pipeline (SPEC §6); reviewer per release |
| Camera unreliable in Home Screen web apps on iPad | Scan fails | Photo picker and "Draw instead" are Must [VERIFY on current iPadOS] |
| Safari deletes stored progress | Lost work | Home Screen guide, keep-storage request, backup |
| One app for 3–15 doesn't fit one App Store Kids age band | Native launch blocked | Web app first; decide the native listing with counsel (CURRICULUM C3) |
| Profiles or the age range count as personal data | Legal | Nameless avatars, on-device only; counsel review |
| "Real or AI-made?" pictures confuse or mislead | Trust | Curated set, human review, source recorded per card, Builders only |
| Free app with no revenue | Sustainability | Business model is open question Q1; books sold separately |

**Open questions**

| # | Question | Owner | Needed by |
|---|---|---|---|
| Q1 | Business model (book sales, other) | Founder | Before public launch |
| Q2 | Audio: voice actor or reviewed computer voice | Founder | T1 |
| Q3 | Who makes and reviews the AI-made pictures; disclosure wording | Founder + legal | Builders B1 |
| Q4 | Which basket pairs ship for Teach Pip | Content | M2 |
| Q5 | Is a small bundled image model worth its size | Engineering | After M3 |
| Q6 | Book page to week mapping (one book per section?); corner-mark print spec | Content + print | M2 |
| Q7 | When to ship a native App Store app, and under which age band | Founder + counsel | After M4 |
| Q8 | Second language and timing | Founder | After M4 |
| Q9 | Who writes and reviews the week content (CURRICULUM C5, C7) | Founder + content | T1 |
| Q10 | Counsel review of avatar profiles and the age range (CURRICULUM C2) | Counsel | Before M4 |

**Milestones**

| ID | Milestone | Exit criteria |
|---|---|---|
| M0 | Repo bootstrap | Vite + React + TS + Tailwind v4 builds; CI runs Vitest; prototype engines ported, ported tests pass, `tsc` clean |
| M1 | Shell and foundations | Path map, path engine, avatar profiles, age range, placement (Sprouts items), Word Book, Pip's Garden, tokens, i18n, audio, IndexedDB store, parent gate, wind-down, service worker, CSP; offline E2E passes |
| **T1** | **First test build** | Sprouts weeks 1–4 (24 lessons) playable offline; tested with families of 3–6-year-olds, including the coder friend's 4–5-year-old (CURRICULUM §11) |
| M2 | Sprouts S1 | Weeks 5–12, checkpoint, practice pockets; T1 fixes applied |
| M3 | Sprouts S2 + graduation | Weeks 13–24, story library, Silliness dial, Sprouts graduation, certificate |
| M4 | v1 release hardening (Sprouts) | Accessibility audit (axe + manual), iPad 1180×820 device pass, privacy network audit, counsel sign-off [VERIFY], child usability test, launch checklist signed |
| M5 | Builders B1 | Weeks 1–12, Pip's Workshop, test-out challenges |
| M6 | Builders B2 | Weeks 13–24 incl. the maze solver, prompt and check-the-answer weeks |
| M7 | Builders B3 + graduation | Weeks 25–36, 2-class model, charts, read-only Python, Builders graduation |
