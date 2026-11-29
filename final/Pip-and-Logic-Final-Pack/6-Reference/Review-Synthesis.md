# Pip & Logic — Final Synthesis (orchestrator hand-off)

**Date:** 2026-11-27 · **Branch:** `main` (all agent branches merged)

## Verdict: do the original documents serve the objective?
**Partly.** The product vision, pedagogy and privacy posture are strong and consistent. As a *build spec* and an *investor
deck*, the originals had blocking problems:

| Area | Verdict | Most serious issue |
|---|---|---|
| PRD/SPEC | ❌ not executable as written | The flood fill could not see the SVG boundaries; Zod 3 syntax with bugs; no service worker despite "100% offline"; Tier 1 AI was not technically possible in a PWA |
| Design doc | ⚠️ good direction, inconsistent | It contradicted the SPEC on the colour→logic map, dictionary, languages, code language, ranges and lab items; wrong Spanish example; a malformed table; the gate was bypassable |
| Pitch deck | ⚠️ persuasive, partly inaccurate | "EU KIDS Act" does not exist; brain stat misquoted; the math-gate toggle was presented as COPPA consent; base iPad price wrong; KPIs that can't be measured under "no analytics" |
| Cross-doc | ❌ | 13 direct contradictions (handoff/00-CONTEXT.md §A) |

## The biggest improvement adopted
**Pre-generated, human-reviewed story library instead of runtime cloud AI (v1).** The prompt space is closed
(4×4×4×4 = 256 combos × 3 bands), so every story is generated at build time with Claude Haiku 5.5, validated, reviewed by a
person, and shipped as static JSON. This removes the false COPPA-consent claim, the spoofable consent flag, the runtime
moderation pipeline and per-child AI cost, and the app works fully offline. Runtime generation is kept as a deferred,
counsel-gated Appendix B.

## Deliverables
| File | What it is |
|---|---|
| `docs/SPEC.md` | Corrected v2 SPEC (Claude Code-ready): decisions log D-01…D-27, milestones M0–M6 with runnable verification, Zod 4 schemas compiled with `tsc`, build-time story pipeline, deck↔SPEC traceability |
| `docs/DESIGN.md` | Corrected v2 Design doc: rebuilt age-band and lab×band matrices, WCAG contrast table + text-safe colours, shape glyphs, redrawn wireframes, character sheet, calm-copy table |
| `docs/DECK-CORRECTIONS.md` | Slide-by-slide fact-check (~65 claims) + investor narrative gaps |
| `docs/Pip_and_Logic_Stakeholder_Pitch_Deck_v2.pptx` | Corrected deck, formatting preserved, sourced speaker notes |
| `prototype/` | TypeScript reference engines (stats, regression, temperature, classifier, robot, region fill, parent gate). **78/78 tests pass, tsc clean** |
| `handoff/*-REPORT.md` | Per-agent changelogs and open questions |

## Reconciliation done by the orchestrator after the merges
- DESIGN.md classifier table re-targeted to the engine's actual behaviour. The tomato "fools" the robot even with fair data, which turns into a second lesson: *confident ≠ correct*.
- Prototype constants aligned to the SPEC: Silliness stops 0.1/0.3/0.6/1.0/1.5, step cap 200, loop count ≤5. Two tests were restructured to match; 78/78 still pass.

## Remaining work (not done)
- Prototype still lacks the SPEC's `hasLeafyCrown` feature (port it in M3 and re-pin the classifier tests).
- On-device A16 WebKit performance trace (Node numbers: labelling 88–142 ms, full-page fill 6–9 ms).
- Deck claims still marked [VERIFY]/[SOURCE NEEDED] (see DECK-CORRECTIONS.md). The KDP royalty chart on slide 9 is unchanged.
- The story-generation script was never run against the API.

## Founder decisions needed
1. Who reviews 768 EN stories (+ translations)? Which languages ship stories at launch?
2. Audio: voice actors or reviewed TTS?
3. Web payments provider / licence-code UX; App Store IAP for the native app.
4. Accept the "tomato fools the robot" lesson?
5. Counsel review: COPPA no-PI position, aggregate KPI counters, Art. 50 wording, AI-assisted story copyright.
6. Investor gaps: traction, team slide, CAC/LTV.
