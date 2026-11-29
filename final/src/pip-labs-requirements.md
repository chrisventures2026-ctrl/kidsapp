---
title: "Pip Labs (Ages 11–15) — Division Requirements"
subtitle: "Version 2.0 · 29 November 2026 · Draft for stakeholder sign-off · Build starts after Pip Builders"
---

# 1. Summary

Pip Labs is now the **third division of the Pip & Logic app**, for ages 11–15, after Pip Sprouts (3–6) and Pip Builders (6–10). Children arrive by graduating from Builders, or a grown-up places them there. Labs is a 36-week path in three 12-week sections. Children write real Python, train and audit their own models, take apart a chatbot in a closed sandbox, check data and debate AI, and finish with a capstone project and portfolio. It uses the same path system, privacy model and characters as the rest of the app (no accounts, nothing leaves the device). Labs is the **only division with a streak**: a weekly streak with free freezes.

Shared app features (path map, profiles, placement, weekly pattern, checkpoints, practice pockets, graduation, parent area) are specified in *Pip & Logic — System Requirements* (FR-01 to FR-16 and FR-46 to FR-55). The week-by-week Labs path is in *Learning Path & Curriculum* (`docs/CURRICULUM.md` §10.3). This document adds what is specific to Labs.

Companion documents: *Pip Labs — Design*, the clickable mockup (<https://claude.ai/artifact/5XNxhnmNErzGSuw7axcBAg>, needs republishing with v2) and the live review doc (<https://claude.ai/artifact/KNA9kraBji9xbJRcf1gqQ7>, needs republishing with v2).

## 1.1 How Labs relates to Sprouts and Builders

| | Sprouts and Builders (3–10) | Pip Labs (11–15) |
| --- | --- | --- |
| App | Same app, same path map | Same app; the Labs part of the path |
| Format | Colouring book + iPad | iPad only (no book) |
| Tone | Warm sketchbook, playful and "poppy" | Maker lab, more grown-up; Pip "grows up" with the child |
| Price | Free | Free, no paywall (monetisation later) |
| Unit of learning | Weekly stops of 6 short lessons | Weekly stops of 6 longer lessons (10–15 min); multi-week capstone in section L3 |
| Code | Arrows → IF/ELSE and loops → **maze solver** → read-only Python | Python you edit, synced with blocks; functions, lists, events; multi-bug debugging |
| AI | Teach Pip, apple bias lab, 2-class model, prompt cards, next-word machine | 3–4-class models, confusion matrix, model cards, fairness audits, tokens and temperature, prompt evaluation, all in a closed sandbox |
| Motivation | Pip's Garden / Pip's Workshop (only grows); **no streaks** | Lab Log (only grows) + **weekly streak with freezes** |
| Data | On-device only | On-device only; photos and recordings never leave the device |
| Teachers | Not a focus | Classroom mode without student accounts |
| Shared | Colours, glyphs, characters, path system, engines | Reuses all of these |

## 1.2 Decisions for sign-off

D12–D16 are new in v2. D1, D3 and D9 have changed.

| # | Decision | Recommendation | Sign-off |
| --- | --- | --- | --- |
| D1 | Timing | Start after Pip Builders is complete (M7); only legal and teacher discovery work before then | Pending |
| D2 | Price | Free: no paywall, ads or in-app purchase in v1 | Pending |
| D3 | Structure | 36 weeks in 3 sections: **L1 Lab Starter** (11–12), **L2 Lab Maker** (12–14), **L3 Lab Pro** (13–15). The original 5 modules become weeks across the path (CURRICULUM §10.4) | Pending |
| D4 | Chatbot | Closed sandbox for every age, including 13–15: card prompts and pre-written, human-reviewed answers. Live model later, only with legal sign-off | Pending |
| D5 | Machine learning | Train on the device only; small bundled model [VERIFY size and speed on iPad] | Pending |
| D6 | Python | Our own Python subset converted to JavaScript; full Python (Pyodide) only if needed [VERIFY size] | Pending |
| D7 | Accounts | None, for children or teachers; nameless avatar profiles shared with the rest of the app | Pending |
| D8 | Classroom | Local class code that does not identify the child; project files shared by the teacher [COUNSEL] | Pending |
| D9 | Platform | Part of the one Pip & Logic web app; native iPad app later [COUNSEL: App Store age band] | Pending |
| D10 | Analytics | None in v1 | Pending |
| D11 | Characters | Same four characters in an older art style; never presented as AI | Pending |
| D12 | **Weekly streak** | Counts weeks with at least one finished lesson; 2 free freezes per section, used automatically; shown only in the Labs path; calm copy when it resets; no notifications; a grown-up can switch it off **[COUNSEL: default for 11–12]** | Pending |
| D13 | Ages 13–15 | Section L3 adds new content for 13–15: model cards, fairness audit, prompt evaluation, AI and jobs, privacy by design, AI rules, capstone and portfolio **[COUNSEL: UK Children's Code, GDPR Art. 8]** | Pending |
| D14 | Maze solver | Moves to Builders (weeks 19–23). Labs coding starts with editable Python (L1 week 3) | Pending |
| D15 | Testing out | Every Labs week has a "Show what you know" challenge; passing it marks the week done | Pending |
| D16 | Microphone | Sound samples allowed in Labs only (on-device, while collecting, with an indicator); Sprouts and Builders never use the microphone | Pending |

# 2. Product scope

Labs v1 covers all 36 weeks, fully offline; anything needing accounts, a server or live AI waits.

| In scope (Labs v1) | Later | Never |
| --- | --- | --- |
| 36-week Labs path, 3 sections, checkpoints, capstone, graduation certificate | More weeks; community gallery | Child accounts or profiles with personal data |
| Blocks and Python subset, debugging challenges, small games | Full Python, file access, libraries | Open-ended live chatbot without legal sign-off, for any age |
| On-device image, drawing and sound classifier; model cards; fairness audit | Pose and gesture models | Uploading children's photos, drawings or voice anywhere |
| Chatbot lab: tokens, next word, temperature, made-up answers, prompt cards, prompt evaluation | A live small model [COUNSEL] | Ads, analytics or tracking |
| Data detective: collect, chart, spot misleading charts | Import data from other apps; shared class data | Social features, chat between children, leaderboards |
| AI & me: real or AI, fairness, privacy, responsibility, AI and jobs, AI rules | Teacher-written debate cards | Generating realistic fakes of real people |
| **Weekly streak with freezes** (Labs only) | | **Daily streaks**, hearts, XP, leagues, loot, pressure timers, push notifications |
| Lab Log and portfolio export (file) | | Selling or sharing usage data |
| Classroom mode (local class code, project files) | School system integrations, teacher dashboard | |
| Teacher/parent area behind an adult lock | Paid tiers, school licences | |
| English first, ready for translation | Other languages | Live AI calls carrying child data |
| Offline web app, iPad landscape first | Native app | |

# 3. Functional requirements

46 requirements, 38 of them Must; every one has a test that can be run before launch.

## 3.1 Labs path and motivation

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-01 | The Labs part of the path map shows 36 weekly stops in 3 sections, the Lab Log and the weekly streak | Must | A profile placed in Labs opens on its Labs stop; progress stays after reload |
| FR-02 | Placement into L1, L2 or L3 follows CURRICULUM §6 (age range plus optional placement check); a grown-up can move a child between sections | Must | Each age range suggests the expected section; moving changes hints and chart types |
| FR-03 | Adult lock before the teacher/parent area and any outside link | Must | No outside link or settings screen opens without passing the lock |
| FR-34 | **Weekly streak**: counts weeks in a row (Monday–Sunday, device clock) with at least one finished lesson | Must | Finishing one lesson in each of 3 weeks shows "3 weeks"; several lessons in one week count once |
| FR-35 | **Streak freezes**: 2 free freezes per section, used automatically for a week with no lessons; a grown-up can add more | Must | A missed week uses a freeze and keeps the streak; the freeze count is shown calmly |
| FR-36 | When the streak resets, the copy says "A new streak starts this week. Your Lab Log keeps everything." No red, no broken picture, no falling number shown | Must | Copy review; visual check |
| FR-37 | The streak appears only on the Labs path screen: never on the home avatar screen, never as a pop-up or notification | Must | No streak element outside the Labs path; the app requests no notification permission |
| FR-38 | A grown-up can switch the streak off per profile in the parent area | Must | With it off, no streak element shows anywhere |
| FR-39 | **Lab Log**: every finished project is added and never removed unless a grown-up deletes it | Must | Projects survive reload and long breaks |
| FR-40 | "Show what you know" challenge each week; passing marks the week done | Should | Passing marks all 6 lessons done; skipped weeks stay open |
| FR-41 | Section checkpoint of 6–8 questions; answers kept for grown-ups; no score shown to the child | Must | Answers appear in the parent area only |

## 3.2 Code

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-04 | Block editor with sequence, loop, if/else, variables, functions, lists and events | Must | Each block type runs correctly in a test program |
| FR-05 | Side-by-side Python view generated from the blocks | Must | Every block program has a Python twin; round-trip test passes |
| FR-06 | Children can edit the Python; blocks update; unsupported code gets a calm message | Must | Text edits update blocks; `import os` shows "not in Pip's Python yet" |
| FR-07 | Step-through debugger highlighting the current line and block | Must | Step advances one statement; both views highlight it |
| FR-08 | Debugging challenges with planted bugs: hints on request in L1, 2–3 bugs and no hint until asked from L2 | Must | Fixing the bugs passes the challenge |
| FR-09 | Runaway programs stop safely (step limit) | Must | An endless loop stops with a friendly message; the app stays responsive |

## 3.3 Models and data

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-10 | Collect training samples by camera, microphone or drawing pad | Must | Each source adds a sample; drawing works with the camera denied |
| FR-11 | Train a 3–4-class classifier on the device from the child's samples | Must | Training completes offline with no network requests |
| FR-12 | Show accuracy and a confusion matrix on held-back test samples | Must | Values match a reference in unit tests |
| FR-13 | Bias activity: unbalanced vs balanced data, before and after | Must | A test fixture shows lower accuracy for the smaller class before rebalancing |
| FR-14 | Delete any sample, class or whole model | Must | Deleted media is gone after reload |
| FR-15 | Camera and microphone on only while collecting, with a clear indicator | Must | Stream stops on leaving; indicator visible while on |
| FR-42 | **Model card** (L3): a guided form recording what the model was trained on, what it gets wrong and who it might be unfair to | Must | Every capstone model can export a model card |
| FR-43 | **Fairness audit** (L3): test the model on each class and group of examples and compare accuracy | Must | The audit shows per-class accuracy matching unit tests |
| FR-22 | Data entry by tally or table, with bar, picture, line and scatter charts | Must | Charts redraw from the table; values match tests |
| FR-23 | "Spot the trick": cut-off axis, cherry-picked range, tiny sample, mean vs median | Must | Each trick has a fix the child can apply |

## 3.4 Chatbot lab (closed sandbox)

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-16 | Token view: split a sentence into tokens with a bundled toy tokenizer | Must | Test sentences produce the expected tokens |
| FR-17 | Next-word machine with a temperature dial showing the raw value | Must | Low temperature picks the top word; high spreads choices |
| FR-18 | Made-up-answer demo: the toy model answers fluently but wrongly; the child checks a fact card | Must | The demo always reaches the "check it" step |
| FR-19 | Prompts built from cards only; no free text reaches any model | Must | No text field feeds a model |
| FR-20 | Answers come from a pre-written, human-reviewed answer bank shipped with the app | Must | The build fails if any answer lacks a reviewer sign-off |
| FR-21 | Weak vs better prompt answers side by side, with why | Should | Every template has both versions |
| FR-44 | **Prompt evaluation** (L3): score sandbox answers against a checklist (accurate, sourced, fair, useful) | Should | Each template has a reference score for checking |

## 3.5 AI & me

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-24 | Real-or-AI activity with bundled, labelled items; no real people generated | Must | All items bundled and rights-cleared [VERIFY]; none show real children |
| FR-25 | Debate cards and reflection answers saved on the device | Must | Answers survive reload and can be deleted |

## 3.6 Capstone, classroom and data

| ID | Requirement | Priority | Acceptance test |
| --- | --- | --- | --- |
| FR-45 | **Capstone** (L3 weeks 32–34): plan, build, test with someone in person, fix and reflect | Must | A capstone template walks through all 4 steps offline |
| FR-46 | **Portfolio export** (L3 week 35): the Lab Log and projects as one file, with no name field | Should | The file holds projects only; name and email fields are rejected |
| FR-26 | Classroom mode: teacher creates a local class code and project pack file | Should | The pack opens offline on a second device; the code holds no child data |
| FR-27 | Student exports a project file (no name needed) for the teacher | Should | The file holds project data only; name and email fields rejected |
| FR-28 | Teacher opens student files read-only | Should | Opening never writes to the teacher's device without confirmation |
| FR-29 | Full offline use after first load | Must | Airplane mode: every Labs week opens and runs |
| FR-30 | Backup export and import of all progress | Should | Export on one device, import on another restores projects |
| FR-31 | "Delete all data" in the adult area | Must | After delete, the device storage is empty |
| FR-32 | Add-to-Home-Screen prompt and a request to keep storage | Must | Prompt shown on iPad Safari |
| FR-33 | Reduced motion and read-aloud toggle | Must | The system reduced-motion setting turns off animations |

IDs FR-01 to FR-33 keep their v1.0 numbers where the requirement still exists; FR-34 to FR-46 are new.

# 4. Non-functional requirements

No child data leaves the device, and the chatbot lab never talks to a live AI in v1.

| Area | Requirement | How we check |
| --- | --- | --- |
| Privacy | No child personal data; no accounts; storage on the device only; photos and recordings stay on the device [COUNSEL: COPPA for 11–12, UK Children's Code and GDPR Art. 8 for all of 11–15] | Network trace in all weeks shows only app files loading; legal review |
| Privacy | No outside scripts, ads, analytics or tracking; strict content security policy | Build scan for outside sources; header test |
| Privacy | App asks children to photograph objects, not people; no face features | Content review; no face model bundled |
| Chatbot safety | Closed sandbox: card prompts, pre-written answers, every answer reviewed by a person | FR-19 and FR-20 tests; reviewer log per release |
| Chatbot safety | A live model only after legal sign-off and a separate safety review | Feature switch off by default |
| Offline | Everything works offline after first load, including training and Python | Airplane-mode test on the target iPad |
| Performance | Training a 2-class image model feels instant on a base iPad [VERIFY target time] | On-device timing |
| Performance | App and model size fit the offline cache [VERIFY budget] | Build report |
| Accessibility | WCAG 2.2 AA; colour never the only cue; text-safe colours | Contrast check + VoiceOver pass |
| Accessibility | Touch targets at least 44 pt for this age [VERIFY] | Layout audit |
| Accessibility | Keyboard works for blocks and the Python editor | Keyboard-only run of a coding week |
| Classroom | Runs on shared devices with no sign-in; each week's lesson fits one class period [VERIFY with teachers] | Pilot with 2–3 classes |
| Classroom | Class code and project files hold no child identity | File check (FR-27) + legal review |
| Calm design | **The weekly streak is the only streak** (FR-34 to FR-38). No daily streaks, hearts, XP, leagues, leaderboards, loot, pressure timers or notifications; mistakes framed as "debugging" [COUNSEL] | Copy review; permission audit (no notification request) |
| Age fit | 13–15-year-olds don't find Labs childish | Older Pip art style, dark mode, test with 13–15s before L3 ships |

# 5. Architecture & tech stack

Labs is part of the same static web app; it adds the block/Python editor, the ML runtime and the chatbot sandbox to the shared path system and engines.

| Component | Choice | Notes |
| --- | --- | --- |
| App shell and path | Shared with Sprouts and Builders | Same path engine; Labs adds the streak rules |
| Streak rules | Part of the path engine; plain TypeScript, unit-tested | Week boundaries from the device clock; freezes stored per profile |
| State and storage | Zustand; settings in localStorage, projects and media in IndexedDB | Same split as the rest of the app |
| Offline | Service worker precache | Models and Python runtime included |
| Shared engines | One package: stats, temperature, classifier, robot, adult lock | From the tested prototype |
| Block editor | Our own, or Blockly [VERIFY licence, touch, size] | Must share one program model with the Python view; Builders uses the read-only view |
| Python view | Our own parser converting a Python subset to JavaScript | Full Python (Pyodide) as a fallback [VERIFY size] |
| Machine learning | Small bundled image model + trainable last layer (TF.js or ONNX Runtime Web) [VERIFY on iPad] | Nothing downloaded at runtime; Builders B3 uses the 2-class version |
| Sound models | Spectrogram + small bundled model [VERIFY in iPad Safari] | Could ship after images |
| Chatbot lab | Toy tokenizer + small word table + reviewed answer bank | Built offline |
| Charts | Small SVG chart components | Shared with Builders |
| Classroom and portfolio files | Versioned project file with a checked format | No server |

## 5.1 Technical decisions

| # | Chosen | Rejected | Why |
| --- | --- | --- | --- |
| A1 | Static web app | Server app | Offline, no data flows, same operations as the rest of the app |
| A2 | Python subset converted to JavaScript | Full Python in v1 | Smaller, faster start, matches blocks one to one [VERIFY] |
| A3 | TF.js or ONNX, chosen after a test build | Cloud training | Data never leaves the device |
| A4 | Pre-written, reviewed answer bank | Live chatbot | No open chat for children; offline; no cost per child |
| A5 | File export and import for teachers | Cloud classroom | No accounts, no personal data on a server |
| A6 | One app with shared engines and path | Separate Labs app | One fix serves all divisions; graduation carries progress over |
| A7 | Weekly streak with automatic freezes | Daily streak | Rewards a steady habit without daily pressure |

# 6. Risks, open questions & milestones

The biggest risks are whether model training runs fast enough on a base iPad, and whether the weekly streak passes legal and App Store review.

| Risk | Impact | Mitigation |
| --- | --- | --- |
| On-device training too slow or too large on a base iPad | Train a model fails | Early test build on the target iPad; drawings-only fallback |
| Weekly streak judged as "addictive design" (UK Children's Code, EU DSA Art. 28 guidelines, proposed EU Digital Fairness Act) | Launch delay or rework | Weekly not daily, free freezes, no notifications, grown-up off switch; counsel review before L1 ships; easy to switch off globally |
| One 3–15 app doesn't fit one App Store Kids age band | Native launch blocked | Web app first; decide the listing with counsel |
| Python subset feels "fake" to 11–15s | Credibility | Label it "Pip's Python"; cover what intro courses use [VERIFY] |
| 13–15-year-olds find Pip childish | Drop-off | Older art style, dark mode, real projects; test with teens |
| Children photograph faces or classmates | Privacy | Prompts to use objects, no face features, easy delete, nothing uploaded |
| Answer bank feels canned | Engagement | Enough templates per lesson; honest "practice sandbox" framing |
| Shared class files expose data through school tools | Privacy | Files hold no identity; teacher guidance [COUNSEL] |
| Strong free rivals (Scratch, Code.org, Day of AI, Machine Learning for Kids, Teachable Machine) | Adoption | One 3–15 path with Pip, offline and private, project-based |
| Content volume: 36 weeks = 216 lessons | Delay | Ship by section (L1, then L2, then L3) |

## 6.1 Open questions

- Legal: is the weekly streak acceptable, and what's the right default for 11–12-year-olds (under COPPA age)?
- Legal: does anything change for 13–15-year-olds (outside COPPA, inside the UK Children's Code and GDPR Art. 8)?
- Legal: does a local class code plus exported files keep us outside COPPA collection rules?
- Legal: under what conditions could a live model ever be offered?
- Check the AI4K12 and CSTA codes with a teacher, including codes for 13–15.
- Test model size, training time and sound support in iPad Safari.
- Blockly or our own block editor; how much Python to support.
- Founder: who reviews the answer bank?
- Founder: languages at launch; future business model.

## 6.2 Milestones (counted from the end of Pip Builders, M7)

| # | Milestone | Done when |
| --- | --- | --- |
| L0 | Legal and teacher discovery (can start earlier) | Legal memo on D4, D8, D12 and D13; 3+ teacher interviews |
| L1 | Test builds: on-device training, Python subset, block editor | Reports with iPad timings |
| L2 | Labs path, streak rules, Code weeks of L1 | FR-01 to FR-09, FR-34 to FR-41 and FR-29 pass |
| L3 | Section L1 complete | Model and chatbot weeks of L1: FR-10 to FR-21 pass on the target iPad; every answer reviewed |
| L4 | Section L2 complete | FR-22 to FR-25 pass; games and multi-bug debugging |
| L5 | Section L3 complete | FR-42 to FR-46 pass; capstone and portfolio |
| L6 | Classroom mode + pilot | FR-26 to FR-28 pass; pilot feedback logged |
| L7 | Labs launch | All Must requirements and checks pass; counsel sign-off on the streak |
