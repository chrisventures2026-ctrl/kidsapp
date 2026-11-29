# spec agent — REPORT

**Output:** `docs/SPEC.md` (v2, replaces the original PRD/SPEC for execution). The original stays untouched in `docs/original/`.

## What changed and why

The v1 SPEC could not be executed as written: its fill algorithm could not see its boundaries, its "offline-first" had no service worker, its schemas were Zod 3, and its safety story rested on a parent toggle being presented as COPPA consent. v2 keeps the original structure (vision, non-goals, stack, FR numbering, schemas, Safari constraints, milestones, QA checklist) and:

1. **Removes runtime cloud AI from v1** (C1). Stories are pre-generated at build time for all 256 prompt combos × 3 bands with Claude Haiku 5.5, validated by Zod, checked automatically and **reviewed by a human**, then shipped as static JSON. The generation script, review CSV, apply/translate/build/validate steps are specified (§6). Runtime Tier 3 is kept as Appendix B (Phase 3, counsel sign-off, designed to collect no PI). Tier 1 (Apple Foundation Models) moves to Appendix C (native wrapper only).
2. **Fixes every technical error** in handoff section B and adds the missing FR sections (i18n, audio, a11y, offline/SW, security headers, entitlements, aggregate counters).
3. **Rewrites all schemas in Zod 4** and moves derived values into selectors. All code in §4 and §6 was type-checked with `tsc --strict --noUncheckedIndexedAccess` (zod 4.6.7, TypeScript 7.0.2, `@anthropic-ai/sdk` 1.14.0) and runtime-checked (28 assertions) in a scratch dir outside the repo; the code blocks were then extracted back out of SPEC.md and re-compiled to confirm the document matches what was checked.
4. **Adds a Decisions log** (D-01…D-27), **Milestones 0–6** with runnable verification commands, and a **Deck ↔ SPEC traceability table** (38 claims).
5. **Folds in the orchestrator's cross-agent decisions** (DESIGN.md and prototype hand-offs): τ stops, session start, undo depth 50, band switching, free/paid split, text-safe colours, naive-Bayes classifier from `prototype/`, prototype tests as source of truth, largest-remainder rounding, °C slope recomputation, robot-engine outcomes and block paths, art rules, gate input normalisation, measured Node perf numbers.

## Changelog keyed to handoff IDs

**A. Cross-document contradictions**
- A1: Primary UI language + optional second language (FR-002); "Multilingual" everywhere; Translation lab EN→ES/FR, ZH later (FR-303, D-12).
- A2: 12-term dictionary (FR-601, `DictionaryTermIdSchema`, D-13).
- A3: Text code only for 7–8; pseudo-Python default + optional JS tab (FR-104, D-11).
- A4: Design tokens + shape glyphs ◆▶↻●✕ (FR-103, `LOGIC_CATEGORY_STYLE`, D-09).
- A5: 60–100 °F, clamp ≥0, °C option with recomputed slope (FR-306, D-16).
- A6: τ ∈ [0.1, 1.5], 5 stops 0.1/0.3/0.6/1.0/1.5, numbers only 7–8, τ = 0 impossible (FR-304, D-15).
- A7: "Is it an apple?" with the specified training/test items; 9 red + 1 green unplugged page (FR-305, D-14).
- A8: Absolute arrows for 3–6, relative + IF/ELSE + loops for 7–8, one engine (FR-105, `BLOCKS_BY_BAND`, D-10).
- A9: Prompt enums win; `TRIES_AGAIN`; wireframes must use enum vocabulary (FR-401).
- A10: Vol 1 = 5–6, Vol 2 = 3–4, Vol 3 = 7–8 (§1).
- A11: Claude Haiku 5.5, `claude-haiku-5-5`, $0.10/$0.50 per 1M (build time only, D-02); competitor model names removed.
- A12: Milestone 4 verifies **3** age bands.
- A13: Scanner is a bridge utility, not a lab (§3.6 title, repo layout).

**B. Technical errors**
- B1: Region-ID label map, forgiving taps, SVG path fill for vector spreads, command undo (50), scanline fill only for freehand (§2, FR-101/102/109, D-03/D-04).
- B2: Vector PDF Letter 612×792 pt + A4 595×842 pt; 300-DPI PNG fallback 2550×3300 / 2480×3508 (§2, FR-107, D-05).
- B3: Serwist precaching + `/offline` + offline E2E (FR-901–906, D-06).
- B4: `navigator.storage.persist()`, Add-to-Home-Screen guide, backup export/import (FR-603, FR-903, §5.5).
- B5: IndexedDB (`idb-keyval`) for artwork; localStorage only for settings (FR-904).
- B6: Zod 4 syntax (`{ error }`, `z.uuid()`, `z.iso.datetime()`, `z.strictObject`), hex regex fixed, disclosure rendered client-side (§4.1, FR-404).
- B7: Selectors for N, mode (list), P, shares, line, prediction; all edge cases specified (§4.2, FR-203, FR-306).
- B8: Guess card → empirical draw → compare; 10-spin tally for 7–8 (FR-204).
- B9: Tier 1 only in a native wrapper, Phase 3 (Appendix C, D-24).
- B10: Playwright WebKit projects 1180×820 (primary), 1366×1024, 1024×768 (§5.7, §7).
- B11: Node bench budgets in CI + on-device WebKit trace as the acceptance test; prototype Node numbers recorded (FR-102).
- B12: Coarse-to-fine Magic Fog; no "latent" (FR-301, D-18).
- B13: Orientation-distinct markers, homography, white balance, per-region coverage, warped photo as skin (FR-501–505, D-19).
- B14: 2-digit × 1-digit gate, audio only "Ask a grown-up", no long-press, NFKC input, 30 s lockout (FR-004, D-17).
- B15: New FR sections: i18n (FR-701–704), audio pipeline (FR-751–754), a11y (FR-801–806), offline (FR-901–906), security headers/CSP/rate limiting/secrets (FR-1001–1005), entitlements & paywall (FR-1101–1106), error/empty states (FR-006), deployment target (§2, D-23).

**C. Safety / legal**
- C1: No runtime cloud call in v1; build-time pre-generation with human review; parent area is a product setting, not COPPA VPC; no consent flag in any request schema; Tier 3 in Appendix B (D-01).
- C2: "EU KIDS Act" removed; DSA Art. 28 + Commission 2025 minors guidelines + UK AADC; DFA pending (non-goal 4, Appendix A).
- C3: COPPA dates and "$53,088 as of 2025, adjusted annually" (non-goal 1, Appendix A, traceability 25).
- C4: Disclosure client-rendered, parent-facing, "AI-assisted, human-reviewed"; Art. 50 date with [VERIFY] (FR-404).
- C5: Gate before external links/purchases; no third-party analytics; scanner free; 3.1.3(c) for B2B (non-goals 3/5, FR-1101–1106).
- C6: First-party aggregate counters, no identifiers, k = 10, off until counsel (FR-1201–1203, D-21).
- C7–C9: Deck-only claims; listed as "Out of scope" in the traceability table, not repeated as fact in the SPEC.

**D. Product / pedagogy**
- D1: Inspector → "How it works (for grown-ups)" behind the gate (FR-005, FR-607, D-25).
- D2: "Local data & backups", "Progress (stored on this iPad only)" (FR-603, FR-606).
- D3: Character table + human-authored master art with provenance file (§1, FR-109).
- D4: Age-band table rebuilt (§1).
- D5: Per-session timer, sand-timer icon 2 min before, Off = `null`, session start rule (FR-604).
- D6: "Look out the window" quick mode + sample seasons (FR-201).
- D7: "el coche rojo grande" / "la grande voiture rouge" (FR-303).
- D8: Glyphs, patterns and word labels for colour-coded meaning (FR-305, FR-802).

## Deliberately not changed
- The Design doc and the deck (other agents own them). Conflicts found are listed below.
- The original files in `docs/original/`.
- Business figures (prices, royalties, market sizes): the SPEC only restates the $29.99 / $60–$199 tiers the deck already uses.

## Conflicts for other agents
- **DESIGN.md classification table vs engine:** DESIGN expects the red ball to read "Apple, medium" with red apples only, and the tomato to become "Not sure" with green apples added. The naive-Bayes engine (prototype + `hasLeafyCrown`) gives red ball ≈ 33% Uncertain / ≈ 18% Not apple, and tomato ≈ 97% / 95% Apple (fooled). I tried adding crowned negative examples (pineapple, strawberry, carrot): that does not bring the tomato down far enough and breaks the green-apple bias lesson (green apple stays "Apple" with red apples only), so I did not adopt it. Recommend DESIGN changes its targets; the SPEC says the prototype tests are the source of truth.
- **Prototype constants to change when ported:** τ stops (prototype 0.4/0.7 → 0.3/0.6), `MAX_STEPS` 500 → 200, `MAX_LOOP_TIMES` 10 → 5 (min 2), classifier needs `hasLeafyCrown`, `FillHistory` cap → 50. Prototype `StoryGenerationRequestSchema` with `cloudStoriesEnabled` is superseded by `Phase3StoryRequestSchema` (no consent flag). Block names in the SPEC now follow the prototype (`MOVE`, `LOOP`, `IF_OBSTACLE`, `STOP`; field `kind` instead of `type`, plus a UI `id`).
- **Deck:** rows marked "Not supported" in SPEC §9 need deck edits (Fruit vs Toy, voice-read gate, consent claim, on-device $0 AI tier, cloud-fallback cost, Vol 1 ages, 6 → 7 milestones).

## Open questions for the founder
1. **Review capacity:** who reviews 768 EN stories (plus each translation), and is the launch gate "all 256 combos approved per band" or a smaller set with fallbacks? (FR-406 default: 256.)
2. **Translations at launch:** which of ES/FR/ZH stories ship at launch? Native-speaker reviewers per language?
3. **Audio production:** human voice actors or reviewed pre-rendered TTS, per language (FR-752)? Story audio volume is large (up to 3,072 stories × paragraphs).
4. **Payments on web:** which payment provider, and is an offline signed licence code acceptable UX for parents (FR-1103)?
5. **Expansion packs and school seats:** in scope for v1 or later (FR-1101, FR-1106)?
6. **Metrics:** do you want counsel to review the aggregate counters before launch so the deck KPIs can be measured (FR-1203)?
7. **ZH story length** in characters per band (FR-404 placeholder 300–1,000 / 450–1,200 / 600–1,500).
8. **Deployment:** confirm Vercel (D-23) and data region.
9. **Classifier lesson:** accept "tomato fools the robot even with fair data" as the edge-case lesson (current engine behaviour), or fund content/engine work for a tomato that becomes "Uncertain"?
10. **Counsel review list:** COPPA position (no PI collected), Art. 50 wording, copyright posture of AI-assisted human-edited stories, Appendix B design if ever built.

## Verification performed
- Scratch dir `/tmp/claude-0/zodcheck` (outside the repo): `npm i zod@4 typescript @anthropic-ai/sdk @types/node tsx`; `npx tsc --noEmit --strict -p .` passes for schemas, selectors and the generation script; `npx tsx check.ts` passes 28 assertions (Zod 4 parsing, strict-key rejection, word-count refinement, logit-gap rule, stats edge cases, largest-remainder sum = 100, regression clamp and °C slope 4.32, softmax τ guard) and prints the classifier table used in FR-305.
- `zodOutputFormat(StoryDraftSchema)` converts to a JSON-schema output format with SDK 1.14.0 (constraints moved to descriptions and re-validated client-side).
- The three `ts` code blocks were extracted from `docs/SPEC.md` and re-compiled: pass.
- The generation script was **not run** against the API (no key used; not required).

## Items marked [VERIFY] / [COUNSEL] in the SPEC
Next.js 16 / Serwist / Turbopack build interaction; `next-intl` API on Next 16; jsPDF/svg2pdf versions; `js-aruco2` licence; camera in standalone PWA on iPadOS 26; canvas area limit; Vercel firewall; EU AI Act Art. 50 status; Digital Fairness Act status; AAP/WHO wording; colour-blindness prevalence figure; App Store rules on external purchase links; batch API + structured outputs; all legal positions.
