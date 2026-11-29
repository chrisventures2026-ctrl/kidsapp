---
title: "Pip & Logic — System Requirements (App, Pip Sprouts 3–6 and Pip Builders 6–10)"
subtitle: "Version 2.0 · 29 November 2026 · Draft for stakeholder sign-off"
---

# 1. Summary

Pip & Logic is now **one free, offline iPad app with one learning path in three divisions**: **Pip Sprouts** (ages 3–6), **Pip Builders** (ages 6–10) and **Pip Labs** (ages 11–15). Children move through a week-by-week path, a style familiar from language-learning apps, and graduate from one division to the next. This document covers the **app, the path, Sprouts and Builders**. Labs has its own document, *Pip Labs (Ages 11–15) — Division Requirements*. v1 has no accounts, no payments and no cloud AI, and no data leaves the device.

The learning path itself (week titles, words of the week, placement and graduation rules) is defined in *Learning Path & Curriculum* (`docs/CURRICULUM.md`). This document turns it into requirements.

Companion documents: *Pip & Logic — Design*, *Learning Path & Curriculum*, the clickable mockup (<https://claude.ai/artifact/W4g3VQYyq8R5fJMcW6Usaf>, needs republishing with v2) and the live review doc with sign-off dropdowns (<https://claude.ai/artifact/UnQLPPdP6Cy4QseY6T7TkN>, needs republishing with v2).

## 1.1 Decisions for sign-off

D13–D20 are new in v2. D1, D3 and D10 have changed.

| # | Decision | Recommendation | Sign-off |
| --- | --- | --- | --- |
| D1 | Ages | **Three divisions in one app:** Sprouts 3–6 (sections Little 3–4, Big 5–6), Builders 6–10 (Starter, Maker, Senior), Labs 11–15. Age only suggests a start; skill decides. | Pending |
| D2 | Price | Completely free: no paywall, subscriptions or purchases in v1 | Pending |
| D3 | Scope and order | **T1** test build (path plus Sprouts weeks 1–4), then **v1 launch = the full Sprouts path (24 weeks)**, then Builders one section at a time (36 weeks), then Labs | Pending |
| D4 | Live AI | None for any age: card prompts and pre-written, human-reviewed stories and answers only | Pending |
| D5 | Teach Pip | Pip learns on the iPad from the child's drawings; at least 3 examples per basket | Pending |
| D6 | Guided bias lab | Keep the built-in apple lab (9 red + 1 green) as the guided version | Pending |
| D7 | Tomato lesson | Accept "Pip is fooled by the tomato": sure is not the same as right | Pending |
| D8 | Tech | Static offline web app (Vite + React); no server needed in v1 | Pending |
| D9 | Book | Optional: every activity works by drawing in the app; scanning never unlocks content | Pending |
| D10 | Checkpoints | A checkpoint at the end of every 12-week section. Answers are kept on the iPad for grown-ups; no score, stars or "wrong" sound shown to the child | Pending |
| D11 | Parent lock | Random two-digit × one-digit sum, never read aloud, 3 tries | Pending |
| D12 | Language | English first; ready for translation from day one | Pending |
| D13 | Path | A path map of weekly stops: 24 weeks (Sprouts) and 36 weeks (Builders), in 12-week sections. Every week has the same 6 lessons (Word, Watch Pip, Try it, Fix it, Mini project, Unplugged + talk card). | Pending |
| D14 | Pacing | Free pace; a week is a content unit, not a calendar lock. Optional grown-up setting: "one new lesson a day". | Pending |
| D15 | Motivation | A collection that only grows: **Pip's Garden** (Sprouts) and **Pip's Workshop** (Builders). **No streaks**, hearts, XP, leaderboards or notifications for ages 3–10. (Labs has a weekly streak; see the Labs document.) | Pending |
| D16 | Profiles | Up to 6 nameless avatar profiles per iPad (animal + colour); no names, birthdates or photos **[COUNSEL]** | Pending |
| D17 | Placement | A grown-up's age range suggests a start; an optional placement check can move the child; children can test out of weeks (Builders) or a grown-up can mark a section done (Sprouts) | Pending |
| D18 | Practice pockets | 2–3 short extra lessons appear where a child struggles; optional, and they never block the path | Pending |
| D19 | Graduation | Bridge week, graduation project, final checkpoint, calm ceremony, Pip's new look, printable certificate with a blank name line | Pending |
| D20 | Maze solver | Moves from Pip Labs into **Builders section 2 (weeks 19–23)**, after the coding basics and prompt weeks | Pending |

# 2. Product scope

v1 is the path system plus all 24 weeks of Sprouts. Builders follows one section at a time. Image generation, translation and anything paid or online wait.

| In scope (T1 → v1 → Builders) | Later | Never |
| --- | --- | --- |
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

# 3. Functional requirements

55 requirements, 50 of them Must; each has a test that can be run before launch. "T1" marks what the first test build needs.

## 3.1 App, path and profiles

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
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

## 3.2 Code strand

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-17 | Sprouts: arrows, Go, step-by-step animation; First/Next/Last strips of up to 3 steps (S1); Repeat ×2/×3 (S2) (T1: arrows and strips) | Must | Robot engine tests pass |
| FR-18 | Builders: Step, Turn left/right, Repeat ×2–5, IF wall / ELSE, Stop; safety limit of 200 steps | Must | An endless loop stops with a calm message |
| FR-19 | The block where a run went wrong gets the ✕ mark (T1) | Must | A failing program highlights the first wrong block |
| FR-20 | Builders B2: block-to-code preview (Python-style, read-only); B3: Python view beside the blocks, read-only, with variables and functions | Must | Every block program has a matching Python view |
| FR-21 | **Maze solver** (Builders weeks 19–23): solve on paper first, block maze bot, the wall-follow rule with IF and loops, comparison with Pip's automatic helper (which sometimes picks a worse route), and "fix my buggy maze bot" with 2 planted bugs | Must | Each maze has a known shortest path; the helper's worse route is shown and explained |

## 3.3 Data & learning strand

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-22 | Teach Pip: drawing canvas with a few crayon colours, eraser, clear | Must | Works with finger and Apple Pencil |
| FR-23 | Two baskets per activity; preset pairs (apple / not apple, cat / fish) | Must | Each drawing is saved in its basket on the iPad |
| FR-24 | The "Teach Pip" button waits until each basket has 3+ examples | Must | With 2 in a basket it says "Draw 1 more" |
| FR-25 | Pip compares the drawing's shape, colours and how much is filled | Must | The same drawing always gives the same result |
| FR-26 | Pip guesses from the 3 most similar examples, with a confidence score | Must | Test drawings give fixed, known answers |
| FR-27 | Bias shows when examples are missing (only red apples, so a green apple fails) | Must | Red-only training gets the green apple wrong or unsure |
| FR-28 | Confidence meter: Sprouts = 3 faces; Builders = bar with % | Must | Visual check in both divisions |
| FR-29 | After a wrong guess, a calm hint suggests adding the missing kind | Should | The hint appears on wrong results only |
| FR-30 | The guided apple bias lab uses the tested prototype engine | Must | Classifier tests pass |
| FR-31 | Scan: one photo, find the 4 corner marks, flatten and crop the drawing | Must | Scan tests pass; the camera turns off right after the photo |
| FR-32 | If the camera is refused: "Use a photo" or "Draw instead" | Must | Both work with the camera denied |
| FR-33 | Weather counts (Sprouts), probability spinner and lemonade trend line (Builders B2) use the tested stats and regression engines | Must | Stats and regression tests pass; a tie is shown as a tie |
| FR-34 | Builders B3: train a 2-class model on the iPad from drawings or camera photos of objects; show unbalanced vs balanced data; delete any sample; camera on only while collecting. No microphone. | Must | Training works offline; deleted samples are gone after reload |
| FR-35 | Builders B3: tally table to bar and picture charts; "Is this chart fair?" picture tricks, each with a fix | Must | Charts redraw from the table; each trick has a fix |

## 3.4 AI language strand

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-36 | Sprouts: picture story cards (S1) and a 4-card story recipe (S2); every story is pre-written and reviewed by a person (SPEC §6 build-time library) | Must | The build fails if any story lacks a reviewer sign-off |
| FR-37 | Sprouts S2: Silliness dial with 5 picture stops, no numbers | Must | Each stop changes the story's word choices |
| FR-38 | Builders: prompts built from cards only; clear vs vague card sets give weaker and better answers side by side, from a reviewed answer bank | Must | No text field feeds any model; every template has both versions |
| FR-39 | Builders: "Check the answer": a fluent but made-up answer and a fact card to check it | Must | The demo always reaches the "check it" step |
| FR-40 | Builders B3: next-word machine with a dial of named stops | Must | Low stop picks the top word; high stop spreads choices |

## 3.5 AI & me strand

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-41 | Tomato demo; "What clue could help Pip?" from Sprouts S2 | Must | The tomato is labelled apple; the clue extension shows from S2 |
| FR-42 | "Real or AI-made?" cards (Builders only), bundled, each with a reveal and a clue | Must | Hidden in Sprouts; every card has a recorded source |
| FR-43 | "Ask a grown-up" scenarios with 2–3 picture choices; the safe choice is praised | Must | Every scenario has one safe answer and a grown-up note |
| FR-44 | Builders fairness and privacy cards; answers saved on the iPad and deletable | Must | Answers survive reload and can be deleted |
| FR-45 | Talk card in every week's lesson 6, with read-aloud (T1) | Must | Every week ends on its card; text matches the book |

## 3.6 Parent area and data

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-46 | Parent lock: two-digit × one-digit, number pad, never spoken, 3 tries (T1) | Must | Gate tests pass; the speaker only says "Ask a grown-up to help" |
| FR-47 | Lock before: parent area, outside links, more time, delete data, profile settings, age range, certificate (T1) | Must | Each path shows the lock first |
| FR-48 | Parent area per profile: **weekly summary** (weeks done, words learned, practice pockets, checkpoint answers), pacing setting, start stop, move back a division (T1: summary and pacing) | Must | The summary matches what was done |
| FR-49 | Wind-down timer 15 / 30 (default) / 45 / 60 min / Off, shown as a sand timer (T1) | Must | At time-up the action finishes, then the rest screen shows |
| FR-50 | Delete one profile, or delete all data, after a confirm step (T1) | Must | Afterwards that profile, or all iPad storage, is empty |
| FR-51 | Add-to-Home-Screen guide and a request to keep storage (grown-ups) | Should | The guide shows until installed |
| FR-52 | All words come from translation files; none typed into code | Must | A lint check fails on loose text |
| FR-53 | Progress, drawings and collections save automatically and survive a reload (T1) | Must | Close and reopen: everything is still there |
| FR-54 | Backup export and import (grown-ups), including moving one profile to another iPad | Should | A backup restores on a clean install |
| FR-55 | Path content (divisions, sections, weeks, lessons, words) comes from checked content files | Must | Adding a week needs no code change; the content check passes |

# 4. Non-functional requirements

Nothing about the child leaves the iPad, and every feature works in airplane mode.

| ID | Area | Requirement | How we check |
| --- | --- | --- | --- |
| NFR-01 | Privacy | No child personal data; no accounts. Profiles are an avatar only. | Data list shows only avatars, the age range, path progress, drawings, checkpoint answers and settings, all on the iPad |
| NFR-02 | Privacy | No request carries child data; no online AI calls | Network log of a full session shows only the app's own files |
| NFR-03 | Privacy | No outside scripts, ads, analytics or trackers | Build check finds zero outside sources |
| NFR-04 | Privacy | Scans, photos and drawings never leave the iPad | Code review + network log while scanning and training |
| NFR-05 | Privacy | Camera on only while taking a photo or collecting samples | Camera light off right after [VERIFY on iPadOS] |
| NFR-06 | Compliance | COPPA no-personal-data position, including avatar profiles and the age range; Apple Kids rules 1.3 and 3.1.1; Kids Category age band for a 3–15 app | Legal sign-off [COUNSEL] [VERIFY] |
| NFR-07 | Offline | Every feature works in airplane mode after first load | Automated test with the network off |
| NFR-08 | Performance | Teaching and testing Pip feels instant | Train + guess within 100 ms on a base iPad with 20 examples [VERIFY] |
| NFR-09 | Performance | Taps respond instantly; the path map scrolls smoothly with 96 stops | Feedback within 100 ms; 60 fps scroll [VERIFY on device] |
| NFR-10 | Accessibility | Text contrast meets WCAG AA | 4.5:1 for text, 3:1 for large text and controls |
| NFR-11 | Accessibility | Big touch targets | 64 pt Sprouts, 56 pt Builders |
| NFR-12 | Accessibility | Colour is never the only cue | Every logic colour has a shape; labels and patterns in the apple lab |
| NFR-13 | Accessibility | Reduced motion respected | With the iPad setting on, no animations, including the graduation ceremony |
| NFR-14 | Accessibility | Pre-readers can use every Sprouts screen | Audio + icons everywhere; test with 3–5-year-olds in T1 |
| NFR-15 | Safety | No typing, no chat, no unlocked outside links | Code review; automated link test |
| NFR-16 | Safety | Calm design for ages 3–10: no streaks, daily counters, hearts, XP, leaderboards, countdowns, guilt words, red alarms or notifications | Copy review against DESIGN §10 |
| NFR-17 | Compatibility | iPad landscape 1180×820 is primary | No scrolling, clipping or overlap (except the path map, which scrolls) |
| NFR-18 | Compatibility | Other iPad sizes | Checked at 1024×768 and 1366×1024 |
| NFR-19 | Storage | Progress and drawings survive Safari's 7-day storage clean-up | Home Screen install + keep-storage request + backup |
| NFR-20 | Translation | A new language needs no code change | A test build in a fake language shows every screen |
| NFR-21 | Content | Every week has all 6 lessons, audio, a talk card and a reviewed word | Content check at build time |
| NFR-22 | Screen time | A Sprouts week fits about 20–30 minutes and a Builders week about 30–50 | Timed sessions in T1 and later tests |

# 5. Architecture & tech stack

Everything runs inside the iPad's browser; hosting only serves static files, so there is no server to run or secure.

| Component | Job | Built with |
| --- | --- | --- |
| App shell | Path map, screens, layout, division looks | React + TypeScript, Tailwind v4 |
| Path engine | Progress, placement suggestion, pacing, practice-pocket rules, checkpoints, graduation | Plain TypeScript, unit-tested |
| Profile and settings store | Avatar profiles, age range, pacing, timer | Zustand, saved in the browser |
| Local data store | Drawings, baskets, models, checkpoint answers, collections, Word Book, backups | IndexedDB on the iPad, keyed by a random local profile ID |
| Content | Divisions, sections, weeks, lessons, words, talk cards, scenarios, Real-or-AI cards, stories, answer bank | Files checked automatically at build time |
| Robot engine | Runs arrow and block programs the same way every time; mazes | Tested prototype engine |
| Drawing canvas | Finger and Pencil drawing, eraser | HTML canvas |
| Scanner | One photo, find corner marks, flatten, crop | Camera API + small marker library [VERIFY licence] |
| Teach Pip | Compares drawings, guesses from the 3 closest, confidence score | Plain TypeScript, unit-tested |
| Apple bias lab | Guided bias and tomato demos | Tested prototype engine |
| Stats, regression, temperature | Weather counts, spinner, lemonade stand, Silliness dial, next-word machine | Tested prototype engines |
| 2-class model (Builders B3) | On-device training from drawings or photos | Shared with Pip Labs [VERIFY size and speed on iPad] |
| Parent lock | Math question logic | Tested prototype engine |
| Audio | Read-aloud clips | Pre-recorded audio; device voice only as backup |
| Offline | Keeps the whole app on the iPad | Service worker |
| Tests | Unit, end-to-end on Safari's engine, accessibility | Vitest, Playwright WebKit, axe-core |

## 5.1 Technical decisions

| Decision | Why | Rejected |
| --- | --- | --- |
| One app, one path, three divisions | Graduation is real; progress and the Word Book carry over; one codebase | Two or three separate apps |
| Path defined in content files | 96 weeks can be written and reviewed without code changes | Weeks hard-coded in screens |
| Static web app (Vite) | No server in v1; simpler build, hosting and offline | Next.js (server features unused) |
| No online AI | Child data stays on the iPad; works offline; no cost per child | Cloud AI models |
| Simple similarity matching for Teach Pip | Works from 3 examples, explainable, tiny, predictable | Bundled image model for Sprouts; cloud vision |
| Keep the tested engine for the apple lab | Same result every time, so the lesson is repeatable | Matching on drawings (varies each time) |
| Storage on the iPad only; nameless profiles | No accounts, no personal data | Cloud sync; named profiles |
| Pre-recorded audio | One consistent voice for pre-readers | Device voices only (quality varies) |

# 6. Risks, open questions & milestones

The biggest risks are whether 3–5-year-olds can use the path on their own (tested in T1), and how much content 60 weeks need.

| Risk | Impact | Mitigation |
| --- | --- | --- |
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

## 6.1 Open questions

| # | Question | Owner | Needed by |
| --- | --- | --- | --- |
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

## 6.2 Milestones

| # | Milestone | Done when |
| --- | --- | --- |
| M0 | Project set-up | App builds; tested prototype engines moved in and passing |
| M1 | Foundations | Path map, path engine, profiles, age range, placement (Sprouts items), Word Book, Pip's Garden, colours, translations, audio, storage, parent lock, timer, offline |
| **T1** | **First test build** | Sprouts weeks 1–4 (24 lessons) playable offline; tested with families of 3–6-year-olds, including the coder friend's 4–5-year-old (CURRICULUM §11) |
| M2 | Sprouts S1 | Weeks 5–12, the checkpoint and practice pockets; T1 fixes applied |
| M3 | Sprouts S2 + graduation | Weeks 13–24, story library, Silliness dial, Sprouts graduation and certificate |
| M4 | **v1 launch readiness (Sprouts)** | Accessibility audit, iPad device pass, privacy network audit, legal sign-off, child usability test |
| M5 | Builders B1 | Weeks 1–12, Pip's Workshop, test-out challenges |
| M6 | Builders B2 | Weeks 13–24, including the maze solver, prompt and check-the-answer weeks |
| M7 | Builders B3 + graduation | Weeks 25–36, 2-class model, charts, read-only Python, Builders graduation |
