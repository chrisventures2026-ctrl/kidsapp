# Pip & Logic web app — Sprint plan

Goal for the overnight build (started 2026-11-28 11:40 PM ET): a working, offline iPad web app for **T1**
(CURRICULUM §11: avatar profiles, age range + start suggestion, placement, path map, Sprouts weeks 1–4 playable,
Word Book, Pip's Garden, parent area), then extend toward the full Sprouts path (v1 launch = 24 weeks, D3).

Status keys: ☐ not started · ◐ in progress · ☑ done · ✗ dropped

## Sprint 0 — Foundation (integrator) ☑
- ☑ Vite 8 + React 18 + TS 7 + Tailwind v4 + Zustand + idb + zod 4 + vite-plugin-pwa scaffold
- ☑ Tested prototype engines copied to `src/engines/` (robot, classifier, stats, regression, temperature, regionFill, parentGate)
- ☑ Shared contracts `src/contracts.ts` (content types, store API, path engine, activity props, routes)
- ☑ Router `src/nav.ts`, design tokens `src/index.css`, speech `src/ui/speech.ts`, `src/App.tsx` screen switch
- ☑ Sync script `scripts/sync-to-project.sh` → `/mnt/project-files/kidsapp-main/app/`

## Sprint 1 — Parallel build (4 workstreams, separate folders) ☑
| Stream | Folder | Delivers |
|---|---|---|
| ☑ Data ("backend/database") | `src/data/` | IndexedDB schema (idb), `useAppStore`, `pathEngine`, backup/import, delete-all, unit tests |
| Content | `src/content/`, `scripts/validate-content.ts` | All 96 week stubs (titles/words/strands), Sprouts weeks 1–4 fully authored (24 lessons), placement items, S1 checkpoint, story cards + stories, zod validation |
| Lessons | `src/lessons/` | One component per activity type + registry; robot board; calm feedback; celebration |
| Screens & UI kit | `src/screens/`, `src/ui/` | All 12 screens, Pip/character art, picture registry, buttons, top bar, parent lock UI |

## Sprint 2 — Integration ◐ (tsc clean, 127 tests, build OK)
- Wire, `npm run typecheck`, `npm run build`, quick smoke click-through (headless), fix seams.

## Sprint 3 — Sprouts S1 complete ☑ (weeks 1–12, checkpoint; pockets not yet)
- Author weeks 5–12 (48 lessons) + S1 checkpoint + practice pockets.

## Sprint 4 — Sprouts S2 content ☑ (weeks 13–24); graduation ceremony in Sprint 5
- Weeks 13–24, Silliness dial, apple bias lab, graduation ceremony, certificate.

## Sprint 5 — Polish ◐ (integrator pass done 2026-11-29)
- ☑ Playthrough of all 144 Sprouts lessons (Playwright, 1180×820 + 820×1180): no crashes, no overflow, no ❓, no child targets <64px
- ☑ Reduced motion follows the device at runtime (OR profile toggle); graduation is a still picture under reduced motion
- ☑ Graduation moment + Pip's Builders look + printable certificate (parent area); final S2 checkpoint reachable from week 24
- ☑ Practice pockets (pathEngine + path side stop + pocket screen + grown-up summary), 14 new tests
- ☐ Offline check on a real iPad (Safari, add to home screen), contrast audit (axe-core), WebKit run

## Later (when Leo asks)
- Test & validation pass (unit, Playwright WebKit, axe-core), child usability checklist (CURRICULUM §11).

---
# Phase 2 — Builders (6–10) and Labs (11–15) — started 2026-11-29 05:20Z (12:20 AM ET)

Leo's ask: build the Builders and Labs modules the same way, document everything, publish artifacts.
Contracts extended (src/contracts.ts, "Builders & Labs (Sprint 6)"): new Activity types blockCode, spinner, trendLine,
trainModel, chartLab, promptLab, factCheck, codeLab (pylite Python subset), tokenLab, rubric, writeUp; teachPip 'edge'
mode; sillinessDial dialLabels; AppState savedWork/saveWork/labsStreak/exportPortfolio; ProfileSettings labsStreak/labsTheme;
ActivityProps division/saveWork.

## Sprint 6 — Platform + activities (parallel) ◐
| Stream | Folder | Delivers |
|---|---|---|
| Lessons-B | src/lessons/ (Builders files) | BlockCode (+maze, helper compare, code view), Spinner, TrendLine, TrainModel, ChartLab, PromptLab, FactCheck; teachPip edge; dial labels |
| Lessons-L | src/lessons/pylite/, CodeLab, TokenLab, Rubric, WriteUp | Python-subset interpreter with tests; Labs activities |
| Platform | src/data, src/screens, src/ui | savedWork store, Labs streak, Pip's Workshop (Builders), Lab Log (Labs), Labs maker-lab look + dark mode, division-aware path map, placement for 7–15, Builders/Labs checkpoints UI, graduation to Labs, portfolio export |
| Content infra | src/content/schema.ts, validate.ts, path.ts, build.ts, index.ts | Schemas + validation for new types; division-aware copy limits; registers section files |
| Content B1/B2/B3/L1/L2/L3 | src/content/builders/, src/content/labs/ | 36 + 36 weeks × 6 lessons |

## Sprint 7 — Integration + playthrough of all 432 new lessons ☑ (2026-11-29)
- ☑ Playwright playthrough of all 216 Builders + 216 Labs lessons through the real UI (1180×820 + 820×1180): 432/432, 0 failures, 0 console errors, 0 overflow, 0 ❓, targets ≥56 (Builders) / ≥44 (Labs)
- ☑ Checkpoints B1–B3, L1–L3; placement 9–10 and 13–15; Builders → Labs graduation; Labs graduation; Lab Log + portfolio export; streak chip light/dark
- ☑ Labs dark mode ink (characters, icons, charts); JetBrains Mono bundled; target sizes; 2 content fixes (+ validator rule)
- ☑ FR-49 timer options (default 30), storage.persist(), build runs the content validator, code split (main chunk 132 kB)
## Sprint 8 — Documentation + artifacts (README, user guide, architecture, content guide, stakeholder page) ☐
