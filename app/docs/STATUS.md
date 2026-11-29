# Status

Snapshot of the build on **2026-11-29, re-measured after the bug-fix pass (clean `npm install`, Node 22.22)**. Re-run the commands below for current numbers. The running log is in [HANDOFF.md](../HANDOFF.md) and
the plan in [SPRINTS.md](../SPRINTS.md).

## Measured

| Command | Result |
|---|---|
| `npx tsx scripts/validate-content.ts` | Valid. 96 weeks (all authored: Sprouts 24, Builders 36, Labs 36), 576 lessons, 76 robot/blockCode activities solved, 32 placement items, 42 checkpoint questions, 41 stories, every picture id registered |
| `npx vitest run` | 20 files, 316 tests, 316 passing |
| `npx tsc --noEmit -p tsconfig.json` | 0 errors |
| `npm run build` (validator → tsc → vite) | OK. 47 precached files (~1,500 KiB); code-split, main chunk 132 KB, largest chunk 236 KB |

Activity types used (576 lessons): wordCard 96, talkCard 95, scene 54, blockCode 53, codeLab 55, tapChoice 51,
sort 26, chartLab 18, writeUp 18, trainModel 16, promptLab 14, factCheck 11, robotBuild 10, sequence 10, teachPip 9,
robotFix 7, robotWatch 6, rubric 6, sillinessDial 6, storyCards 4, spinner 3, tokenLab 3, trendLine 3,
weatherCount 2. Per week: [CURRICULUM-MAP.md](CURRICULUM-MAP.md).

## Done

| Area | What works |
|---|---|
| Path | Path map for all three divisions, 12-week sections, checkpoint gates, graduation stops, fog (never padlocks), division looks |
| Profiles | Up to 6 nameless avatars; one-tap switching; age range → suggested start; placement check for 5–15 |
| Weekly pattern | 6 lessons per week, validated for all 96 weeks; Word Book |
| Activities | 24 activity components, all registered |
| Code | Sprouts arrows and Repeat; Builders relative blocks, loops, IF wall, maze solver, Pip's BFS helper, read-only Python view; Labs editable Python (pylite) with robot levels, step-through and debugging |
| Data & AI | Teach Pip (apples, bias, tomato, edge), weather counts, spinner, trend line, k-NN models with confusion matrix and balance goal, charts and chart tricks, tokens, Silliness dial / temperature, prompt compare/build, fact check, rubrics, write-ups |
| Motivation | Garden, Workshop (parts and machine modules), Lab Log; Labs weekly streak with freezes and grown-up switch |
| Checkpoints | 3 / 5 / 7 questions per section; answers for grown-ups; practice pockets |
| Graduation | Graduation moment, Pip's new look, printable certificate with a blank name line |
| Parent area | Weekly summary, pacing, wind-down timer, voice and motion, mark section done, division move, Labs settings, backup/import, portfolio export, delete one child or everything |
| Data | IndexedDB v2 with additive migration; backup v2 (imports v1); portfolio export with personal keys scrubbed |
| Offline | Service worker precache; no runtime network calls |
| Playthrough | All 576 lessons played end to end headless with Playwright at 1180×820 and 820×1180 (Sprouts in Sprint 5, Builders + Labs in Sprint 7), plus every checkpoint, placement for 9–10 and 13–15, both graduations, Lab Log and portfolio export, Labs light/dark: 0 failures, 0 overflow, 0 console errors |

## Placeholder

| Item | Now | Needed |
|---|---|---|
| Lesson text (576 lessons), stories (41), answer banks | Drafts written by Claude | Teacher/content review per division; reviewer sign-off per story and answer (FR-36, Labs FR-20) |
| Art | Emoji in the picture registry (384 ids); characters as simple drawn shapes; Labs dark mode keeps ink-outlined characters | Illustrated art (A7) |
| "Real or AI-made?" pictures | Emoji with an "AI-made" badge | Curated, rights-cleared images with a recorded source (FR-42, Labs FR-24) |
| Audio | Recorded voice: every sentence the app can say (about 7,700) pre-rendered in two voices, Pip (warm) and Pip (lively), with Kokoro-82M, an open-source computer voice run offline (`scripts/voice/`). Pace per division, the child picks the voice on the path screen (Warm default, Lively), grown-up speed setting, word-by-word highlighting. Lines with run-time numbers or a child's answer, and lines not yet cached when offline, use the device voice (`speechSynthesis`). Sound effects are synthesised with Web Audio | A listening review of the recordings (pronunciation, tone), or a human voice actor (FR-16, Q2); a sound designer's pass on the effects |
| Teach Pip / trainModel inputs | Preset pictures and authored feature vectors | Drawing canvas, photos (D5, FR-22–25, FR-34, Labs FR-10–15) |

## Known issues and gaps

| Gap | Requirement | Notes |
|---|---|---|
| "Show what you know" weekly test-out challenge | FR-12 (Builders), Labs FR-40 / D15 | Not built. Grown-ups can mark a whole section done instead |
| Classroom mode (class code, project pack, student files, read-only teacher view) | Labs FR-26–28, D8 | Not built; needs counsel first |
| Drawing canvas, book scanning, colour-by-code pages | FR-22, FR-31, FR-32, D9 | Not built; `engines/regionFill.ts` exists but no screen uses it |
| Camera and microphone sample collection | Labs FR-10, FR-14, FR-15, D16 | Not built (nothing uses the camera or microphone) |
| Translation files | FR-52, NFR-20 | Copy is in content files and component strings |
| Add-to-Home-Screen guide | FR-51, Labs FR-32 | Not built (storage-persist request now made after the first profile) |
| Two instructions per Builders/Labs lesson (intro bubble + activity prompt) | Design | Open design call |
| Labs block editor with variables, functions, lists, events | Labs FR-04–05 | Labs uses Python (pylite) with a blocks view for robot code; no general block editor |
| Device and accessibility checks | M4, NFR-10–13, NFR-17–18 | No real-iPad pass, WebKit run, axe-core audit or network-off test yet |

Content questions from the build: Sprouts week 2 is tagged Data (feeds the S1 Data pocket) — intended? Sprouts
week 13 Try it has no Repeat button — intended? Builders weeks 32 and 36 use `writeUp` — reading-level check.

## Next steps

2. Real-iPad pass: Safari and Home Screen install, airplane mode, storage survival, 1180×820 / 1024×768 / 1366×1024.
3. Accessibility: axe-core audit, contrast, VoiceOver, keyboard use of the Python editor.
4. Content review of the 576 lessons, 41 stories and the answer banks by teachers per division; add a reviewer
   sign-off field and make the validator require it.
5. Counsel: streak default for 11–12 (C1), profiles and age range (C2), 13–15 (C4), classroom files (Labs D8).
6. Build the "Show what you know" challenge and the Add-to-Home-Screen guide.
8. Recorded audio, illustrated art, translation files.
9. Later, after counsel: classroom mode; drawing canvas and camera input for Teach Pip and models.
