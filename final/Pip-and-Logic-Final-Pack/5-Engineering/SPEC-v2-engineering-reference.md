# Pip & Logic — Technical Specification v2 (SPEC.md)

**Complete technical specification, safety architecture and milestone execution plan.**

| Field | Value |
|---|---|
| Version | 2.1 (learning-path update, 29 Nov 2026) · 2.0 (supersedes `docs/original/Pip__Logic___Updated_Product_Requirements_Document_PRD__Claude_Code_Spec.md`) |
| Date | 2026-11-27 (v2.0) · 2026-11-29 (v2.1) |
| Status | Draft for founder approval |
| Companion docs | **`docs/CURRICULUM.md`** (learning path: divisions, weeks, placement, graduation, motivation; v2.1), **`docs/DESIGN.md`** (UX and visual source of truth; agrees with this SPEC), `prototype/` (reference engines with tests: classifier, stats, regression, temperature, robot engine, region fill, parental gate), Stakeholder deck |
| Change record | `handoff/spec-REPORT.md` (changelog keyed to handoff IDs A1–D8) |

## 0. How to use this document

- This SPEC is written for Claude Code to execute **milestone by milestone** (§7). Each milestone ends with commands that must exit 0.
- **MUST / SHOULD / MAY** follow RFC 2119 meaning.
- **[VERIFY]** marks a fact, version or behaviour that was not verified when this was written. Check it before you rely on it. **[SOURCE NEEDED]** marks a claim that needs a citation. Nothing here is a legal opinion; items marked **[COUNSEL]** need sign-off from a lawyer.
- When this SPEC and `docs/DESIGN.md` disagree, this SPEC wins for behaviour and data; DESIGN.md wins for visual styling and copy. Report the conflict in the milestone's PR.
- **Engines are ported, not rewritten.** The pure engines in `prototype/src/` (with their Vitest suites) are the reference implementation. Port them into `lib/` with their tests, then apply the constants this SPEC fixes (noted per FR). Where an expected value is given both here and in a prototype test, **the prototype test is the source of truth**; update this SPEC if they drift.
- **v2.1 learning path (29 Nov 2026).** The product is now **one app with one path in three divisions**: Pip Sprouts (3–6), Pip Builders (6–10) and Pip Labs (11–15). `docs/CURRICULUM.md` wins on divisions, weeks, placement, graduation and motivation. The founder-approved product docs in `final/src/` win on scope, price (free) and stack (Vite, no Next.js), as the Final Pack README already notes. v2.1 changes in this SPEC are marked **(v2.1)**: decisions D-28 to D-36, §1, non-goals 4 and 6, FR-001, new §3.15 and §4.3, the §7 note, §8 and Appendix D.
- FR numbers from v1 are kept. Changed requirements say **(changed)**, new ones say **(new)**, removed ones say **(removed)** and keep their number reserved.

## 0.1 Decisions log

| # | Decision | Rationale | Alternative rejected |
|---|---|---|---|
| D-01 | **No runtime cloud AI in v1.** Stories are pre-generated at build time (256 prompt combos × 3 bands), checked automatically, reviewed by a human, and shipped as static JSON (§6). | The prompt space is closed (4×4×4×4 = 256). Pre-generation gives 100% offline use, deterministic output, zero child-data flow, no runtime moderation, ~$0 marginal cost, and a stronger copyright posture through human selection and editing. A parent toggle is not COPPA verifiable parental consent, and a client-sent consent flag cannot be verified by a server with no accounts (C1). | Runtime `POST /api/story/generate` gated by a parent toggle and a client-sent `coppaConsentGranted: true` flag. Moved to Appendix B as Phase 3, needs counsel sign-off. |
| D-02 | Build-time model: **Claude Haiku 5.5** (`claude-haiku-5-5`), $0.10 in / $0.50 out per 1M tokens for prompts ≤100K tokens. Structured JSON output validated by Zod. No `temperature` parameter. | Cheapest current model; the full library costs a few dollars. Current API versions reject sampling parameters, so variation comes from deterministic per-combo prompt hints. | "Claude Haiku 3.5 / GPT-4o-mini class" (wrong model name and unverifiable competitor naming, A11). |
| D-03 | **Region-ID label map** for colouring; undo stores `(regionId, prevColor, nextColor)` commands, **50 commands max**, redo cleared on a new action (B1). | Fill on a canvas below a separate SVG layer cannot see the SVG boundaries. A label map makes a tap an O(1) lookup, and undo costs bytes instead of ~12.6 MB per ImageData snapshot. | Scanline flood fill on the bottom canvas + 10 ImageData undo snapshots (~126 MB, risks Safari canvas memory limits). Scanline fill is kept only for freehand drawing. |
| D-04 | Vector spreads paint by setting SVG `<path fill>`; the label map is used for hit-testing, the scanner and raster art. | Crisp at any zoom, cheapest to render, and the same region IDs drive print and scan. | Rasterising every fill to canvas. |
| D-05 | Print: **vector PDF** at US Letter (612×792 pt) and **A4** (595×842 pt), plus a **300-DPI PNG** fallback (B2). | A vector PDF has no DPI. A4 is needed for EU/FR. | "300 DPI vector PDF at 2550×3300 px" (self-contradictory). |
| D-06 | Offline via **Serwist** (`@serwist/next`) service worker precaching routes, spreads, story JSON and audio (B3). | "100% offline" is untestable without a service worker. | No service worker. |
| D-07 | Artwork in **IndexedDB** (`idb-keyval`), settings in localStorage. Call `navigator.storage.persist()`, prompt "Add to Home Screen", provide backup export/import (B4, B5). | Zustand `persist` defaults to localStorage (~5 MB, strings only). WebKit deletes script-writable storage after 7 days without use for sites not added to the Home Screen. | Zustand default localStorage for everything. |
| D-08 | **Zod 4** for all schemas; derived values are computed by selectors, never stored (B6, B7). | Zod 3 syntax (`errorMap`, `z.string().uuid()`) is deprecated in Zod 4; stored derived state goes stale. | Zod 3 syntax; `totalCount`, `mode`, `rainProbabilityPercent` stored in state. |
| D-09 | Colour→logic: Design tokens win, and every logic colour has a **shape glyph**: ◆ IF (amber), ▶ move (blue), ↻ loop (purple), ● start (green), ✕ bug (coral) (A4). | Red/green colour-vision deficiency affects ~8% of boys [VERIFY: commonly cited figure for males of Northern European ancestry]. | PRD's Red=IF, Blue=THEN, Green=LOOP. |
| D-10 | Coding: ages 3–6 use **absolute arrows** (↑→↓←); ages 7–8 use relative turns + IF/ELSE + loops. One engine runs both (A8). | Taking the robot's point of view for left/right is hard before about age 7. | One relative instruction set for all ages. |
| D-11 | Text code preview is **ages 7–8 only**: Python-style pseudocode by default, optional JavaScript tab (A3). | Python-style reads more like English; younger bands never see text code. | JavaScript only (PRD) or Python only (Design). |
| D-12 | Languages: UI in EN, ES, FR, ZH. Model = **primary UI language + optional second language shown alongside**. "Tri-Lingual" is renamed **"Multilingual"**. Translation lab: EN→ES/FR at launch, ZH later (A1). | Bilingual pedagogy; ZH word order needs its own content. | 4-way exclusive switch; "tri-lingual" with four languages. |
| D-13 | Dictionary = **12 terms**: Algorithm, Loop, Data, Pattern, Sensor, Robot, Training, Model, Prediction, Bias, Prompt, Probability (A2). | Union of the two lists, capped at 12. | Two different 8-term lists. |
| D-14 | Classification: one task, **"Is it an apple?"**, using the prototype's categorical **naive Bayes** (Laplace α = 1, equal priors) plus a `hasLeafyCrown` feature so a tomato is not the same vector as a red apple (A7). Thresholds: ≥ 70% Apple, ≤ 30% Not apple, otherwise Uncertain. | "Fruit vs Toy" is confusing (a tomato *is* a fruit). The prototype engine and tests already demonstrate the bias effect. | Fruit vs Toy; green tomato; tomatillo; a hand-weighted similarity score. |
| D-15 | Temperature lab: internal τ ∈ [0.1, 1.5], `softmax(logits/τ)`; UI shows a 5-stop "Silliness" dial at **τ = 0.1 / 0.3 / 0.6 / 1.0 / 1.5**; no number shown under age 7 (A6). | τ = 0 divides by zero; numbers mean nothing to pre-readers. | 0.1–1.0, 0–100 and 0.0–1.0 in different docs. |
| D-16 | Regression range **60–100 °F**, predictions clamped to ≥0, optional °C display (A5). | With y = 2.4x − 135, 55 °F gives −3 cups. | 55–100 / 60–95 / 60–100 in different docs. |
| D-17 | Parental gate: two-digit × one-digit multiplication (e.g. 14 × 6) on a number pad; audio says only "Ask a grown-up"; **no long-press alternative** (B14). | Reading the question aloud helps a child bypass the gate; 7–8-year-olds learn single-digit times tables; children can long-press. | Single-digit multiplication read aloud; long-press. |
| D-18 | Image-gen lab: **coarse-to-fine** reveal (noise falls *and* detail rises each step). Never called "latent diffusion" in child UI (B12). | Closer to how diffusion behaves than a linear noise-opacity crossfade. | Linear opacity crossfade labelled "latent diffusion". |
| D-19 | Scanner: 4 **orientation-distinct** corner markers → homography warp → white balance from paper margin → per-region **coverage** (B13). | HSV buckets alone are unreliable under home lighting; identical markers cannot give orientation. | 4 identical markers + HSV bucket matching. |
| D-20 | Entitlements: **Free** = scanner, colouring studio, coding lab, stats lab, dictionary, parent/safety tools, 1 sample story per band, and a free **"taste" level of each AI/ML lab**; **Family** ($29.99/yr) = the 6 AI/ML labs at full depth + the full story library + print packs. Purchase UI lives only behind the parental gate. Offline-verifiable signed licence on web; StoreKit in the native app (§3.13). | The deck sells a subscription but v1 had no free/paid split. Apple 3.1.1 forbids unlocking with physical items, so the scanner stays free. | Paywalled scanner; QR/book unlocks. |
| D-21 | Analytics: **first-party aggregate counters only** (no identifiers, day granularity, k-anonymous reporting), **disabled by default** until counsel signs off (C6). | Deck KPIs need measurement; Kids Category forbids third-party analytics. | Third-party analytics SDK; or no measurement at all. |
| D-22 | Pre-recorded audio for every child-facing string; `speechSynthesis` only as a fallback (B15). | iPad TTS voices for ZH/FR vary by device; pre-readers depend on audio. | `speechSynthesis` as primary. |
| D-23 | Deployment: **Vercel** (Next.js server output, headers from `next.config.ts`) [VERIFY plan/region]. | First-class Next.js 16 support; headers and the future metrics route need a server. | Static export to a CDN (cannot set headers from Next config; viable fallback). |
| D-24 | Apple Foundation Models (Tier 1) are **out of the PWA**; possible only in the Phase 3 native wrapper (B9). | The framework is Swift-only (iOS/iPadOS 26+), needs Apple Intelligence hardware (A17 Pro / M1 or later) and cannot be called from a web page. | "Apple Foundation Models via WebKit native extensions" (does not exist). |
| D-25 | Developer Activity/Backend Inspector removed from the child's top bar; becomes "How it works (for grown-ups)" behind the gate (D1). | Raw JSON and model weights are not child UI. | Inspector in the child's top bar. |
| D-26 | Age band: a child may switch freely to any band **at or below** the parent's default; switching above it, or changing the default, needs the parental gate. | Lets a child step down when a task is too hard without letting them skip into content the parent has not chosen. | Free switching in every direction; or gate on every switch. |
| D-27 | **Text-safe colour variants** for any text or thin icon on light backgrounds: green #15803D, amber #B45309, coral #BE123C, teal #0F766E. The crayon hexes stay for fills. | The crayon hexes fail WCAG AA contrast as text on paper/white (see DESIGN.md contrast table). | Using crayon hexes for text. |
| D-28 | **(v2.1)** One app, one continuous path in **three divisions**: Sprouts 3–6 (sections S1, S2), Builders 6–10 (B1–B3), Labs 11–15 (L1–L3); 24 / 36 / 36 weeks in 12-week sections. Replaces separate Pip & Logic and Pip Labs apps. | Graduation is real; progress and the Word Book carry over; one codebase and one set of engines. | Two or three apps with export/import between them. |
| D-29 | **(v2.1)** Every week has **6 lessons in a fixed order**: Word of the week, Watch Pip, Try it, Fix it, Mini project, Unplugged + talk card. Path content lives in Zod-validated JSON (`content/path/`, §4.3). | A steady rhythm for children; 96 weeks can be authored without code changes. | Free-form units per lab. |
| D-30 | **(v2.1)** Placement: a grown-up's **age range** suggests a start stop (`suggestStartStop`, §4.3); an optional placement check may move the child; the grown-up confirms. Replaces the child band switcher of D-26 / FR-001. | Ages 6 and 10/11 sit on division edges; skill, not age, decides. | Band chosen by age only; free child switching. |
| D-31 | **(v2.1)** Up to **6 nameless avatar profiles** per device (animal + colour; `ProfileSchema` is a strict object with no name, birthdate or photo). [COUNSEL] | Siblings share iPads; avatars keep the no-PI position. | One path per device; named profiles. |
| D-32 | **(v2.1)** Motivation for 3–10: a collection that **only grows** (Pip's Garden, Pip's Workshop). Checkpoints every 12 weeks, never scored for the child. Optional "one new lesson a day" pacing (grown-up). | Duolingo-style structure without the pressure mechanics that non-goal 4 forbids. | Daily streaks, hearts, XP. |
| D-33 | **(v2.1)** Labs only: a **weekly streak** (Monday–Sunday, ≥1 finished lesson), 2 free freezes per section used automatically, no notifications, calm reset copy, grown-up off switch (`labsStreak`, §4.3). [COUNSEL] | Founder decision; a weekly count rewards a steady habit without daily pressure. | Daily streak; no streak at all. |
| D-34 | **(v2.1)** **Practice pockets**: 2–3 extra lessons when most checkpoint answers on a strand are missed, or the full hint is used 3+ times in a Fix it lesson. Optional; never block. | Smaller steps where a child struggles (founder meeting, 29 Nov 2026). | Hearts/lives; forced repeats. |
| D-35 | **(v2.1)** The **maze solver** (formerly Pip Labs "Code Pip") moves to Builders B2, weeks 19–23, after coding basics and prompt weeks. | Founder meeting: teach coding basics and prompts before the maze. | Maze solver as the first 9–12 activity. |
| D-36 | **(v2.1)** Closed sandbox for **every** age, including 13–15: no runtime model calls in v1 (extends D-01 to Labs). | Same privacy and cost model for the whole path. | Live AI for teens. |

# 1. Product vision, scope and hard non-goals

## Vision

**Pip & Logic** is an iPad-first Progressive Web App (PWA) and physical colouring-book companion with **one learning path for ages 3–15 in three divisions** (v2.1, D-28): **Pip Sprouts** (3–6), **Pip Builders** (6–10) and **Pip Labs** (11–15). The bands, labs and FRs below were written for ages 3–8 and now map onto Sprouts and the first half of Builders (table below); Labs is specified in `final/src/pip-labs-requirements.md`. It introduces children to foundational AI-age concepts: simple coding, statistics and probability, machine learning (classification and regression), image generation, robot AI, language translation and large language models (LLMs). The product bridges hands-on physical activity (colour-by-code paper pages) with tactile digital interaction (touch canvas, block coding and interactive simulation labs).

## Divisions and sections (v2.1, D-28)

| Division | Ages | Sections (suggested ages) | Weeks | Former band in this SPEC |
|---|---|---|---|---|
| **Pip Sprouts** | 3–6 | S1 Little Sprouts (3–4) · S2 Big Sprouts (5–6) | 24 | Band 1 (3–4) = S1 · Band 2 (5–6) = S2 |
| **Pip Builders** | 6–10 | B1 Starter (6–7) · B2 Maker (7–9) · B3 Senior (9–10) | 36 | Band 3 (7–8) ≈ B1–B2; B3 takes over the Pip Labs 9–10 band |
| **Pip Labs** | 11–15 | L1 Starter (11–12) · L2 Maker (12–14) · L3 Pro (13–15) | 36 | — (Pip Labs requirements) |

The internal `AgeBand` enum below stays as the **difficulty level** of lab variants: a lesson in S1 uses `'3-4'` variants, S2 uses `'5-6'`, Builders uses `'7-8'` variants or richer. It is no longer something a child picks (FR-001, v2.1).

## Target age bands (difficulty levels)

| Age band | Persona | Pedagogical focus | Story length | Palette | Coding blocks | Text code | Numbers shown |
|---|---|---|---|---|---|---|---|
| **Band 1 (3–4)** | Emergent Explorers | Pattern matching, cause and effect, simple icon logic | 200–400 words | 4 colours | Absolute arrows (↑→↓←), Paint; 3-step First/Next/Last strips | Never | Counts only; no %, no τ |
| **Band 2 (5–6)** | Pattern Builders | Sequences, Loop ×2–5, basic stats, supervised ML sorting | 300–450 words | 8 colours | Absolute arrows, Paint, Loop | Never | Counts and bar charts; no % |
| **Band 3 (7–8)** | Junior Architects | Branching logic, probability, regression, prompt tuning, debugging | 400–600 words | 16 colours | Step forward, Turn left/right, Paint, Loop, IF obstacle / ELSE, Stop | Pseudo-Python (default) + optional JS tab | %, τ, y = mx + b |

All bands get audio for every child-facing string (FR-003).

## Characters and IP (D3)

| Character | Who | Prompt enum |
|---|---|---|
| **Pip** | A kind, curious robot; the main character | `PIP_ROBOT` |
| **Logic** | A curious cat who asks "why?" | `LOGIC_CAT` |
| **Data Duck** | Collects and counts things | `DATA_DUCK` |
| **Byte Bunny** | Builds and tries again | `BYTE_BUNNY` |

All master vector art (characters, spreads, scenes) MUST be **human-authored**; each asset carries a provenance entry in `content/provenance.csv` (author, date, tool). This underpins the copyright posture the deck relies on [COUNSEL]. The full character sheet lives in the Design doc.

## Book volumes (A10)

Vol 1 = **Ages 5–6** (core band), Vol 2 = Ages 3–4, Vol 3 = Ages 7–8. The 9-red + 1-green apple unplugged page (A7) is the same in every document.

## Strict non-goals and regulatory guardrails

1. **No child personal information (PI).** No child accounts, names, birthdates, email addresses, voice recordings, photos sent off-device, persistent identifiers or tracking cookies. Artwork and canvas state stay in on-device IndexedDB; settings in localStorage. **v1 makes no runtime network request that carries child data**; the only optional request is the aggregate counter batch (FR-1201), which carries no identifiers and is off by default. This design is intended to stay outside the collection triggers of the FTC's amended COPPA Rule (published 22 Apr 2025, effective 23 Jun 2025, compliance deadline **22 Apr 2026**; civil penalties up to $53,088 per violation **as of 2025, adjusted annually for inflation**) [COUNSEL]. The parent area is a *product setting*, **not** COPPA "verifiable parental consent".
2. **No open-ended chat or free-text input for children.** Prompts are built only from allowlisted visual enum cards validated by Zod. v1 has no runtime model call at all.
3. **No third-party ads, analytics or tracking SDKs.** No external scripts. Required for Apple App Store Kids Category (**Guideline 1.3**) and consistent with **GDPR Article 8**. Kids Category also requires a **parental gate before any external link or purchase** (FR-004).
4. **No compulsive streaks or dark patterns.** *(v2.1, D-33: the one exception is the Pip Labs (11–15) **weekly** streak with automatic freezes, no notifications and a grown-up off switch [COUNSEL]. Everything else in this item applies to all ages, and Sprouts and Builders have no streak of any kind.)* No daily streaks, countdown-pressure timers, loot mechanics, push notifications or purchase prompts shown to children. A parent-set per-session wind-down timer (FR-604) supports the intent of the EU **Digital Services Act Art. 28** and the European Commission's **2025 Guidelines on the protection of minors** under it, and the UK ICO **Age-Appropriate Design Code**. The proposed EU **Digital Fairness Act** (addictive design) is pending and should be tracked [VERIFY status]. Screen-time guidance: AAP and WHO advise about 1 hour/day of high-quality screen time for ages 2–5 [VERIFY exact wording per source].
5. **No physical-book unlocks.** The Snap & Lock scanner is free and un-gated, and no digital feature requires a book purchase (Apple **Guideline 3.1.1** forbids unlocking content with QR codes, AR markers or physical items).
6. **No microphone or speech recognition.** `SpeechRecognition` and microphone capture are prohibited ("Mic Ears" in the Robot lab is simulated). *(v2.1: Pip Labs (11–15) may capture sound samples for its on-device classifier, on-device only and only while collecting; Sprouts and Builders never use the microphone.)*

# 2. Technical stack and repository structure

## Core stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript `strict` + `noUncheckedIndexedAccess` | Pin exact versions in M0 [VERIFY current 16.x]. |
| Package manager | pnpm | Lockfile committed; CI uses `--frozen-lockfile`. |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens in `app/globals.css`) + shadcn/ui (Radix), `sonner`, `tw-animate-css` | Tokens from DESIGN.md (Paper #FCFBF7, Ink #18181B, Crayon Green #22C55E, Blue #2563EB, Purple #9333EA, Amber #F59E0B, Coral #F43F5E, Teal #0D9488 for fills) plus text-safe variants `crayon-green-text` #15803D, `crayon-amber-text` #B45309, `crayon-coral-text` #BE123C, `crayon-teal-text` #0F766E for text and thin icons (D-27). |
| Fonts | Fredoka (display), Nunito (body), JetBrains Mono (code) via `next/font` (self-hosted at build, works offline) | Nunito/Fredoka have no CJK glyphs: ZH falls back to the system font stack (`"PingFang SC", system-ui`). |
| State | Zustand. Settings: `persist` → localStorage. Artwork/backups/licence: IndexedDB via `idb-keyval` (custom store, not `persist`) | §3.11 (FR-90x). |
| Validation | **Zod 4** | §4. |
| i18n | `next-intl` without locale routing (client-side catalogue switch) [VERIFY API for Next 16] | §3.8 (FR-70x). |
| Offline | Serwist (`@serwist/next`) | Serwist's Next plugin builds with webpack; Next 16 builds with Turbopack by default, so use `next build --webpack` unless Serwist's Turbopack support is confirmed [VERIFY]. |
| Print | `jspdf` + `svg2pdf.js` (client-side, offline) [VERIFY versions] | §2 Print. |
| Tests | Vitest (unit, `happy-dom`), `vitest bench` (perf budgets), Playwright **WebKit** (E2E), `@axe-core/playwright` (a11y) | §7. |
| Build-time only | `@anthropic-ai/sdk`, `@resvg/resvg-js` (spread rasterising), `tsx` | Never bundled into the client; enforced by ESLint `no-restricted-imports` in `app/`, `components/`, `lib/`. |

## Canvas and colouring engine (B1, D-03, D-04)

**Assets per spread** (authored by humans in `content/spreads/<spreadId>/`):
- `lineart.svg`: pure #000000 strokes, closed paths.
- `regions.svg`: one closed `<path id="r<N>">` per fillable region, `N` = 1…65535, plus `data-code` (the colour-by-code key for print).

**Build step** (`pnpm build:spreads`, Node, `@resvg/resvg-js`):
1. Rasterise `regions.svg` at 2048 px on the long edge with `shape-rendering="crispEdges"`, each path filled with a unique colour encoding `N`.
2. Rasterise `lineart.svg` at the same size, threshold, **dilate the ink mask by 1 px** (absorbs anti-aliasing) and write label 0 (boundary) there.
3. Emit `public/spreads/<id>/labels.bin` (run-length encoded `Uint16Array`, little-endian; server applies Brotli), `regions.json` (id, `data-code`, area, label-space centroid / pole of inaccessibility for print numbers) and copy both SVGs.
4. Fail the build (`pnpm check:spreads`) if any region has 0 pixels, any ID is duplicated, a path is not closed, there are more than 65,535 regions, **any enclosed region is narrower than 6 px at working resolution** (the 1 px dilation swallows thinner regions), or **any line-art stroke is thinner than 3 px** at working resolution. These art rules also go into the illustrator brief in DESIGN.md.

**Runtime (vector spreads, the default):**
- Layers, bottom to top: `regions.svg` (fills) → `lineart.svg` (`pointer-events: none`).
- Tap → map pointer coordinates to label-map space → `labels[y * w + x]` (O(1)). If the label is 0 (child tapped a line), search outward up to 6 px for the nearest non-zero label (forgiving taps).
- Paint = set `fill` on `#r<N>`. Push `FillCommand { regionId, prevColor, nextColor }` to the undo stack (cap **50** commands, a few bytes each; the oldest is dropped); the redo stack is cleared on any new action. Port `FillHistory` from `prototype/src/regionFill.ts` and set the cap to 50.
- Colour-by-code: if `regions.json[N].code` maps to a logic category, highlight that block in the side panel with its colour **and glyph** (FR-103).

**Runtime (raster mode: scanned pages and freehand drawings):**
- Label map built in a **Web Worker** by two-pass connected-component labelling of the binarised line art (ink dilated by 1 px).
- Paint = write the colour into a `Uint32Array` view over the canvas `ImageData` for every pixel with that label (precomputed per-label pixel index lists). Undo uses the same `FillCommand`.
- The iterative 4-way scanline flood fill (`lib/canvas/floodFill.ts`) is kept **only** for the freehand brush layer.

**Memory:** label map 2048×1536 × 2 bytes ≈ 6.3 MB. Canvas backing scale `min(devicePixelRatio, 2)`. No ImageData snapshots are kept.

**Touch:** Pointer Events for finger and Apple Pencil; canvas containers use `touch-action: none; -webkit-user-select: none; -webkit-touch-callout: none`.

## Print exporter (B2, D-05)

- **Vector PDF:** US Letter 612×792 pt and A4 595×842 pt, 36 pt (0.5 in) margins, artwork scaled to fit while keeping the aspect ratio. Contents: line art, the colour-by-code number at each region's centroid, a key legend (colour name + logic glyph, because the print is B&W), and the 4 scanner corner markers (FR-501).
- **PNG fallback (300 DPI):** Letter 2550×3300 px, A4 2480×3508 px, pure B&W.
- Paper size comes from `ParentSettings.printPaper`; both are offered in the dialog.

## Intelligence architecture (rewritten; B9, C1)

| Tier | Where | v1? | What it does |
|---|---|---|---|
| **Build-time content pipeline** | Developer machine / CI, never the child's device | **Yes** | Generates the story library with Claude Haiku 5.5, validates it with Zod, queues every story for human review (§6). |
| **Tier 2: on-device deterministic engine** | PWA, 100% offline | **Yes (the only runtime tier)** | Canvas, coding engine, stats, all ML labs (pinned deterministic models), story library lookup by combo key. |
| **Tier 1: Apple Foundation Models** | Native wrapper only (WKWebView + Swift bridge, or a Capacitor plugin), iPadOS 26+, Apple Intelligence hardware (A17 Pro / M1 or later) | No — Phase 3 (Appendix C) | Not reachable from a PWA. |
| **Tier 3: runtime cloud generation** | Server proxy | No — Phase 3, **needs counsel sign-off** (Appendix B) | Designed to collect no PI if ever built. |

**v1 runtime AI cost: $0.** One-off build cost of the English library is a few dollars (§6.6).

## Deployment target (B15, D-23)

- Vercel, Next.js server output, HTTPS only, custom domain with HSTS. All routes statically rendered; the only route handler is `POST /api/metrics` (FR-1201), which returns 404 unless `METRICS_ENABLED=true` at build time.
- Preview deployments per PR; production from `main` after CI is green.

## Repository layout

```text
/
├── CLAUDE.md                         # Agent working rules (M0)
├── app/
│   ├── layout.tsx                    # Providers (intl, audio, stores), fonts, SW registration
│   ├── page.tsx                      # Home hub (age band + language selectors)
│   ├── color-code/[spreadId]/page.tsx
│   ├── coding-lab/page.tsx
│   ├── stats-lab/page.tsx
│   ├── ai-labs/
│   │   ├── image-gen/page.tsx        # Magic Fog (coarse-to-fine)
│   │   ├── robot-ai/page.tsx
│   │   ├── translation/page.tsx
│   │   ├── llm-temp/page.tsx
│   │   ├── classification/page.tsx
│   │   └── regression/page.tsx
│   ├── prompt-studio/page.tsx        # Card picker + story reader
│   ├── scanner/page.tsx              # Bridge utility (not a lab, A13)
│   ├── dictionary/page.tsx           # Multilingual dictionary (12 terms)
│   ├── parent/                       # Behind the parental gate
│   │   ├── page.tsx                  # Dashboard
│   │   ├── how-it-works/page.tsx     # Former "Backend Inspector" (D1)
│   │   └── redeem/page.tsx           # Licence entry
│   ├── offline/page.tsx              # SW fallback page
│   ├── sw.ts                         # Serwist service worker source
│   └── api/metrics/route.ts          # Disabled unless METRICS_ENABLED (FR-1201)
├── components/{ui,canvas,coding,labs,shared}/
├── lib/
│   ├── canvas/{labelMap.ts,regionPaint.ts,floodFill.ts,undo.ts,exporter.ts}
│   ├── engine/robotEngine.ts         # Absolute + relative instruction sets
│   ├── engine/codegen.ts             # Program → pseudo-Python / JS (7–8 only)
│   ├── scanner/{markers.ts,homography.ts,whiteBalance.ts,coverage.ts}
│   ├── labs/{fog.ts,robotSim.ts,translation.ts}
│   ├── selectors/                    # All derived values (§4.2)
│   ├── schemas/index.ts              # Zod 4 contracts (§4.1)
│   ├── storage/{idb.ts,backup.ts,persist.ts}
│   ├── audio/player.ts               # Singleton audio + speech fallback
│   ├── entitlements/{licence.ts,gates.ts}
│   └── store/{useAppStore.ts,useParentStore.ts,useArtworkStore.ts}
├── messages/{en,es,fr,zh}.json       # String catalogues
├── content/                          # Source content (not served directly)
│   ├── spreads/<id>/{lineart.svg,regions.svg}
│   ├── stories/{drafts,review,approved}/
│   ├── labs/{next-word.json,translation.json,robot-courses.json}
│   └── provenance.csv
├── public/
│   ├── audio/<lang>/<key>.m4a        # Pre-recorded audio (AAC)
│   ├── spreads/<id>/…                # Built by build:spreads
│   └── stories/<lang>/<band>.json    # Built by stories:build
├── scripts/
│   ├── stories/{generate.ts,apply-review.ts,build-library.ts,validate.ts,translate.ts}
│   ├── spreads/build.ts
│   └── check/{i18n.ts,audio.ts,no-network.ts}
├── e2e/                              # Playwright specs
└── bench/                            # vitest bench files
```

# 3. Functional requirements by module

## 3.1 FR-001 to FR-006: Home hub and global navigation

- **FR-001 (Age band switcher) (changed again, v2.1, D-30):** Replaced by path placement: the difficulty band comes from the profile's current section (S1 → `'3-4'`, S2 → `'5-6'`, Builders → `'7-8'`), and a grown-up moves a child via the start stop in the parent area (FR-1303). The v2.0 text is kept for reference. **(v2.0, D-26):** The parent sets the default band in grown-up setup (`ParentSettings.defaultAgeBand`). The top-bar pill lets a child switch freely to any band **at or below** that default; choosing a higher band, or changing the default, opens the parental gate (`bandSwitchNeedsGate`, §4.2). The selection filters templates, story length, coding block set, number display and parameter complexity per the age-band table (§1).
- **FR-002 (Language model) (changed, A1):** The parent sets a **primary UI language** (EN, ES, FR, ZH) and an optional **second language** (any other of the four, or none). Child-facing labels show the primary string with the second-language string beneath it in a smaller weight; both have audio buttons. Switching is instant, with no reload. Missing translations fall back to EN and are reported by `pnpm check:i18n`.
- **FR-003 (Pre-literate audio) (changed, B15):** Every child-facing text block and button MUST have a speaker button that plays a **pre-recorded** asset (`public/audio/<lang>/<key>.m4a`). If the asset is missing, fall back to `speechSynthesis` through the singleton wrapper (§5.2). Parent-only text MAY rely on `speechSynthesis`.
- **FR-004 (Parental gate) (changed, B14, C5):** Required before: `/parent/*`, any settings change, any external link, any purchase or licence screen, data wipe, backup export/import, and "How it works (for grown-ups)". Challenge: a random two-digit × one-digit multiplication (first operand 12–99 excluding multiples of 10 and 11, second 3–9, e.g. "14 × 6"; as in the prototype), entered on an on-screen number pad. Alternative challenge (shown if the parent taps "Different question"): "Type the year shown in words" (e.g. "two thousand and nineteen" → 2019). Audio MUST only say "Ask a grown-up" and MUST NOT read the question. No long-press bypass. Input is normalised before checking (Unicode NFKC, so full-width digits such as "８４" from a CJK keyboard are accepted; surrounding whitespace trimmed). After **3 wrong answers, a 30-second lockout** (calm screen, no countdown number) then a new question. Port `prototype/src/parentGate.ts` and its tests.
- **FR-005 (Child top bar) (new, D1):** Contains only: Home, age band, sound on/off, and a "Grown-ups" lock button. No inspector, JSON, weights or prices.
- **FR-006 (Error and empty states) (new, B15):** Every state below MUST have a calm illustrated screen with audio and a single clear action. No red alarms (Design doc §5).

| State | Message intent | Action |
|---|---|---|
| Camera permission denied | "Pip can't see. A grown-up can turn on the camera, or we can use a photo." | Upload photo / pick sample page |
| Markers not found | "Pip can see the page, but not all 4 robot bolts." | Try again (with a framing tip) |
| Storage not persisted / Safari eviction risk | Parent-facing banner: add to Home Screen, export a backup | Open backup screen (gated) |
| Storage full (`QuotaExceededError`) | Parent-facing | Export backup / delete old artwork |
| IndexedDB unavailable (e.g. private browsing) | "Your pictures won't be saved on this iPad." | Continue without saving |
| Audio asset missing | Silent fallback to speech; logged in dev only | — |
| Story not in selected language | Show EN story with the "not yet in your language" icon | — |
| Stats with N = 0 | Chart axes with "—" for P and mode | "Log today's weather" / "Try a sample season" |
| Regression with < 2 points or no x-variance | No line drawn; "Add another day" | Add point |
| Offline with update waiting | Nothing for the child; parent banner "Update ready" | Reload (gated) |
| Licence invalid or expired | Parent-facing | Re-enter code |

## 3.2 FR-101 to FR-109: Colour-by-code and simple coding lab

- **FR-101 (Colouring canvas) (changed, B1):** Render a spread with the layered architecture in §2: region fills below, line art above. Raster mode for scanned/freehand art.
- **FR-102 (Fill correctness and performance) (changed, B11):** A tap inside a region MUST paint exactly that region's pixels/path and nothing else (zero bleed, verified by tests on fixture spreads). Performance budgets: (a) **CI (Node, regression guard only):** `vitest bench` budgets in `bench/budgets.json`. Prototype measurements in Node: labelling a 2048×1536 page takes **88–142 ms** and a full-page region fill **6–9 ms**. Start budgets at labelling ≤ 300 ms and full-page fill ≤ 20 ms (≈2× measured) and tighten after the first green CI runs; region lookup ≤ 0.01 ms. Labelling of authored spreads happens at build time, and of raster art in a Web Worker, so it never blocks a tap. (b) **On-device (the acceptance test):** tap-to-paint commit < 30 ms p95 on iPad (A16, 11th gen), measured with a Safari Web Inspector Timeline trace on WebKit and recorded in `docs/qa/perf-<date>.md`. The on-device paint cost has **not been measured yet**; Node numbers do not predict it.
- **FR-103 (Colour-to-logic mapping) (changed, A4):** Logic categories use Design tokens **plus glyphs**: ◆ IF = amber, ▶ move = blue, ↻ loop = purple, ● start = green, ✕ bug = coral. Filling a region whose code is a logic category highlights the matching block in the side panel. Colour is never the only cue.
- **FR-104 (Block builder and code preview) (changed, A3, A8):** Tap-to-append and drag-to-reorder block interface. Block sets per band (`BLOCKS_BY_BAND`, §4.1). **Ages 7–8 only:** a side panel shows live **Python-style pseudocode** (default) with an optional **JavaScript** tab, generated by `lib/engine/codegen.ts` (snapshot-tested). Ages 3–6 never see text code; they see a picture strip of their blocks.
- **FR-105 (Pip execution engine) (changed, A8):** "Run" executes the program step by step on a grid. Port `prototype/src/robotEngine.ts`. It supports **absolute** moves (`MOVE` sets heading and moves one cell; ages 3–6) and **relative** moves (`STEP_FORWARD`, `TURN_LEFT`, `TURN_RIGHT`; ages 7–8), `LOOP` with a **count parameter of 2–5**, `IF_OBSTACLE` with THEN/ELSE **branches** (THEN is not a separate runnable block; the v1 `LOGIC_THEN` symbol is dropped), `PAINT` and `STOP`. **Reaching the goal ends the run successfully**, even if blocks remain. Hard cap **200 executed steps** (`MAX_EXECUTED_STEPS`; the prototype's 500 and loop maximum of 10 must be lowered when ported). The engine is pure: `run(level, program, band) → { outcome, trace, failingBlockPath }` (`RunResultSchema`, §4.1) with outcomes `GOAL | HIT_WALL | OUT_OF_BOUNDS | MISSED_GOAL` (program ended before the goal) `| STEP_LIMIT | INVALID_BLOCK`.
- **FR-106 (Visual debugger) (changed):** On failure the engine reports the failing block as an **index path** (e.g. `[2, 0]` = first block inside the loop at index 2) so nested blocks can be highlighted. Highlight it with the coral colour **and the ✕ glyph** and play a calm explanation ("Pip bumped into the wall. Which arrow should change?"). For `MISSED_GOAL`, highlight the end of the program ("Pip stopped before the flag. Add more steps?"). Ages 7–8 can step through one block at a time.
- **FR-107 (Print page) (changed, B2):** "Print page" (gated only if it opens an external app) produces the vector PDF (Letter or A4) with colour-by-code numbers and key, or the 300-DPI PNG fallback (§2).
- **FR-108 (Scribble banner):** On iPad Safari, show a dismissible parent-facing banner explaining how to turn off Scribble (Settings → Apple Pencil → Scribble) if stroke glitches occur. Dismissal persisted in settings.
- **FR-109 (Spread pipeline) (new, B1):** `pnpm build:spreads` and `pnpm check:spreads` as specified in §2. A spread without provenance in `content/provenance.csv` fails the check.

## 3.3 FR-201 to FR-206: Statistics and probability lab

- **FR-201 (Weather logger) (changed, D6):** Children tap Sunny / Rainy / Cloudy (icon + glyph + label). Two modes:
  - **Quick mode "Look out the window" (default):** the child logs today's weather, then picks a **sample season** ("Rainy Season", "Sunny Summer", "Mixed Spring", as named in DESIGN.md; `source: 'SAMPLE'`) so one session produces a useful chart. The child's own entry is visibly marked.
  - **Diary mode:** one entry per calendar day, kept on the device, for families who want to log over weeks.
- **FR-202 (SVG bar chart):** Updates immediately. Bars use colour + pattern + icon. Ages 3–4: picture-count columns (stacked icons, no axis numbers).
- **FR-203 (Live metrics) (changed, B7):** Computed only by `selectWeatherStats` (§4.2):
  - **N** = number of entries.
  - **Mode:** always a **list** (`mode: WeatherObservation[]`): one value, several values for a tie (show all of them), or empty when N = 0.
  - **P(Rain) = rainy observations / N**: a share of **observations**, not of days (a sample season or a diary can contain several observations per day). Shown as % for ages 7–8 only; when N = 0, P is `null` and the UI shows "—".
  - **Displayed shares** use **largest-remainder rounding** (`displayShares`) so the whole-number percentages always sum to 100 (naive rounding of ⅓/⅓/⅓ gives 99).
  - Port `prototype/src/stats.ts` and its tests.
- **FR-204 (Prediction wheel) (changed, B8):** (1) The child first picks a **guess card** (Sunny/Rainy/Cloudy). (2) The wheel draws from the **empirical distribution** of the current log (`drawFromEmpirical`; wheel segments sized by counts). (3) The result is compared with the guess ("You guessed Rainy. The wheel landed on Sunny."). **Ages 7–8:** a 10-spin session shows a tally next to the data bars so the frequencies visibly approach the data's proportions (law of large numbers). The wheel is disabled when N = 0. RNG is injectable for tests.
- **FR-205 (Reset and presets):** Load a sample season or clear the log (clearing asks "Are you sure?" with pictures, not a gate).
- **FR-206 (Band variants) (new):** 3–4: counting and more/less with picture columns. 5–6: bar chart and mode. 7–8: P(%) and the 10-spin wheel tally.

## 3.4 FR-301 to FR-307: Interactive AI and ML labs

- **FR-301 (Image generation "Magic Fog" lab) (changed, B12):**
  - **UI:** pick 3 cards (WHO, PLACE, MOOD from the prompt enums) → a pre-authored human-drawn scene is the target. A 10-stop "Magic Fog" slider (100% fog → clear picture).
  - **Behaviour (coarse-to-fine):** stop `k` of K = 10 renders the target downsampled to `W / 2^(L·(1 − k/K))` (L = 5 levels) and upsampled with smoothing (big shapes first, fine lines last), then blends a seeded noise texture with opacity `σ_k = (1 − k/K)^1.5`. So each step lowers noise **and** raises detail. Pure function `fogFrame(target, k, seed)`; output is deterministic for a seed (snapshot test on a fixture).
  - **"Try another seed":** picks another pre-authored variant of the scene if one exists (button hidden if not). Child copy: "The computer starts with fuzzy static and cleans it up a little at a time." The term "diffusion" appears only in the parent explainer; "latent" is not used.
  - **Band variants:** 3–4 reveal a hidden shape with a single swipe; 5–6 the 3-card scene; 7–8 add the step counter and the parent-readable explainer.
- **FR-302 (Robot AI: sense → think → act):** Obstacles (Puddle, Bell, Wall); sensors (Camera Eyes, Mic Ears, Bump Whiskers); rules `IF <sensor> detects <object> THEN <STOP | GO | GO_AROUND>`. A fixed sensor-capability matrix (camera sees puddle and wall; mic hears bell; whiskers feel wall only on contact) is data in `content/labs/robot-courses.json`, so "camera can't hear the bell" emerges from the simulation. Band variants: 3–4 match sensor to sense (no rules); 5–6 one rule; 7–8 multi-sensor course with up to 3 rules.
- **FR-303 (Translation "Meaning Bridge") (changed, A1, D7):** Source sentences in EN; targets **ES and FR** at launch (ZH later with separate content). Each sentence is data: source tokens, target tokens and an alignment permutation. "Translate" animates tokens across the bridge into target order with a short explanation. Canonical example: **"the big red car" → ES "el coche rojo grande"; FR "la grande voiture rouge"** (*grande* before the noun, *rouge* after: a word-order lesson). Tests verify every alignment is a valid permutation and every target token has a gloss. Content reviewed by a native speaker before shipping [founder: reviewer].
- **FR-304 (LLM temperature "Silliness dial") (changed, A6):** 5-stop dial mapping to **τ = 0.1, 0.3, 0.6, 1.0, 1.5** (`SILLINESS_TO_TAU`; agreed with DESIGN.md; the prototype's 0.4/0.7 stops must be updated when ported). **Content-authoring rule:** in every context the top-1 logit MUST exceed the top-2 logit by **≥ 0.6** (`MIN_TOP_LOGIT_GAP`, enforced by `NextWordContextSchema`), which makes the top word ≈ 99% at τ = 0.1; base logits are authored so τ = 1.0 reproduces the book page's 80 / 15 / 5. Any non-zero probability displays as "<1%", never "0%". Bars show `softmax(logits/τ)` over 3–6 authored candidates per context (`content/labs/next-word.json`, e.g. "The cat sat on the …" → mat / moon / banana). "Pick next word" samples with a seeded RNG. Numbers (τ and %) are shown **only for ages 7–8**; 5–6 see bars with face icons; 3–4 play "Finish Pip's sentence" with picture choices and no bars. τ = 0 is impossible by construction.
- **FR-305 (Classification "Is it an apple?" + bias) (changed, A7, D8):**
  - **Training items:** red apples; green apples via a toggle ("Add green apples to what Pip learned").
  - **Test items:** red apple, green apple, red ball (shares the colour feature), tomato (red, round: edge case), penguin (clear negative).
  - **Model:** port `prototype/src/classifier.ts`: categorical **naive Bayes** over colour (RED, GREEN, YELLOW, ORANGE, BLACK_WHITE) and four yes/no features (round, fruit-like, stem, **leafy crown**), Laplace smoothing α = 1, **equal class priors** (so the apple/not-apple count imbalance is not mistaken for bias). Training set: **9 red apples** (as on the unplugged page) + **4 green apples** when toggled on + 6 fixed "not an apple" examples (banana, orange, lemon, leaf, frog, soccer ball; none is a test item). Confidence = P(apple | features) in %. Labels: **≥ 70% Apple, ≤ 30% Not apple, otherwise Uncertain**.
  - **`hasLeafyCrown` (new):** without it a tomato has exactly the same feature vector as a red apple. The tomato has a green leafy crown; apples do not. The prototype must add this feature (data + engine) and re-pin its tests.
  - **Expected results** (the DESIGN.md "Is it an apple?" table states the design intent; the ported engine tests are the **source of truth** for the numbers):

    | Test item | Red apples only | Red + green apples | Notes |
    |---|---|---|---|
    | Red apple | ≈ 98% Apple | ≈ 98% Apple | |
    | Green apple | **Uncertain** (prototype: 61.2%) | **Apple** (prototype: 86.9%) | The bias lesson: the score must drop by > 20 points and leave "Apple" when green apples are missing. |
    | Red ball | Uncertain, ≈ 33% | Not apple, ≈ 18% | Shares only the colour. |
    | Tomato | Apple, ≈ 97% (fooled) | Apple, ≈ 95% (fooled) | Edge case: the robot is fooled even with fair data. Child copy: "A tomato is red and round with a stem, just like an apple. Pip was fooled! Computers make mistakes like this too." |
    | Penguin | Not apple, < 1% | Not apple, < 1% | Clear negative. |

    Approximate values were computed from this exact specification with `hasLeafyCrown` added (green apple 62.1% / 87.6%); the prototype's current values without it are given in brackets. **Design conflicts to resolve in DESIGN.md:** it expects the red ball to read "Apple, medium" with red apples only, and the tomato to drop to "Not sure" with green apples; this engine gives Uncertain and Apple respectively. Do not tune weights by hand to force them; change the DESIGN targets or add training examples and re-pin the tests.

    The teaching moment: with only red apples, Pip is unsure about the green apple, because Pip mostly learned "red". An amber ◆ "Unfair pattern!" card appears when the green-apple verdict changes after toggling (copy per DESIGN.md).
  - **Non-colour cues (D8):** every item shows a label and a pattern (green apple = dots, red apple = solid) and the colour name is spoken.
  - Band variants: 3–4 sort by one feature into two baskets; 5–6 the bias toggle with a face gauge; 7–8 % confidence and edge cases.
- **FR-306 (Regression "Pip's Lemonade Stand") (changed, A5, B7):** Temperature slider **60–100 °F** (integer); "Add day" adds `{temperatureF, cupsSold}` (integer cups) from a seeded scenario table. Scatter plot + OLS trend line via `fitLine` (port `prototype/src/regression.ts`); no line when < 2 points or zero x-variance. Prediction `predictCups` is **clamped to ≥ 0** and rounded (the design line y = 2.4x − 135 goes negative below 56.25 °F). **°C mode** (from settings): data stay in °F, but the displayed line is **recomputed** in °C (`lineInCelsius`: 2.4 cups/°F becomes **4.32 cups/°C**), never just relabelled; the slider and axis show °C values. Ages 7–8 see `y = mx + b` with 1-decimal values. Band variants: 3–4 bigger/smaller picture pairs; 5–6 "predict the next sunflower bar"; 7–8 the lemonade stand.
- **FR-307 (Lab levels) (new, D-20):** Each of the 6 AI/ML labs has a free **taste** level (one complete activity per band) and full-depth levels (Family). The coding and stats labs are free at full depth. See §3.13.

## 3.5 FR-401 to FR-406: Visual Prompt Studio and story library

- **FR-401 (4-row closed-vocabulary selector):** WHO, ACTION, PLACE, MOOD rows of picture cards using the enums in §4.1 (A9: `TRIES_AGAIN` replaces `FAILS_FORWARD`). Wireframes in the Design doc MUST use this vocabulary (no Monkey/Skateboards/Volcano).
- **FR-402 (Layered vector preview):** Selecting cards composites a B&W SVG scene: PLACE background + WHO-in-ACTION pose (16 poses) + MOOD overlay. "Colour this scene!" loads the composite into FR-101 (raster mode, label map built in the worker).
- **FR-403 (Content safety pipeline) (changed, C1):** Replaces the runtime 6-stage API pipeline with a **build-time** pipeline:
  1. Enum allowlist: only the 256 combos exist; the reader looks up `comboKey + band + language`.
  2. Age-band system prompt with controlled vocabulary and sentence-length limits (§6.3).
  3. Structured JSON output validated by Zod (`StoryDraftSchema`, then `StoryEntrySchema`).
  4. Automated checks: word range, sentence length, banned-word list, no URLs, only the four named characters.
  5. **Human review of every story** (CSV queue, §6.4); only `APPROVED` stories ship.
  6. Fallback: if a combo has no approved story in the selected language, show the approved EN story; if none, show one of 12 hand-written "evergreen" stories per band (always shipped).
- **FR-404 (AI disclosure) (changed, B6, C4):** Rendered **by the client** from `provenance.method`, never from model output. Child-facing: a small "made with a computer helper" icon on the story card with spoken explanation. **Parent-facing** (parent info page and app listing): "Stories are AI-assisted and reviewed by a person before they ship." Intended to meet EU AI Act Art. 50 transparency, which applies from 2 Aug 2026 [VERIFY current application date; COUNSEL on whether Art. 50 applies to human-reviewed text]. ZH stories are length-checked in characters (300–1,000 / 450–1,200 / 600–1,500 by band [founder to confirm]).
- **FR-405 (Story reader) (new):** Paragraph-by-paragraph reader with audio per paragraph (pre-recorded where available, otherwise speech fallback), second-language toggle per paragraph, and "Colour this scene!".
- **FR-406 (Library coverage gate) (new):** `pnpm stories:validate` fails CI if a shipped file breaks `StoryLibraryFileSchema`, if an EN band file has fewer than the launch threshold of approved stories (default 256 [founder]), or if any shipped story is not `APPROVED`.

## 3.6 FR-501 to FR-506: Snap & Lock physical-book scanner (bridge utility, not a lab, A13)

- **FR-501 (Single-frame camera) (changed, B13):** `getUserMedia({ video: { facingMode: 'environment' } })`. The overlay shows 4 guides matching the printed markers. Markers are **orientation-distinct**: 4 different ArUco-style codes styled as robot bolts (e.g. IDs 0–3 of a 4×4 dictionary), one per corner. Detector: `js-aruco2` or an equivalent small library [VERIFY licence and maintenance]; no OpenCV.js (size). The child picks which page they coloured from thumbnails before scanning (auto page-ID is out of scope for v1).
- **FR-502 (Immediate stream cleanup):** Capture one frame to an offscreen canvas, then **immediately** call `stream.getTracks().forEach(t => t.stop())` in a `finally` block and in the React effect cleanup on unmount.
- **FR-503 (Alignment and coverage) (changed, B13):**
  1. Detect the 4 markers and identify each corner by its ID.
  2. Compute a **homography** from the 4 corner points (DLT, `lib/scanner/homography.ts`, unit-tested with synthetic transforms) and warp to the canonical spread size.
  3. **White balance** against the paper margin ring (per-channel gain mapping the margin's median to white).
  4. **Per-region coverage**: for each region mask (label map at canonical size, eroded by 2 px to ignore printed ink), the fraction of non-white pixels (luminance or saturation past a threshold). A region counts as coloured when coverage ≥ `coloredThreshold` (default 0.35). Progress = coloured regions / total.
  5. The **warped photo** is the robot's skin texture (the child's real crayon colours); crayon hue is not classified.
  - "Check Pip's eyes": a slider adjusting `coloredThreshold`, with live preview.
- **FR-504 (Privacy-preserving fallbacks):** If the camera is denied or unavailable, offer "Use a photo" (`<input type="file" accept="image/*" capture="environment">`) or a sample page. No image ever leaves the device; `connect-src 'self'` (FR-1001) enforces this.
- **FR-505 (Robot runs your program) (new):** The scanned skin is applied to Pip in the coding lab, so the child's own crayon robot runs their sequence (deck claim, slide 3).
- **FR-506 (Free forever) (new, C5):** The scanner is never gated by entitlements or book ownership.

## 3.7 FR-601 to FR-607: Dictionary and parent dashboard

- **FR-601 (Multilingual AI dictionary) (changed, A1, A2):** 12 cards: Algorithm, Loop, Data, Pattern, Sensor, Robot, Training, Model, Prediction, Bias, Prompt, Probability. Each card: picture, a one-sentence definition per age band, audio in EN/ES/FR/ZH, and the second-language label.
- **FR-602 (Parental gate verification):** As FR-004.
- **FR-603 (Local data and backups) (changed, B4, C1, D2):** The v1 "COPPA Cloud AI toggle" is **removed** (no cloud feature exists in v1). This screen shows storage status (`navigator.storage.persisted()`, estimate), the "Add to Home Screen" guide, **Export backup** (downloads a `pip-logic-backup` JSON file, §4.1) and **Import backup** (validated with `BackupFileSchema`, merge or replace). Named "Local data & backups" (not "cloud storage controls").
- **FR-604 (Session wind-down timer) (changed, D5):** Parent picks 15 / 30 / 45 / 60 minutes or **Off** (stored as `null`), default 30. The timer is **per session** and counts foreground time only (paused while `document.hidden`). **A session starts on a cold launch, or when the app returns to the foreground after ≥ 30 minutes in the background**; a shorter background gap continues the same session. **2 minutes before** expiry a calm **sand-timer icon** appears (no countdown numbers, no sound alarm). At expiry the current work autosaves and a "Time to rest and colour on paper!" screen appears; continuing requires the parental gate.
- **FR-605 (Local data wipe):** One gated action: delete the IndexedDB database(s), `localStorage.clear()`, unregister the service worker's runtime caches (precache stays), then reload to defaults. Confirm screen lists what will be deleted.
- **FR-606 (Progress on this iPad) (new, D2):** Parent view of which spreads/labs/levels were done, read from local state only. Named "Progress (stored on this iPad only)". No export to any server.
- **FR-607 (How it works, for grown-ups) (new, D1):** Gated explainer pages per lab, which may show the pinned model weights, the softmax table, regression maths and the story provenance. Replaces the child-facing "Activity/Backend Inspector".

## 3.8 FR-701 to FR-704: Internationalisation (new, B15)

- **FR-701 (Library and catalogue):** `next-intl` with ICU messages in `messages/{en,es,fr,zh}.json`. Keys are namespaced (`home.*`, `labs.classification.*`). Two providers are mounted: primary and (optional) second language.
- **FR-702 (Completeness check):** `pnpm check:i18n` fails if any key in `en.json` is missing in another catalogue, if ICU placeholders differ, or if a catalogue has keys not in `en.json`. Missing translations may be allowed for non-EN catalogues only via `messages/pending.json` (an explicit, reviewed list).
- **FR-703 (Typography):** ZH uses the system CJK font stack; line-height and wrapping tested in E2E screenshots for each language at 1180×820.
- **FR-704 (Content language):** Lab content files (`next-word.json`, `translation.json`, dictionary) carry per-language fields validated by Zod; ES/FR/ZH content is reviewed by a native speaker before shipping.

## 3.9 FR-751 to FR-754: Audio pipeline (new, B15, D-22)

- **FR-751 (Asset convention):** Every catalogue key flagged child-facing (`audio: true` in `messages/audio-keys.json`) has `public/audio/<lang>/<key>.m4a` (AAC-LC, mono, 48 kbps, loudness-normalised to −16 LUFS [VERIFY target]). Story paragraphs: `public/audio/<lang>/stories/<storyId>/<n>.m4a`.
- **FR-752 (Production):** Human voice recordings, or pre-rendered TTS reviewed by a listener — founder decision per language; either way, every file is checked by a person and listed in `content/audio-review.csv` [founder].
- **FR-753 (Check):** `pnpm check:audio` lists missing/unreviewed files per language; it fails CI for EN and warns for other languages until launch.
- **FR-754 (Playback):** One `HTMLAudioElement` singleton; a new play stops the previous one; audio is unlocked on the first user tap (iOS requires a gesture). Fallback to `speechSynthesis` per §5.2.

## 3.10 FR-801 to FR-806: Accessibility (new, B15, D8)

- **FR-801 (VoiceOver):** Every interactive element has an accessible name from the catalogue (`aria-label` or visible label), and canvases expose regions as a list of buttons (`role="button"`, "Region 12, unpainted") for VoiceOver and Switch Control users.
- **FR-802 (Colour independence):** Every colour-coded meaning also has a glyph, pattern or label (A4, D8). Palettes are checked with a colour-vision-deficiency simulator in the Design review; a high-contrast mode raises outline weight and text contrast to WCAG AAA where possible.
- **FR-803 (Reduced motion):** `prefers-reduced-motion: reduce` (or settings `reduceMotion: 'ALWAYS'`) replaces animations with fades or instant changes (bridge tokens, wheel, fog steps, robot moves). No flashing above 3 per second.
- **FR-804 (Targets):** Minimum touch target 56×56 CSS px, target 64×64.
- **FR-805 (Contrast):** Text meets WCAG 2.2 AA contrast (4.5:1 body, 3:1 large); coloured text and thin icons use the text-safe variants (#15803D, #B45309, #BE123C, #0F766E; D-27); verified by axe in E2E.
- **FR-806 (Automated gate):** `@axe-core/playwright` finds no `serious` or `critical` violations on every route at 1180×820.

## 3.11 FR-901 to FR-906: Offline, service worker and storage (new, B3, B4, B5)

- **FR-901 (Service worker):** Serwist precaches all app routes, JS/CSS, fonts, `public/spreads/**`, `public/stories/**`, `public/audio/**` for EN plus the selected second language (other languages are fetched once and cached at runtime with `CacheFirst`). Navigation fallback: `/offline`. SW disabled in `next dev`.
- **FR-902 (Updates):** A new SW waits; the parent sees "Update ready" (gated reload). Never auto-reload while a child is mid-activity.
- **FR-903 (Persistence):** On first parent visit call `navigator.storage.persist()`; show the result in FR-603. If not in standalone display mode (`matchMedia('(display-mode: standalone)')` false), show the parent an "Add to Home Screen" guide, because WebKit deletes script-writable storage after 7 days without use for sites not added to the Home Screen.
- **FR-904 (Storage split):** Settings (`ParentSettings`) → Zustand `persist` → localStorage (key `pl.settings.v1`). Artwork, scanned skins, licence and progress → IndexedDB via `idb-keyval` custom store `pip-logic/v1`. Zustand stores that hold artwork use a custom async storage adapter on `idb-keyval`, never the default localStorage.
- **FR-905 (Schema migrations):** Each persisted record has `schemaVersion`; `lib/storage/migrate.ts` upgrades older records on read; unknown future versions are kept untouched and ignored.
- **FR-906 (Offline acceptance):** After the first load, every route works with the network off (E2E: `context.setOffline(true)` on a production build).

## 3.12 FR-1001 to FR-1005: Security headers and network (new, B15)

- **FR-1001 (CSP):** Set in `next.config.ts` `headers()` for all routes:
  `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests`.
  `'unsafe-inline'` for scripts is needed because Next.js App Router emits inline bootstrap scripts and nonce-based CSP forces dynamic rendering, which conflicts with static precaching. Accepted because the app has no third-party scripts and renders no user-supplied HTML; revisit with hash-based CSP / Next.js SRI support [VERIFY]. `connect-src 'self'` is the key child-privacy control: nothing can be sent elsewhere.
- **FR-1002 (Other headers):** `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: camera=(self), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`, `Cross-Origin-Opener-Policy: same-origin`.
- **FR-1003 (No third-party requests):** `pnpm check:no-network` (Playwright) records every request across a scripted tour of all routes and fails if any host differs from the app origin.
- **FR-1004 (Rate limiting):** v1 has no enabled API route. When `/api/metrics` is enabled: a platform firewall rate rule (e.g. Vercel Firewall [VERIFY]) at 30 requests/min per client, request body ≤ 1 KB, `Content-Type: application/json` only, Zod validation, and **no request logging**. IP addresses are used transiently by the platform for rate limiting only and never stored by the app [COUNSEL].
- **FR-1005 (Secrets):** `ANTHROPIC_API_KEY` exists only in the build/content environment for `stories:generate`; it is never present in the deployed app's environment. Licence-signing private key lives outside the repo.

## 3.13 FR-1101 to FR-1106: Entitlements and paywall (new, B15, C5)

- **FR-1101 (Free vs paid) (D-20, agreed with DESIGN.md):**

  | Area | Free | Family ($29.99/yr) | School ($60 / $99 / $199 per yr) |
  |---|---|---|---|
  | Snap & Lock scanner | ✅ always | ✅ | ✅ |
  | Colouring studio (all in-app spreads, "Print page" for single pages) | ✅ | ✅ | ✅ |
  | Coding lab (all levels) | ✅ | ✅ | ✅ |
  | Stats lab (all levels) | ✅ | ✅ | ✅ |
  | Dictionary (12 terms, all languages) | ✅ | ✅ | ✅ |
  | Parent tools: gate, timer, backup, wipe, progress | ✅ always | ✅ | ✅ |
  | 6 AI/ML labs (image gen, robot AI, translation, LLM temperature, classification, regression) | **Taste level** of each (one complete activity per band) | Full depth | Full depth |
  | Prompt Studio card picker + scene preview + "Colour this scene!" | ✅ | ✅ | ✅ |
  | Story library | **1 sample story per band** (3 total, per language) | Full library | Full library |
  | Print packs (bundled printable sets) | — | ✅ | ✅ + lesson-plan bundles |
  | Seats | — | 1 family | 10 / 30 / 75 (honour-based in v1) |

  Safety, privacy and accessibility features are **never** paid. Expansion packs ($4.99) map to `ContentPackId` values; their purchase flow is out of v1 scope [founder].
- **FR-1102 (No child-facing commerce):** Locked content is **hidden** from child views (no lock icons, prices or "ask to buy"). The parent dashboard lists what Family adds. Any link to a purchase page is behind FR-004.
- **FR-1103 (Web licence):** Purchases happen on the product website (outside the app; payment provider [VERIFY/founder]). The parent receives a licence code: `base64url(payload).base64url(signature)`, payload = `LicencePayloadSchema` (no personal data), signed with ECDSA P-256. The app verifies offline with an embedded public key via `crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, …)` and stores the licence in IndexedDB. Expiry checked against the device clock (honour model; no revocation offline).
- **FR-1104 (Native app):** The Phase 2 native app uses StoreKit in-app purchase for the same tiers and maps a receipt to the same entitlement model. Do not link out to web purchase from the native Kids Category app [VERIFY current App Store rules].
- **FR-1105 (Gates API):** `lib/entitlements/gates.ts` exports `canAccess(feature, entitlements)` used by routes and lists; unit-tested against the FR-1101 table (one test per row).
- **FR-1106 (B2B):** `SCHOOL` licences carry `seats`; Apple **Guideline 3.1.3(c)** (Enterprise Services) covers B2B sales in the native app. Seat management is out of v1 scope.

## 3.14 FR-1201 to FR-1203: Privacy-preserving aggregate counters (new, C6, D-21)

- **FR-1201 (Counters):** The client keeps day-level counts of a fixed enum (`CounterNameSchema`, e.g. `scanner_success`) in IndexedDB and, **only if built with `METRICS_ENABLED=true`**, sends at most one `CounterBatchSchema` POST per day to `/api/metrics`. No identifiers, no device information, no timestamps finer than a day, counts capped at 50.
- **FR-1202 (Server):** Validates with Zod, increments daily totals in a key-value store, stores nothing else and writes no request logs. Reports suppress any daily count below **k = 10**.
- **FR-1203 (Default):** Off in v1 until counsel signs off [COUNSEL]. Deck KPIs "Book-to-App activation" and "free-to-paid conversion" are measured from these counters (once enabled), licence sales (web) and App Store Connect aggregate metrics (native).

## 3.15 FR-1301 to FR-1316: Learning path, profiles and graduation (new, v2.1)

Behaviour is defined in `docs/CURRICULUM.md`; product-level acceptance tests are in `final/src/pip-logic-requirements.md` (FR-01 to FR-16, FR-48) and `final/src/pip-labs-requirements.md` (FR-34 to FR-41).

- **FR-1301 (Path map):** Home is a scrollable path of stops (`StopRef`), one per week, grouped in 12-week sections (`sectionOf`), with a checkpoint gate at each section end and a graduation stop at each division end. Unreached stops render as fog; no padlock or price glyph exists in the child UI.
- **FR-1302 (Profiles, D-31):** `ProfileListSchema` (max 6). Creating a profile picks an animal and a colour only. Switching profile is one tap; profile settings and deletion are gated (FR-004).
- **FR-1303 (Placement, D-30):** The grown-up sets `Profile.ageRange` behind the gate; `suggestStartStop` gives the default `Progress.startStop`. The optional placement check (6–10 items, about 5 minutes) may suggest a different stop; nothing changes until the grown-up confirms.
- **FR-1304 (Weekly pattern, D-29):** Each `WeekContent` has exactly 6 lessons in `LESSON_ORDER`; the build fails otherwise (`pnpm check:path`).
- **FR-1305 (Pacing):** `Profile.pacing = 'FREE'` opens every lesson in reached stops. `'ONE_NEW_LESSON_A_DAY'` opens one new lesson per device day; replays stay open.
- **FR-1306 (Word Book):** Finishing a WORD lesson appends `wordKey` to `Progress.wordKeys` (no duplicates, never removed except by a gated delete).
- **FR-1307 (Collections, D-32):** `collectionSize` = finished lessons in the division. Rendered as Pip's Garden (Sprouts), Pip's Workshop (Builders) and the Lab Log (Labs). No UI shows a number going down.
- **FR-1308 (Checkpoints):** At each section end: 3 (Sprouts), 5 (Builders) or 6–8 (Labs) items, stored as `CheckpointAnswer`. The child sees no score, stars or "wrong" sound; answers show in the parent area only.
- **FR-1309 (Practice pockets, D-34):** Create a `PracticePocket` when `strandsNeedingPocket` returns a strand for a finished checkpoint, or `needsFixItPocket` is true for a stop. Pockets never block the main path; a grown-up may mark one `SKIPPED_BY_GROWN_UP`.
- **FR-1310 (Testing out):** Builders and Labs weeks have a "Show what you know" challenge; passing writes all 6 `LessonDone` entries with `testedOut: true`. In Sprouts a grown-up can mark a whole section done.
- **FR-1311 (Graduation):** At a division's last stop (`isLastWeek`), after the graduation project and final checkpoint, append the division to `Progress.graduated`, show the ceremony (still image under reduced motion) and move the "next" stop to week 1 of the next division. Word Book, projects and collection carry over.
- **FR-1312 (Certificate):** Gated print view (PDF/PNG via the print exporter, §2) with the avatar and a blank handwritten-name line. No name input exists.
- **FR-1313 (Labs weekly streak, D-33):** `labsStreak(progress, today, sectionsReached)` gives `{ weeks, freezesLeft }`. Shown only on the Labs path screen and only if `Profile.labsStreakEnabled`. Reset copy: "A new streak starts this week. Your Lab Log keeps everything." The app MUST NOT call `Notification.requestPermission()` or register push.
- **FR-1314 (Weekly summary):** The parent area shows per profile: weeks done, words learned, open and finished practice pockets, checkpoint answers, and (Labs) streak and freezes. Read from local state only (extends FR-606).
- **FR-1315 (Backup):** In M1, extend `BackupFileSchema` (§4.1) with `profiles: ProfileListSchema` and `progress: z.array(ProgressSchema)`; importing one profile into another device is supported (extends FR-603).
- **FR-1316 (Content):** `content/path/<division>/<week>.json` validated by `WeekContentSchema`; `pnpm check:path` also fails if any `wordKey`, `titleKey` or lesson `audioKey` lacks a translation or audio asset.

# 4. Data models: Zod 4 schemas and selectors

All schemas below compile with `zod@4` and `tsc --strict --noUncheckedIndexedAccess` (checked 2026-11-27 with zod 4.6.7 and TypeScript 7.0.2). Notes on Zod 4 usage: `z.uuid()`, `z.iso.datetime()`, `z.iso.date()`, `z.int()`, `z.base64()`, `z.strictObject()` (rejects unknown keys, so a stray `coppaConsentGranted` is an error), custom messages via `{ error: '…' }` (not `errorMap`), and recursive schemas via getters. The hex regex is `/^#[0-9A-Fa-f]{6}$/`. `aiDisclosureBadge` is no longer a schema field: the client renders it (FR-404).

## 4.1 Schemas (`lib/schemas/index.ts`)

```ts
// lib/schemas/index.ts — Zod 4 contracts. Derived values are NOT stored; see lib/selectors/*.
import { z } from 'zod';

// ============================================================================
// Core primitives
// ============================================================================
export const AgeBandSchema = z.enum(['3-4', '5-6', '7-8']);
export type AgeBand = z.infer<typeof AgeBandSchema>;

export const UiLanguageSchema = z.enum(['EN', 'ES', 'FR', 'ZH']);
export type UiLanguage = z.infer<typeof UiLanguageSchema>;

/** Translation lab targets at launch. ZH is added later with its own content (A1). */
export const TranslationTargetSchema = z.enum(['ES', 'FR']);
export type TranslationTarget = z.infer<typeof TranslationTargetSchema>;

export const HexColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, { error: 'Expected #RRGGBB' });

export const DictionaryTermIdSchema = z.enum([
  'ALGORITHM', 'LOOP', 'DATA', 'PATTERN', 'SENSOR', 'ROBOT',
  'TRAINING', 'MODEL', 'PREDICTION', 'BIAS', 'PROMPT', 'PROBABILITY',
]);
export type DictionaryTermId = z.infer<typeof DictionaryTermIdSchema>;

/** Colour→logic categories (A4). Each has a design token AND a shape glyph. */
export const LogicCategorySchema = z.enum(['IF', 'MOVE', 'LOOP', 'START', 'BUG']);
export type LogicCategory = z.infer<typeof LogicCategorySchema>;
export const LOGIC_CATEGORY_STYLE = {
  IF: { token: 'crayon-amber', glyph: '◆' },
  MOVE: { token: 'crayon-blue', glyph: '▶' },
  LOOP: { token: 'crayon-purple', glyph: '↻' },
  START: { token: 'crayon-green', glyph: '●' },
  BUG: { token: 'crayon-coral', glyph: '✕' },
} as const satisfies Record<LogicCategory, { token: string; glyph: string }>;

// ============================================================================
// Coding lab: two instruction sets, one engine (A8). Names follow prototype/src/robotEngine.ts.
// ============================================================================
const BlockId = z.string().min(1).max(64); // UI identity for highlighting; the debugger uses index paths

export const MoveSchema = z.object({
  kind: z.literal('MOVE'), // absolute arrow, ages 3-6
  id: BlockId,
  dir: z.enum(['UP', 'RIGHT', 'DOWN', 'LEFT']),
});
export const PaintSchema = z.object({ kind: z.literal('PAINT'), id: BlockId, color: HexColorSchema });
export const StepForwardSchema = z.object({ kind: z.literal('STEP_FORWARD'), id: BlockId });
export const TurnLeftSchema = z.object({ kind: z.literal('TURN_LEFT'), id: BlockId });
export const TurnRightSchema = z.object({ kind: z.literal('TURN_RIGHT'), id: BlockId });
export const StopSchema = z.object({ kind: z.literal('STOP'), id: BlockId });

export type Block =
  | z.infer<typeof MoveSchema>
  | z.infer<typeof PaintSchema>
  | z.infer<typeof StepForwardSchema>
  | z.infer<typeof TurnLeftSchema>
  | z.infer<typeof TurnRightSchema>
  | z.infer<typeof StopSchema>
  | { kind: 'LOOP'; id: string; times: number; body: Block[] }
  | { kind: 'IF_OBSTACLE'; id: string; then: Block[]; else: Block[] };

export const LoopSchema = z.object({
  kind: z.literal('LOOP'),
  id: BlockId,
  times: z.int().min(2).max(5), // loop count is a parameter of the block
  get body(): z.ZodArray<z.ZodType<Block>> {
    return z.array(BlockSchema).min(1).max(8);
  },
});
export const IfObstacleSchema = z.object({
  kind: z.literal('IF_OBSTACLE'), // THEN/ELSE are branches of this block, not runnable blocks
  id: BlockId,
  get then(): z.ZodArray<z.ZodType<Block>> {
    return z.array(BlockSchema).max(8);
  },
  get else(): z.ZodArray<z.ZodType<Block>> {
    return z.array(BlockSchema).max(8);
  },
});

export const BlockSchema: z.ZodType<Block> = z.discriminatedUnion('kind', [
  MoveSchema, PaintSchema, StepForwardSchema, TurnLeftSchema, TurnRightSchema, StopSchema, LoopSchema, IfObstacleSchema,
]);

/** Which blocks each band may use. Enforced by ProgramSchema refinement. */
export const BLOCKS_BY_BAND = {
  '3-4': ['MOVE', 'PAINT'],
  '5-6': ['MOVE', 'PAINT', 'LOOP'],
  '7-8': ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'PAINT', 'LOOP', 'IF_OBSTACLE', 'STOP'],
} as const satisfies Record<AgeBand, readonly Block['kind'][]>;

function* walk(blocks: Block[]): Generator<Block> {
  for (const b of blocks) {
    yield b;
    if (b.kind === 'LOOP') yield* walk(b.body);
    if (b.kind === 'IF_OBSTACLE') { yield* walk(b.then); yield* walk(b.else); }
  }
}

export const ProgramSchema = z
  .object({ ageBand: AgeBandSchema, blocks: z.array(BlockSchema).max(20) })
  .superRefine((p, ctx) => {
    const allowed: readonly string[] = BLOCKS_BY_BAND[p.ageBand];
    for (const b of walk(p.blocks)) {
      if (!allowed.includes(b.kind)) {
        ctx.addIssue({ code: 'custom', message: `Block ${b.kind} not allowed for band ${p.ageBand}` });
      }
    }
  });
export type Program = z.infer<typeof ProgramSchema>;

export const CodePreviewLanguageSchema = z.enum(['PSEUDO_PYTHON', 'JAVASCRIPT']);

// ============================================================================
// Closed-vocabulary prompt cards (A9)
// ============================================================================
export const PromptWhoSchema = z.enum(['PIP_ROBOT', 'LOGIC_CAT', 'DATA_DUCK', 'BYTE_BUNNY']);
export const PromptActionSchema = z.enum(['PLANTS_GARDEN', 'BUILDS_ROCKET', 'PAINTS_ART', 'TRIES_AGAIN']);
export const PromptPlaceSchema = z.enum(['NEON_CITY', 'MAGIC_FOREST', 'SPACE_STATION', 'SUNNY_BEACH']);
export const PromptMoodSchema = z.enum(['HAPPY', 'CURIOUS', 'SILLY', 'CALM']);

export const PromptComboSchema = z.strictObject({
  who: PromptWhoSchema,
  action: PromptActionSchema,
  place: PromptPlaceSchema,
  mood: PromptMoodSchema,
});
export type PromptCombo = z.infer<typeof PromptComboSchema>;

/** Deterministic key, e.g. "PIP_ROBOT.PLANTS_GARDEN.NEON_CITY.HAPPY". 256 possible values. */
export const comboKey = (c: PromptCombo): string => `${c.who}.${c.action}.${c.place}.${c.mood}`;

// ============================================================================
// Pre-generated story library (C1). Shipped as static JSON. No runtime generation in v1.
// ============================================================================
export const WORD_RANGE: Record<AgeBand, { min: number; max: number }> = {
  '3-4': { min: 200, max: 400 },
  '5-6': { min: 300, max: 450 },
  '7-8': { min: 400, max: 600 },
};
export const countWords = (paragraphs: string[]): number =>
  paragraphs.join(' ').trim().split(/\s+/u).filter(Boolean).length;

/** What the model is asked to return (build time only). Kept simple for structured output. */
export const StoryDraftSchema = z.strictObject({
  title: z.string().min(1).max(80),
  paragraphs: z.array(z.string().min(1).max(600)).min(3).max(12),
  conceptTermId: DictionaryTermIdSchema,
  suggestedColors: z.array(z.string()).min(2).max(6),
});
export type StoryDraft = z.infer<typeof StoryDraftSchema>;

export const ReviewStatusSchema = z.enum(['PENDING', 'APPROVED', 'NEEDS_EDIT', 'REJECTED']);

/** A library entry as stored in content/stories/*.json and shipped in public/stories/. */
export const StoryEntrySchema = z
  .strictObject({
    id: z.string().regex(/^[A-Z_]+\.[A-Z_]+\.[A-Z_]+\.[A-Z_]+\.(3-4|5-6|7-8)\.(EN|ES|FR|ZH)$/),
    ageBand: AgeBandSchema,
    language: UiLanguageSchema,
    combo: PromptComboSchema,
    title: z.string().min(1).max(80),
    paragraphs: z.array(z.string().min(1)).min(3).max(12),
    conceptTermId: DictionaryTermIdSchema,
    suggestedColors: z.array(HexColorSchema).min(2).max(6),
    provenance: z.strictObject({
      method: z.enum(['AI_ASSISTED_HUMAN_REVIEWED', 'HUMAN_WRITTEN', 'HUMAN_TRANSLATED', 'AI_TRANSLATED_HUMAN_REVIEWED']),
      model: z.string().nullable(), // e.g. "claude-haiku-5-5"; null for human-written
      promptVersion: z.string().regex(/^v\d+$/),
      generatedAt: z.iso.datetime(),
      sourceStoryId: z.string().nullable(), // EN source for translations
    }),
    review: z.strictObject({
      status: ReviewStatusSchema,
      reviewer: z.string().max(40).nullable(), // staff initials; never child data
      reviewedAt: z.iso.datetime().nullable(),
      editedByHuman: z.boolean(),
    }),
  })
  .superRefine((s, ctx) => {
    const n = countWords(s.paragraphs);
    const { min, max } = WORD_RANGE[s.ageBand];
    // ZH is not space-delimited; its length check uses characters (see FR-404).
    if (s.language !== 'ZH' && (n < min || n > max)) {
      ctx.addIssue({ code: 'custom', path: ['paragraphs'], message: `Word count ${n} outside ${min}-${max}` });
    }
    const expectedId = `${comboKey(s.combo)}.${s.ageBand}.${s.language}`;
    if (s.id !== expectedId) {
      ctx.addIssue({ code: 'custom', path: ['id'], message: `id must be ${expectedId}` });
    }
  });
export type StoryEntry = z.infer<typeof StoryEntrySchema>;

/** One shipped file per (language, band): public/stories/{lang}/{band}.json */
export const StoryLibraryFileSchema = z.strictObject({
  schemaVersion: z.literal(1),
  language: UiLanguageSchema,
  ageBand: AgeBandSchema,
  builtAt: z.iso.datetime(),
  stories: z.array(StoryEntrySchema).max(256),
});

// ============================================================================
// Stats lab (B7: no derived fields stored)
// ============================================================================
export const WeatherObservationSchema = z.enum(['SUNNY', 'RAINY', 'CLOUDY']);
export type WeatherObservation = z.infer<typeof WeatherObservationSchema>;

export const WeatherLogEntrySchema = z.strictObject({
  observation: WeatherObservationSchema,
  source: z.enum(['CHILD', 'SAMPLE']),
  day: z.iso.date(), // local calendar date only, no time of day
});
export const WeatherLogSchema = z.array(WeatherLogEntrySchema).max(366);
export type WeatherLogEntry = z.infer<typeof WeatherLogEntrySchema>;

export const WheelSpinSchema = z.strictObject({
  guess: WeatherObservationSchema,
  drawn: WeatherObservationSchema,
});
export const WheelSessionSchema = z.array(WheelSpinSchema).max(10);

// ============================================================================
// Classification lab (A7)
// ============================================================================
export const ItemColorSchema = z.enum(['RED', 'GREEN', 'YELLOW', 'ORANGE', 'BLACK_WHITE']);
/** Feature vector for the naive-Bayes classifier (ported from prototype/src/classifier.ts). */
export const ClassificationItemSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  labelKey: z.string(), // i18n key for the word label shown on every card (D8)
  color: ItemColorSchema,
  isRound: z.boolean(),
  isFruitLike: z.boolean(),
  hasStem: z.boolean(),
  hasLeafyCrown: z.boolean(), // separates the tomato (green leafy crown) from a red apple
  isApple: z.boolean(), // ground truth, revealed after the robot guesses
  pattern: z.enum(['SOLID', 'STRIPES', 'DOTS']), // non-colour cue for colour-blind children (D8)
});
export type ClassificationItem = z.infer<typeof ClassificationItemSchema>;
export const ClassificationLabStateSchema = z.strictObject({
  includeGreenApplesInTraining: z.boolean(),
  selectedTestItemId: z.string().nullable(),
});

// ============================================================================
// Regression lab (A5)
// ============================================================================
export const RegressionPointSchema = z.strictObject({
  temperatureF: z.int().min(60).max(100),
  cupsSold: z.int().min(0).max(200),
});
export type RegressionPoint = z.infer<typeof RegressionPointSchema>;

// ============================================================================
// LLM temperature lab (A6)
// ============================================================================
export const SillinessStopSchema = z.int().min(1).max(5);
export const SILLINESS_TO_TAU = { 1: 0.1, 2: 0.3, 3: 0.6, 4: 1.0, 5: 1.5 } as const;
export const TauSchema = z.number().min(0.1).max(1.5); // tau = 0 is not allowed (division by zero)
export const NextWordCandidateSchema = z.strictObject({
  wordKey: z.string().min(1), // i18n key; picture for ages 3-4
  logit: z.number().min(-10).max(10),
});
/** Authoring rule: top-1 logit must beat top-2 by >= 0.6, so tau = 0.1 gives ~99% on top-1. */
export const MIN_TOP_LOGIT_GAP = 0.6;
export const NextWordContextSchema = z
  .strictObject({
    id: z.string(),
    prefixKey: z.string(),
    candidates: z.array(NextWordCandidateSchema).min(3).max(6),
  })
  .refine(
    (c) => {
      const [a, b] = c.candidates.map((x) => x.logit).sort((x, y) => y - x);
      return a !== undefined && b !== undefined && a - b >= MIN_TOP_LOGIT_GAP;
    },
    { error: `Top-1 logit must exceed top-2 by at least ${MIN_TOP_LOGIT_GAP}` },
  );

// ============================================================================
// Coding engine results (debugger, FR-105/106)
// ============================================================================
export const MAX_EXECUTED_STEPS = 200;
export const RunOutcomeSchema = z.enum([
  'GOAL', // reaching the goal ends the run successfully, even mid-program
  'HIT_WALL',
  'OUT_OF_BOUNDS',
  'MISSED_GOAL', // the program ended before the robot reached the goal
  'STEP_LIMIT', // MAX_EXECUTED_STEPS reached
  'INVALID_BLOCK', // block not allowed for the age band
]);
export const RunResultSchema = z.strictObject({
  outcome: RunOutcomeSchema,
  steps: z.int().min(0).max(MAX_EXECUTED_STEPS),
  /** Index path to the failing block, e.g. [2, 0] = first block inside the LOOP at index 2. */
  failingBlockPath: z.array(z.int().min(0)).nullable(),
});

// ============================================================================
// Canvas & artwork (B1, B4, B5)
// ============================================================================
export const FillCommandSchema = z.strictObject({
  regionId: z.int().min(1).max(65535), // 0 = boundary/ink in the label map
  prevColor: HexColorSchema.nullable(), // null = unfilled
  nextColor: HexColorSchema.nullable(),
});
export type FillCommand = z.infer<typeof FillCommandSchema>;

export const ArtworkRecordSchema = z.strictObject({
  schemaVersion: z.literal(1),
  id: z.uuid(),
  spreadId: z.string().regex(/^[a-z0-9-]+$/),
  regionColors: z.record(z.string().regex(/^\d+$/), HexColorSchema),
  scannedSkin: z.instanceof(Blob).nullable(), // warped photo (B13), local only
  updatedAt: z.iso.datetime(),
});
export type ArtworkRecord = z.infer<typeof ArtworkRecordSchema>;

/** Export/import file (B4). Blobs are base64-encoded in the file. */
export const BackupFileSchema = z.strictObject({
  format: z.literal('pip-logic-backup'),
  schemaVersion: z.literal(1),
  exportedAt: z.iso.datetime(),
  artworks: z.array(
    ArtworkRecordSchema.omit({ scannedSkin: true }).extend({
      scannedSkinPngBase64: z.base64().nullable(),
    }),
  ),
  settings: z.lazy(() => ParentSettingsSchema),
});

// ============================================================================
// Scanner (B13)
// ============================================================================
export const MarkerCornerSchema = z.enum(['TOP_LEFT', 'TOP_RIGHT', 'BOTTOM_RIGHT', 'BOTTOM_LEFT']);
export const Point2Schema = z.strictObject({ x: z.number(), y: z.number() });
export const ScanResultSchema = z.strictObject({
  spreadId: z.string(),
  corners: z.record(MarkerCornerSchema, Point2Schema), // all 4 required
  coverageByRegion: z.record(z.string().regex(/^\d+$/), z.number().min(0).max(1)),
  coloredThreshold: z.number().min(0.05).max(0.9).default(0.35),
});

// ============================================================================
// Parent settings & entitlements (D5, B15)
// ============================================================================
export const SessionMinutesSchema = z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]).nullable(); // null = Off

export const ParentSettingsSchema = z.strictObject({
  schemaVersion: z.literal(1).default(1),
  uiLanguage: UiLanguageSchema.default('EN'),
  secondLanguage: UiLanguageSchema.nullable().default(null),
  defaultAgeBand: AgeBandSchema.default('5-6'), // child may switch below this freely; above needs the gate
  sessionMinutes: SessionMinutesSchema.default(30),
  audioEnabled: z.boolean().default(true),
  highContrastMode: z.boolean().default(false),
  reduceMotion: z.enum(['SYSTEM', 'ALWAYS']).default('SYSTEM'),
  temperatureUnit: z.enum(['F', 'C']).default('F'),
  printPaper: z.enum(['LETTER', 'A4']).default('LETTER'),
  codePreviewDefault: CodePreviewLanguageSchema.default('PSEUDO_PYTHON'),
  scribbleBannerDismissed: z.boolean().default(false),
}).refine((s) => s.secondLanguage !== s.uiLanguage, {
  error: 'Second language must differ from the UI language',
  path: ['secondLanguage'],
});
export type ParentSettings = z.infer<typeof ParentSettingsSchema>;

export const EntitlementTierSchema = z.enum(['FREE', 'FAMILY', 'SCHOOL']);
export const ContentPackIdSchema = z.enum(['VOL1_SPREADS', 'VOL2_SPREADS', 'VOL3_SPREADS', 'STORY_LIBRARY_FULL', 'LAB_LEVELS_FULL']);

/** Payload of an offline-verifiable licence (ECDSA P-256 signed). Contains no personal data. */
export const LicencePayloadSchema = z.strictObject({
  v: z.literal(1),
  licenceId: z.uuid(), // random; not linked to a child
  tier: EntitlementTierSchema.exclude(['FREE']),
  packs: z.array(ContentPackIdSchema),
  seats: z.int().min(1).max(500).nullable(), // SCHOOL only; honour-based in v1
  expiresAt: z.iso.datetime(),
});
export type LicencePayload = z.infer<typeof LicencePayloadSchema>;

// ============================================================================
// Privacy-preserving aggregate counters (C6). Disabled by default until counsel sign-off.
// ============================================================================
export const CounterNameSchema = z.enum([
  'app_open', 'scanner_success', 'scanner_fallback_upload', 'story_read', 'lab_completed', 'parent_unlocked_family',
]);
export const CounterBatchSchema = z.strictObject({
  day: z.iso.date(),
  counts: z.record(CounterNameSchema, z.int().min(0).max(50)).refine((r) => Object.keys(r).length > 0),
}); // no ids, no device info, no timestamps finer than a day

// ============================================================================
// Phase 3 ONLY (Appendix B). Not built in v1.
// ============================================================================
export const Phase3StoryRequestSchema = z.strictObject({
  ageBand: AgeBandSchema,
  language: UiLanguageSchema,
  combo: PromptComboSchema,
  // There is deliberately NO consent flag: the server cannot verify one (C1).
});
```

## 4.2 Selectors (`lib/selectors/*.ts`)

Every derived value comes from these pure functions (B7). They are condensed ports of `prototype/src/` (stats, regression, temperature, classifier); port the prototype modules and tests, then apply the SPEC constants. Edge cases: N = 0 → `pRain: null` (UI "—") and `mode: []`; ties → `mode` has several values (show all); displayed shares use largest-remainder rounding; regression with < 2 points or zero x-variance → `null` (no line); prediction clamped to ≥ 0; °C lines recomputed (`lineInCelsius`).

```ts
// lib/selectors/*.ts — pure functions; every derived value lives here (B7).
// Engines are ported from prototype/src/ (stats.ts, regression.ts, temperature.ts, classifier.ts);
// the prototype's tests are the source of truth for expected values.
import { ItemColorSchema } from '@/lib/schemas';
import type { AgeBand, Block, ClassificationItem, RegressionPoint, WeatherLogEntry, WeatherObservation } from '@/lib/schemas';

export type Rng = () => number; // returns [0, 1); seeded in tests

// ---------- Stats ----------
const WEATHER: readonly WeatherObservation[] = ['SUNNY', 'RAINY', 'CLOUDY'];

export interface WeatherStats {
  n: number; // number of observations (not days)
  counts: Record<WeatherObservation, number>;
  mode: WeatherObservation[]; // [] when n = 0; length > 1 = tie (show all)
  pRain: number | null; // share of observations that are RAINY; null when n = 0 -> UI shows "—"
}

export function selectWeatherStats(log: readonly WeatherLogEntry[]): WeatherStats {
  const counts: Record<WeatherObservation, number> = { SUNNY: 0, RAINY: 0, CLOUDY: 0 };
  for (const e of log) counts[e.observation] += 1;
  const n = log.length;
  if (n === 0) return { n, counts, mode: [], pRain: null };
  const max = Math.max(...WEATHER.map((k) => counts[k]));
  return { n, counts, mode: WEATHER.filter((k) => counts[k] === max), pRain: counts.RAINY / n };
}

/** Whole-number % shares that always sum to 100 (largest-remainder method). null when n = 0. */
export function displayShares(counts: Record<WeatherObservation, number>): Record<WeatherObservation, number> | null {
  const n = WEATHER.reduce((s, k) => s + counts[k], 0);
  if (n === 0) return null;
  const raw = WEATHER.map((k) => ({ k, exact: (counts[k] * 100) / n }));
  const out = Object.fromEntries(raw.map((r) => [r.k, Math.floor(r.exact)])) as Record<WeatherObservation, number>;
  let left = 100 - WEATHER.reduce((s, k) => s + out[k], 0);
  for (const r of [...raw].sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (left-- <= 0) break;
    out[r.k] += 1;
  }
  return out;
}

/** Weighted draw from the empirical distribution. Returns null when n = 0 (wheel disabled). */
export function drawFromEmpirical(stats: WeatherStats, rng: Rng): WeatherObservation | null {
  if (stats.n === 0) return null;
  let r = rng() * stats.n;
  for (const k of WEATHER) {
    if (r < stats.counts[k]) return k;
    r -= stats.counts[k];
  }
  return WEATHER[WEATHER.length - 1]!;
}

// ---------- Regression ----------
export type Line = { m: number; b: number };

/** Ordinary least squares in °F. null when < 2 points or zero x-variance (no line drawn). */
export function fitLine(points: readonly RegressionPoint[]): Line | null {
  if (points.length < 2) return null;
  const n = points.length;
  const mx = points.reduce((s, p) => s + p.temperatureF, 0) / n;
  const my = points.reduce((s, p) => s + p.cupsSold, 0) / n;
  let sxx = 0;
  let sxy = 0;
  for (const p of points) {
    sxx += (p.temperatureF - mx) ** 2;
    sxy += (p.temperatureF - mx) * (p.cupsSold - my);
  }
  if (sxx === 0) return null;
  const m = sxy / sxx;
  return { m, b: my - m * mx };
}

/** Predicted cups, clamped to >= 0 and rounded. (The design line 2.4x - 135 is negative below 56.25 °F.) */
export const predictCups = (line: Line, x: number): number => Math.max(0, Math.round(line.m * x + line.b));

/** Re-express a °F line in °C: slope is recomputed (2.4 cups/°F = 4.32 cups/°C), not relabelled. */
export const lineInCelsius = (l: Line): Line => ({ m: (l.m * 9) / 5, b: l.b + 32 * l.m });
export const fToC = (f: number): number => ((f - 32) * 5) / 9;

// ---------- Temperature / softmax ----------
export function softmax(logits: readonly number[], tau: number): number[] {
  if (!(tau >= 0.1 && tau <= 1.5)) throw new RangeError('tau must be in [0.1, 1.5]');
  const scaled = logits.map((l) => l / tau);
  const max = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - max)); // subtract max for numeric stability
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

// ---------- Classification: categorical naive Bayes (port of prototype/src/classifier.ts) ----------
export const APPLE_THRESHOLD = 70; // >= 70% -> "Apple"
export const NOT_APPLE_THRESHOLD = 30; // <= 30% -> "Not apple"; otherwise "Uncertain"
const BOOL_FEATURES = ['isRound', 'isFruitLike', 'hasStem', 'hasLeafyCrown'] as const;
const COLORS = ItemColorSchema.options;

/** Laplace smoothing alpha = 1, equal class priors. Returns P(apple | x) in %. */
export function appleConfidence(training: readonly ClassificationItem[], x: ClassificationItem): number {
  const logLik = (cls: readonly ClassificationItem[]): number => {
    const n = cls.length;
    let ll = Math.log((cls.filter((t) => t.color === x.color).length + 1) / (n + COLORS.length));
    for (const f of BOOL_FEATURES) ll += Math.log((cls.filter((t) => t[f] === x[f]).length + 1) / (n + 2));
    return ll;
  };
  const la = logLik(training.filter((t) => t.isApple));
  const ln = logLik(training.filter((t) => !t.isApple));
  return 100 / (1 + Math.exp(ln - la));
}

export type Verdict = 'APPLE' | 'UNCERTAIN' | 'NOT_APPLE';
export const verdictFor = (pct: number): Verdict =>
  pct >= APPLE_THRESHOLD ? 'APPLE' : pct <= NOT_APPLE_THRESHOLD ? 'NOT_APPLE' : 'UNCERTAIN';

// ---------- Coding ----------
export function countBlocks(blocks: readonly Block[]): number {
  let n = 0;
  for (const b of blocks) {
    n += 1;
    if (b.kind === 'LOOP') n += countBlocks(b.body);
    if (b.kind === 'IF_OBSTACLE') n += countBlocks(b.then) + countBlocks(b.else);
  }
  return n;
}

export const showsTextCode = (band: AgeBand): boolean => band === '7-8';

/** Children may move freely to any band at or below the parent's default; anything higher needs the gate. */
const BAND_ORDER: Record<AgeBand, number> = { '3-4': 0, '5-6': 1, '7-8': 2 };
export const bandSwitchNeedsGate = (target: AgeBand, defaultBand: AgeBand): boolean =>
  BAND_ORDER[target] > BAND_ORDER[defaultBand];

// ---------- Classification data (content/labs/classification.ts) ----------
type Spec = Omit<ClassificationItem, 'labelKey' | 'pattern'> & { pattern?: ClassificationItem['pattern'] };
const item = (s: Spec): ClassificationItem => ({ pattern: 'SOLID', ...s, labelKey: `labs.classification.items.${s.id}` });
export const RED_APPLE = item({ id: 'red-apple', color: 'RED', isRound: true, isFruitLike: true, hasStem: true, hasLeafyCrown: false, isApple: true });
export const GREEN_APPLE = item({ id: 'green-apple', color: 'GREEN', isRound: true, isFruitLike: true, hasStem: true, hasLeafyCrown: false, isApple: true, pattern: 'STRIPES' });
export const RED_BALL = item({ id: 'red-ball', color: 'RED', isRound: true, isFruitLike: false, hasStem: false, hasLeafyCrown: false, isApple: false });
export const TOMATO = item({ id: 'tomato', color: 'RED', isRound: true, isFruitLike: true, hasStem: true, hasLeafyCrown: true, isApple: false });
export const PENGUIN = item({ id: 'penguin', color: 'BLACK_WHITE', isRound: false, isFruitLike: false, hasStem: false, hasLeafyCrown: false, isApple: false, pattern: 'DOTS' });
export const TEST_ITEMS = [RED_APPLE, GREEN_APPLE, RED_BALL, TOMATO, PENGUIN] as const;

/** Fixed "not an apple" training examples; none is a test item. */
export const NEGATIVE_TRAINING: readonly ClassificationItem[] = [
  item({ id: 'banana', color: 'YELLOW', isRound: false, isFruitLike: true, hasStem: true, hasLeafyCrown: false, isApple: false }),
  item({ id: 'orange', color: 'ORANGE', isRound: true, isFruitLike: true, hasStem: true, hasLeafyCrown: false, isApple: false }),
  item({ id: 'lemon', color: 'YELLOW', isRound: true, isFruitLike: true, hasStem: false, hasLeafyCrown: false, isApple: false }),
  item({ id: 'leaf', color: 'GREEN', isRound: false, isFruitLike: false, hasStem: true, hasLeafyCrown: false, isApple: false }),
  item({ id: 'frog', color: 'GREEN', isRound: false, isFruitLike: false, hasStem: false, hasLeafyCrown: false, isApple: false }),
  item({ id: 'soccer-ball', color: 'BLACK_WHITE', isRound: true, isFruitLike: false, hasStem: false, hasLeafyCrown: false, isApple: false }),
];

/** 9 red apples (as on the unplugged page) + 4 green apples when toggled on + the negatives. */
export const buildTrainingSet = (includeGreenApples: boolean): ClassificationItem[] => [
  ...Array.from({ length: 9 }, () => RED_APPLE),
  ...(includeGreenApples ? Array.from({ length: 4 }, () => GREEN_APPLE) : []),
  ...NEGATIVE_TRAINING,
];

export function classify(includeGreenApples: boolean, x: ClassificationItem): { confidencePct: number; verdict: Verdict } {
  const pct = appleConfidence(buildTrainingSet(includeGreenApples), x);
  return { confidencePct: Math.round(pct * 10) / 10, verdict: verdictFor(pct) };
}
```

## 4.3 Path, profile and streak schemas (new, v2.1)

These compile with `zod@4` and `tsc --strict --noUncheckedIndexedAccess`, and the selectors pass a Vitest suite covering profile rejection of name keys, lesson order, start suggestions, ISO weeks, the Labs streak with freezes and the practice-pocket rule (checked 2026-11-29 with zod 4.6.7, TypeScript 7.0.2, Vitest 5.1.2). Port them into `lib/schemas/path.ts` and `lib/selectors/path.ts` in Milestone 0 and keep those tests.

```ts
// lib/schemas/path.ts — profiles, learning path and Labs streak (v2.1, CURRICULUM.md).
import { z } from 'zod';

export const DivisionSchema = z.enum(['SPROUTS', 'BUILDERS', 'LABS']);
export type Division = z.infer<typeof DivisionSchema>;

/** 12-week sections (CURRICULUM §1). */
export const SectionSchema = z.enum(['S1', 'S2', 'B1', 'B2', 'B3', 'L1', 'L2', 'L3']);
export type Section = z.infer<typeof SectionSchema>;

/** Age range a grown-up picks behind the gate; it only suggests a start (CURRICULUM §6). */
export const AgeRangeSchema = z.enum(['3-4', '5-6', '7-8', '9-10', '11-12', '13-15']);
export type AgeRange = z.infer<typeof AgeRangeSchema>;

export const LessonKindSchema = z.enum(['WORD', 'WATCH', 'TRY', 'FIX', 'PROJECT', 'UNPLUGGED']);
export type LessonKind = z.infer<typeof LessonKindSchema>;
export const LESSON_ORDER = LessonKindSchema.options; // fixed order of the weekly pattern

export const StrandSchema = z.enum(['CODE', 'DATA', 'LANGUAGE', 'AI_AND_ME']);

/** A stop on the path. Week numbers run per division: Sprouts 1–24, Builders 1–36, Labs 1–36. */
export const StopRefSchema = z.strictObject({
  division: DivisionSchema,
  week: z.int().min(1).max(36),
});
export type StopRef = z.infer<typeof StopRefSchema>;

export const WEEKS_PER_DIVISION = { SPROUTS: 24, BUILDERS: 36, LABS: 36 } as const satisfies Record<Division, number>;

// ---------------------------------------------------------------------------
// Content (content/path/*.json), validated at build time
// ---------------------------------------------------------------------------
export const WeekKindSchema = z.enum(['WARM_UP', 'IDEA', 'COMBINE', 'SECTION_PROJECT', 'CHECKPOINT', 'BRIDGE', 'GRADUATION']);

export const LessonContentSchema = z.strictObject({
  kind: LessonKindSchema,
  activityId: z.string().min(1), // e.g. 'rules.arrows.3step'
  audioKey: z.string().min(1),
  minutes: z.int().min(2).max(15),
});

export const WeekContentSchema = z
  .strictObject({
    stop: StopRefSchema,
    section: SectionSchema,
    weekKind: WeekKindSchema,
    titleKey: z.string().min(1),
    wordKey: z.string().min(1).nullable(), // null for project, checkpoint and graduation weeks
    strands: z.array(StrandSchema).min(1),
    lessons: z.array(LessonContentSchema).length(6),
  })
  .refine((w) => w.lessons.every((l, i) => l.kind === LESSON_ORDER[i]), {
    error: 'lessons must follow WORD, WATCH, TRY, FIX, PROJECT, UNPLUGGED',
  })
  .refine((w) => w.stop.week <= WEEKS_PER_DIVISION[w.stop.division], { error: 'week out of range for division' });
export type WeekContent = z.infer<typeof WeekContentSchema>;

// ---------------------------------------------------------------------------
// Profiles (no personal data: avatar only)
// ---------------------------------------------------------------------------
export const AvatarAnimalSchema = z.enum(['FOX', 'OWL', 'BEAR', 'CAT', 'TURTLE', 'RABBIT', 'WHALE', 'PANDA']);
export const AvatarColourSchema = z.enum(['GREEN', 'BLUE', 'PURPLE', 'AMBER', 'CORAL', 'TEAL']);

export const ProfileSchema = z.strictObject({
  id: z.uuid(), // random, local only, never sent anywhere
  animal: AvatarAnimalSchema,
  colour: AvatarColourSchema,
  ageRange: AgeRangeSchema.nullable(), // set by a grown-up behind the gate
  createdOn: z.iso.date(),
  pacing: z.enum(['FREE', 'ONE_NEW_LESSON_A_DAY']).default('FREE'),
  labsStreakEnabled: z.boolean().default(true), // [COUNSEL] default for 11–12
});
export type Profile = z.infer<typeof ProfileSchema>;
// strictObject: a stray `name`, `birthdate` or `photo` key is a validation error.

export const MAX_PROFILES = 6;
export const ProfileListSchema = z.array(ProfileSchema).max(MAX_PROFILES);

// ---------------------------------------------------------------------------
// Progress (per profile, IndexedDB)
// ---------------------------------------------------------------------------
export const LessonDoneSchema = z.strictObject({
  stop: StopRefSchema,
  kind: LessonKindSchema,
  doneOn: z.iso.date(), // day granularity only
  fullHintsUsed: z.int().min(0).max(20),
  testedOut: z.boolean().default(false),
});

export const CheckpointAnswerSchema = z.strictObject({
  section: SectionSchema,
  questionId: z.string().min(1),
  strand: StrandSchema,
  correct: z.boolean(), // shown to grown-ups only; never scored for the child
  answeredOn: z.iso.date(),
});

export const PracticePocketSchema = z.strictObject({
  id: z.string().min(1),
  forStop: StopRefSchema,
  strand: StrandSchema,
  status: z.enum(['OPEN', 'DONE', 'SKIPPED_BY_GROWN_UP']),
});

export const ProgressSchema = z.strictObject({
  profileId: z.uuid(),
  startStop: StopRefSchema,
  lessons: z.array(LessonDoneSchema),
  checkpoints: z.array(CheckpointAnswerSchema),
  pockets: z.array(PracticePocketSchema),
  graduated: z.array(DivisionSchema), // divisions finished
  wordKeys: z.array(z.string()), // Word Book; only grows
  labsFreezesAdded: z.int().min(0).max(20).default(0), // extra freezes a grown-up added
});
export type Progress = z.infer<typeof ProgressSchema>;
```

```ts
// lib/selectors/path.ts — pure functions; derived values are never stored.
import type { AgeRange, Division, Progress, Section, StopRef } from '../schemas/path';
import { WEEKS_PER_DIVISION } from '../schemas/path';

/** CURRICULUM §6: age range → suggested start. */
export function suggestStartStop(age: AgeRange): StopRef {
  switch (age) {
    case '3-4': return { division: 'SPROUTS', week: 1 };
    case '5-6': return { division: 'SPROUTS', week: 13 };
    case '7-8': return { division: 'BUILDERS', week: 1 };
    case '9-10': return { division: 'BUILDERS', week: 13 };
    case '11-12':
    case '13-15': return { division: 'LABS', week: 1 };
  }
}

export function sectionOf(stop: StopRef): Section {
  const n = Math.ceil(stop.week / 12); // 1, 2 or 3
  const prefix = stop.division === 'SPROUTS' ? 'S' : stop.division === 'BUILDERS' ? 'B' : 'L';
  return `${prefix}${n}` as Section;
}

/** Collection size = finished lessons. It can only grow (FR-09). */
export const collectionSize = (p: Progress, d: Division): number =>
  p.lessons.filter((l) => l.stop.division === d).length;

/** A week is done when all 6 lessons are done, or it was tested out. */
export function weekDone(p: Progress, stop: StopRef): boolean {
  const kinds = new Set(
    p.lessons.filter((l) => l.stop.division === stop.division && l.stop.week === stop.week).map((l) => l.kind),
  );
  return kinds.size === 6;
}

/** Practice pocket rule (FR-11): full hint 3+ times in a week's Fix it lesson. */
export const needsFixItPocket = (p: Progress, stop: StopRef): boolean =>
  p.lessons.some(
    (l) => l.stop.division === stop.division && l.stop.week === stop.week && l.kind === 'FIX' && l.fullHintsUsed >= 3,
  );

/** Practice pocket rule (FR-11): most checkpoint answers on one strand missed. */
export function strandsNeedingPocket(p: Progress, section: Section): string[] {
  const by = new Map<string, { n: number; wrong: number }>();
  for (const a of p.checkpoints.filter((c) => c.section === section)) {
    const s = by.get(a.strand) ?? { n: 0, wrong: 0 };
    s.n += 1;
    if (!a.correct) s.wrong += 1;
    by.set(a.strand, s);
  }
  return [...by].filter(([, s]) => s.wrong > s.n / 2).map(([k]) => k);
}

export const isLastWeek = (stop: StopRef): boolean => stop.week === WEEKS_PER_DIVISION[stop.division];

// ---------------------------------------------------------------------------
// Labs weekly streak (FR-34–38 in the Labs requirements). Weeks run Monday–Sunday on the device clock.
// ---------------------------------------------------------------------------
export const FREEZES_PER_SECTION = 2;

/** ISO-8601 week key, e.g. '2026-W48'. */
export function isoWeekKey(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  d.setUTCDate(d.getUTCDate() - day + 3); // Thursday of this week
  const year = d.getUTCFullYear();
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((d.getTime() - jan4.getTime()) / 86_400_000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export interface LabsStreak {
  weeks: number; // shown as "N weeks"; 0 means "a new streak starts this week"
  freezesLeft: number;
}

/**
 * Walk back from today, one week at a time. A week with a Labs lesson extends the streak.
 * An empty week uses a freeze if one is left (the current week never breaks the streak).
 * Simplification: freezes are pooled (2 per section reached + any a grown-up added).
 */
export function labsStreak(p: Progress, todayIso: string, sectionsReached: number): LabsStreak {
  const activeWeeks = new Set(p.lessons.filter((l) => l.stop.division === 'LABS').map((l) => isoWeekKey(l.doneOn)));
  let freezes = FREEZES_PER_SECTION * Math.max(1, sectionsReached) + p.labsFreezesAdded;
  let weeks = 0;
  let cursor = todayIso;
  let key = isoWeekKey(cursor);
  if (!activeWeeks.has(key)) {
    cursor = shift(cursor); key = isoWeekKey(cursor); // this week isn't over yet
  }
  for (let guard = 0; guard < 520; guard++) {
    if (activeWeeks.has(key)) weeks += 1;
    else if (weeks > 0 && freezes > 0 && hasEarlier(activeWeeks, key)) freezes -= 1;
    else break;
    cursor = shift(cursor); key = isoWeekKey(cursor);
  }
  return { weeks, freezesLeft: freezes };
}

const shift = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 7);
  return d.toISOString().slice(0, 10);
};
const hasEarlier = (active: Set<string>, key: string): boolean => [...active].some((k) => k < key);
```

# 5. iPadOS Safari and browser engineering constraints

## 5.1 Canvas and memory
- No ImageData undo snapshots (D-03). Label map ≈ 6.3 MB per spread; at most one spread's label map in memory at a time.
- Backing canvas scale `min(devicePixelRatio, 2)`. Largest canvas is the 300-DPI A4 export (2480×3508 ≈ 8.7 MP); export renders in tiles if the canvas allocation fails [VERIFY current iPadOS canvas area limit].
- Listen for `contextlost` on canvases and rebuild from the region-colour state (which is the source of truth, not the pixels).

## 5.2 Speech synthesis (fallback only)
- Singleton wrapper: call `speechSynthesis.cancel()` before every new `SpeechSynthesisUtterance`; pick a voice matching the language if present, otherwise skip speech and show the text. `SpeechRecognition` is prohibited.

## 5.3 Apple Pencil and Scribble
- Canvas containers: `touch-action: none; -webkit-user-select: none; -webkit-touch-callout: none`. Parent banner for Scribble (FR-108).

## 5.4 Camera
- Tracks stopped in `finally` and on unmount (FR-502). `getUserMedia` requires HTTPS; support inside Home Screen (standalone) web apps varies by iPadOS version, so the photo-upload fallback is mandatory [VERIFY on iPadOS 26].

## 5.5 Storage eviction (B4)
- WebKit's 7-day deletion of script-writable storage applies to sites not added to the Home Screen. Mitigations: `navigator.storage.persist()`, the Home Screen guide, and backup export/import (FR-603, FR-903).

## 5.6 Audio
- Audio playback must start from a user gesture; the first tap on the home screen unlocks the singleton `HTMLAudioElement`.

## 5.7 Viewports (B10)
- Primary target: iPad (A16, 11th gen) **1180×820** CSS px landscape. Also test **1366×1024** (iPad Pro 12.9") and **1024×768** (older iPads). Portrait is supported but not primary.

# 6. Build-time story generation pipeline (new, C1, D-01, D-02)

## 6.1 Overview

```text
pnpm stories:generate --band <b>   → content/stories/drafts/EN/<b>.json + review/queue.csv (PENDING)
        (human reviews in a spreadsheet: APPROVED / NEEDS_EDIT / REJECTED, edits text in the draft JSON)
pnpm stories:apply-review          → copies APPROVED rows into content/stories/approved/<lang>/<b>.json
pnpm stories:translate --lang ES   → AI-assisted translation drafts of APPROVED EN stories → same review loop
pnpm stories:build                 → public/stories/<lang>/<b>.json (StoryLibraryFileSchema)
pnpm stories:validate              → CI gate (FR-406)
```

Only `stories:build` output is served. The app never imports `@anthropic-ai/sdk`.

## 6.2 Model and API usage
- Model `claude-haiku-5-5` via `@anthropic-ai/sdk` `client.messages.parse()` with `output_config.format = zodOutputFormat(StoryDraftSchema)` (the SDK helper accepts Zod 4; constraints that JSON-schema structured output does not enforce, such as min/max lengths, are moved into descriptions by the SDK and re-checked client-side by Zod).
- `output_config.effort = 'low'` (short creative text; Haiku 5.5 runs adaptive thinking by default).
- **No `temperature`, `top_p` or `top_k`:** newer API versions reject sampling parameters. Variation comes from deterministic per-combo hints (opening type, story shape) derived from a SHA-256 of the combo key and band.
- Check `stop_reason` before using output: on `refusal` or `max_tokens`, or if `parsed_output` is null, retry once, then record `generation-failed` in the queue. Claude Haiku 5.5 has no server-side refusal fallback.
- Idempotent: combos whose draft already has the current `promptVersion` are skipped unless `--force`. Bumping `PROMPT_VERSION` regenerates.
- Credentials from the environment (`ANTHROPIC_API_KEY` or an `ant auth login` profile); never committed.

## 6.3 Generation script (`scripts/stories/generate.ts`)

Compiles under `tsc --strict` against `@anthropic-ai/sdk` 1.14.0 and `zod` 4.6.7 (checked 2026-11-27).

```ts
// scripts/stories/generate.ts — BUILD-TIME ONLY. Never imported by app code.
// Usage: pnpm stories:generate --band 5-6 [--limit 10] [--force] [--concurrency 4]
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, appendFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { parseArgs } from 'node:util';
import {
  AgeBandSchema, PromptWhoSchema, PromptActionSchema, PromptPlaceSchema, PromptMoodSchema,
  StoryDraftSchema, StoryEntrySchema, HexColorSchema, WORD_RANGE, comboKey, countWords,
  type AgeBand, type PromptCombo, type StoryDraft, type StoryEntry,
} from '@/lib/schemas';

const MODEL = 'claude-haiku-5-5';
const PROMPT_VERSION = 'v1';
const DRAFT_DIR = 'content/stories/drafts/EN';
const QUEUE_CSV = 'content/stories/review/queue.csv';

const { values } = parseArgs({
  options: {
    band: { type: 'string' },
    limit: { type: 'string' },
    force: { type: 'boolean', default: false },
    concurrency: { type: 'string', default: '4' },
  },
});
const band: AgeBand = AgeBandSchema.parse(values.band);
const limit = values.limit ? Number(values.limit) : Infinity;
const concurrency = Math.max(1, Math.min(8, Number(values.concurrency)));

// ---------- Prompting. `temperature` is NOT sent (rejected by current API versions);
// variation comes from deterministic per-combo "story shape" hints instead.
const BAND_STYLE: Record<AgeBand, string> = {
  '3-4': 'Sentences of at most 8 words. Present tense. Repetition and a gentle refrain. No conflict, no peril, no scary moments.',
  '5-6': 'Sentences of at most 12 words. One small problem that is solved by trying, noticing a pattern, or asking a friend.',
  '7-8': 'Sentences of at most 18 words. A small problem solved step by step; the character tests an idea, sees it fail, and fixes it.',
};
const OPENINGS = ['a sound', 'a question', 'the weather', 'a small surprise', 'a list of three things', 'a friend arriving'];
const SHAPES = ['try-fail-try-again', 'collect-and-count', 'sort-into-groups', 'follow-the-steps', 'spot-the-pattern', 'make-a-guess-then-check'];

function variationFor(c: PromptCombo): { opening: string; shape: string } {
  const h = createHash('sha256').update(`${comboKey(c)}:${band}`).digest();
  return { opening: OPENINGS[h[0]! % OPENINGS.length]!, shape: SHAPES[h[1]! % SHAPES.length]! };
}

const SYSTEM = `You write short picture-book stories for children for the "Pip & Logic" learning app.
Characters you may name: Pip (a kind robot), Logic (a curious cat), Data Duck, Byte Bunny. Name no other characters, real people, brands, places or products.
Never include: violence, danger, unkind words, food restrictions, body talk, romance, religion, politics, screens or devices as rewards, URLs, or questions asking the reader for personal information.
Show AI and computing ideas as things people build and check, never as magic and never as alive.
Write in English. Return only the JSON requested.`;

function userPrompt(c: PromptCombo): string {
  const { min, max } = WORD_RANGE[band];
  const v = variationFor(c);
  return [
    `Age band: ${band}. ${BAND_STYLE[band]}`,
    `Length: ${min}-${max} words in total, split into 3-12 short paragraphs.`,
    `Who: ${c.who}. Action: ${c.action}. Place: ${c.place}. Mood: ${c.mood}.`,
    `Open with ${v.opening}. Story shape: ${v.shape}.`,
    'conceptTermId: the one dictionary concept the story best shows.',
    'suggestedColors: 2-6 crayon colours as #RRGGBB for colouring the scene.',
  ].join('\n');
}

// ---------- Automated pre-review checks (a human still reviews every story).
const BANNED = /\b(kill|die|dead|blood|gun|weapon|stupid|hate|scary|monster|password|address|phone)\b/i;
const MAX_SENTENCE: Record<AgeBand, number> = { '3-4': 8, '5-6': 12, '7-8': 18 };

function autoChecks(entry: StoryEntry): string[] {
  const issues: string[] = [];
  const parsed = StoryEntrySchema.safeParse(entry);
  if (!parsed.success) issues.push(...parsed.error.issues.map((i) => `schema:${i.path.join('.')}:${i.message}`));
  const text = entry.paragraphs.join(' ');
  if (BANNED.test(text)) issues.push('banned-word');
  if (/https?:|www\./i.test(text)) issues.push('url');
  const longest = Math.max(...text.split(/[.!?]+/).map((s) => s.trim().split(/\s+/).filter(Boolean).length));
  if (longest > MAX_SENTENCE[band] + 2) issues.push(`long-sentence:${longest}`);
  return issues;
}

const csvCell = (s: string): string => `"${s.replaceAll('"', '""')}"`;

// ---------- Generation
const client = new Anthropic(); // credentials from the environment; never committed

async function generateOne(c: PromptCombo): Promise<{ entry: StoryEntry | null; issues: string[] }> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await client.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      system: SYSTEM,
      messages: [{ role: 'user', content: userPrompt(c) }],
      output_config: { effort: 'low', format: zodOutputFormat(StoryDraftSchema) },
    });
    if (res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens' || !res.parsed_output) continue;
    const draft: StoryDraft = res.parsed_output;
    const entry: StoryEntry = {
      id: `${comboKey(c)}.${band}.EN`,
      ageBand: band,
      language: 'EN',
      combo: c,
      title: draft.title,
      paragraphs: draft.paragraphs,
      conceptTermId: draft.conceptTermId,
      suggestedColors: draft.suggestedColors.filter((x) => HexColorSchema.safeParse(x).success).slice(0, 6),
      provenance: { method: 'AI_ASSISTED_HUMAN_REVIEWED', model: MODEL, promptVersion: PROMPT_VERSION, generatedAt: new Date().toISOString(), sourceStoryId: null },
      review: { status: 'PENDING', reviewer: null, reviewedAt: null, editedByHuman: false },
    };
    return { entry, issues: autoChecks(entry) };
  }
  return { entry: null, issues: ['generation-failed'] };
}

async function main(): Promise<void> {
  await mkdir(DRAFT_DIR, { recursive: true });
  await mkdir('content/stories/review', { recursive: true });
  const draftPath = `${DRAFT_DIR}/${band}.json`;
  const existing: Record<string, StoryEntry> = existsSync(draftPath) ? JSON.parse(await readFile(draftPath, 'utf8')) : {};
  if (!existsSync(QUEUE_CSV)) {
    await writeFile(QUEUE_CSV, 'story_id,age_band,language,title,word_count,auto_issues,status,reviewer,reviewed_at,notes\n');
  }

  const combos: PromptCombo[] = [];
  for (const who of PromptWhoSchema.options)
    for (const action of PromptActionSchema.options)
      for (const place of PromptPlaceSchema.options)
        for (const mood of PromptMoodSchema.options) combos.push({ who, action, place, mood });

  const todo = combos
    .filter((c) => values.force || existing[`${comboKey(c)}.${band}.EN`]?.provenance.promptVersion !== PROMPT_VERSION)
    .slice(0, limit);

  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < todo.length) {
      const c = todo[next++]!;
      const { entry, issues } = await generateOne(c);
      const id = `${comboKey(c)}.${band}.EN`;
      if (entry) existing[id] = entry;
      await appendFile(QUEUE_CSV, [
        id, band, 'EN', entry?.title ?? '', String(entry ? countWords(entry.paragraphs) : 0),
        issues.join('|'), 'PENDING', '', '', '',
      ].map(csvCell).join(',') + '\n');
      console.log(`${issues.length ? 'FLAG' : 'ok  '} ${id} ${issues.join('|')}`);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  await writeFile(draftPath, JSON.stringify(existing, null, 2) + '\n');
}

main().catch((err: unknown) => {
  if (err instanceof Anthropic.APIError) console.error(`API error ${err.status}: ${err.message}`);
  else console.error(err);
  process.exit(1);
});
```

## 6.4 Review queue CSV (`content/stories/review/queue.csv`)

| Column | Meaning |
|---|---|
| `story_id` | `WHO.ACTION.PLACE.MOOD.<band>.<lang>` |
| `age_band`, `language`, `title`, `word_count` | From the draft |
| `auto_issues` | `|`-separated results of the automated checks (`schema:…`, `banned-word`, `url`, `long-sentence:N`, `generation-failed`) |
| `status` | `PENDING` → reviewer sets `APPROVED`, `NEEDS_EDIT` or `REJECTED` |
| `reviewer` | Staff initials |
| `reviewed_at` | ISO 8601 date-time |
| `notes` | Free text for the reviewer |

**Review checklist** (in `content/stories/review/CHECKLIST.md`): age-appropriate vocabulary; no peril, unkindness or stereotypes; AI shown as a tool people build and check (never alive, never magic); the named concept is shown correctly; consistent characters; reads aloud well. A story with any `auto_issues` cannot be approved until fixed. `apply-review.ts` sets `review.status`, `reviewer`, `reviewedAt`, and `editedByHuman = true` if the reviewer changed the text (hash comparison).

## 6.5 Translation
- `stories:translate` drafts ES/FR/ZH versions of **approved** EN stories with the same model and structured output (`provenance.method = 'AI_TRANSLATED_HUMAN_REVIEWED'`, `sourceStoryId` set), then they enter the same review queue for a native-speaker reviewer. Human-translated stories use `HUMAN_TRANSLATED`.

## 6.6 Cost estimate
- EN library: 768 stories × (~1.5K input + ~1.5K output tokens, including thinking) ≈ 1.2M input + 1.2M output tokens ≈ $0.12 + $0.58 ≈ **under $1**; with retries and three translation languages, **a few dollars**. The Message Batches API (50% price) MAY be used for large reruns [VERIFY batch support for structured outputs before switching].
- The real cost is human review time (768 EN stories + translations) [founder: reviewer budget].

## 6.7 Copyright posture
- Human selection, review and editing of every story, plus human-authored art, is the basis for the deck's IP claim; see the U.S. Copyright Office report *Copyright and Artificial Intelligence, Part 2: Copyrightability* (January 2025) [COUNSEL to confirm how it applies].

# 7. Claude Code execution plan (Milestones 0–6)

> **v2.1 note.** The build order is now set by `final/src/pip-logic-requirements.md` §6.2: M0 set-up → M1 foundations (now including the path map, path engine, profiles, placement, Word Book and Pip's Garden from §3.15/§4.3) → **T1 first test build** (Sprouts weeks 1–4) → M2–M3 the rest of Sprouts → M4 v1 launch readiness → M5–M7 Builders sections. The milestones below still describe *how* to build and verify each lab; schedule them by the week that first uses the lab (CURRICULUM §10.4). Add `pnpm check:path` (FR-1316) to `pnpm verify`.

Every milestone: work on a branch, keep `pnpm verify` green, and finish with the listed commands exiting 0. `pnpm verify` = `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.

Playwright projects (all `browserName: 'webkit'`, `hasTouch: true`): `ipad-1180x820` (primary), `ipad-1366x1024`, `ipad-1024x768`. E2E runs against `pnpm build && pnpm start` (production, so the service worker is active).

## Milestone 0: Repo bootstrap

- **Tasks:** Next.js 16 + TS strict (`noUncheckedIndexedAccess`), pnpm, ESLint (flat config, `next/core-web-vitals`, `no-restricted-imports` banning `@anthropic-ai/sdk` outside `scripts/`), Prettier, Vitest + happy-dom, Playwright (3 WebKit projects), `vitest bench` with `bench/budgets.json`, GitHub Actions CI (install → verify → e2e → upload Playwright report), `CLAUDE.md` (stack, commands, "never add network calls or third-party scripts", "schemas live in lib/schemas", "selectors compute derived values", definition of done), `package.json` scripts: `dev build start lint typecheck test bench e2e verify check:i18n check:audio check:spreads check:no-network build:spreads stories:generate stories:apply-review stories:translate stories:build stories:validate`. Copy §4.1/§4.2 into `lib/schemas` and `lib/selectors`. Port the `prototype/src/` engines and their Vitest suites into `lib/` (`rng`, `stats`, `regression`, `temperature`, `classifier`, `robotEngine`, `regionFill`, `parentGate`), reconcile names with §4.1, and apply the SPEC constants (τ stops, LOOP 2–5, 200-step cap, 50-command undo, `hasLeafyCrown`).
- **Verification:**
  ```bash
  pnpm install --frozen-lockfile
  pnpm verify
  pnpm vitest run lib/schemas lib/selectors      # schema + selector tests from §4
  pnpm vitest run lib                            # all ported prototype suites pass (prototype had 78 passing tests)
  pnpm exec playwright test e2e/smoke.spec.ts    # home page renders on all 3 projects
  test -f CLAUDE.md && grep -q "pnpm verify" CLAUDE.md
  ```

## Milestone 1: Shell, tokens, i18n, audio, storage, gate, offline, headers

- **Tasks:** Tailwind v4 `@theme` tokens (Design doc colours + logic glyph map), fonts, home hub, child top bar (FR-005), age band (FR-001), primary + second language (FR-002, FR-701–703), audio singleton and asset convention (FR-003, FR-751–754) with placeholder EN audio, Zustand stores with the localStorage/IndexedDB split (FR-904), parental gate (FR-004), `/parent` shell, Serwist SW + `/offline` (FR-901–903), security headers (FR-1001–1002), error/empty-state components (FR-006), reduced motion (FR-803).
- **Verification:**
  ```bash
  pnpm verify
  pnpm check:i18n
  pnpm vitest run lib/store lib/audio lib/gate   # ported prototype/src/parentGate.test.ts: full-width digits, 30 s lockout after 3 wrong; band-switch gate rule
  pnpm exec playwright test e2e/gate.spec.ts      # 2-digit×1-digit; audio says only "Ask a grown-up"; no long-press path
  pnpm exec playwright test e2e/offline.spec.ts   # load, setOffline(true), reload every route
  pnpm exec playwright test e2e/headers.spec.ts   # CSP, HSTS, Permissions-Policy present
  pnpm check:no-network
  pnpm exec playwright test e2e/a11y.spec.ts      # axe: no serious/critical
  ```

## Milestone 2: Colouring engine, spreads, print, coding lab

- **Tasks:** Spread build pipeline (FR-109) with 2 fixture spreads; label map loader/decoder, region paint, forgiving taps, command undo/redo (FR-101–103); raster mode worker + freehand scanline fill; print exporter Letter/A4 vector PDF + 300-DPI PNG (FR-107); coding lab with both instruction sets, debugger and 7–8 code preview (FR-104–106); scribble banner (FR-108); IndexedDB artwork autosave.
- **Verification:**
  ```bash
  pnpm check:spreads && pnpm build:spreads   # includes ≥6 px region / ≥3 px line rules
  pnpm vitest run lib/canvas          # ported prototype/src/regionFill.test.ts: zero bleed; 50-command undo/redo; label 0 snaps to nearest region
  pnpm bench --run                    # paintRegion within bench/budgets.json
  pnpm vitest run lib/engine          # ported prototype/src/robotEngine.test.ts + LOOP 2–5, 200-step cap, goal ends run, MISSED_GOAL, block paths; codegen snapshots
  pnpm vitest run lib/canvas/exporter # PDF page sizes 612x792 and 595x842 pt; PNG 2550x3300 and 2480x3508
  pnpm exec playwright test e2e/color-code.spec.ts e2e/coding-lab.spec.ts
  ```

## Milestone 3: Statistics, classification and regression labs

- **Tasks:** Stats lab with quick and diary modes, sample seasons, chart, metrics, guess-then-spin wheel and 10-spin tally (FR-201–206). Classification lab "Is it an apple?" with the pinned model, toggle, non-colour cues (FR-305). Regression lab 60–100 °F, clamp, °C display, band variants (FR-306). Free taste levels flagged for the AI/ML labs (FR-307).
- **Verification:**
  ```bash
  pnpm vitest run lib/selectors       # ported prototype stats/regression tests: N=0 → null, mode list, largest-remainder sums to 100, OLS, clamp ≥0, °C slope 4.32
  pnpm vitest run lib/labs/classification  # ported prototype/src/classifier.test.ts + hasLeafyCrown; FR-305 labels; green-apple drop > 20 points
  pnpm vitest run lib/labs/wheel      # seeded RNG: guess compared; 10-spin tally; disabled at N=0
  pnpm exec playwright test e2e/stats-lab.spec.ts e2e/classification.spec.ts e2e/regression.spec.ts
  ```

## Milestone 4: AI use-case labs and dictionary

- **Tasks:** Magic Fog coarse-to-fine (FR-301), Robot AI sensor matrix and rules (FR-302), Meaning Bridge EN→ES/FR with the corrected examples (FR-303), Silliness dial with τ stops and band-dependent numbers (FR-304), Multilingual dictionary with 12 terms (FR-601).
- **Verification:**
  ```bash
  pnpm vitest run lib/labs/fog         # frame k: noise ↓ and detail ↑ monotonic; seeded snapshot
  pnpm vitest run lib/labs/robotSim    # camera cannot hear bell; whiskers only on contact
  pnpm vitest run lib/labs/translation # alignments are permutations; "la grande voiture rouge", "el coche rojo grande"
  pnpm vitest run lib/selectors/softmax # ported prototype/src/temperature.test.ts with stops 0.1/0.3/0.6/1.0/1.5; τ outside [0.1,1.5] throws; every content file passes the ≥0.6 logit-gap rule
  pnpm exec playwright test e2e/ai-labs.spec.ts --project=ipad-1180x820 --project=ipad-1366x1024
  # e2e asserts state transitions for each of the 3 age bands (A12) and that no % or τ appears below 7–8
  ```

## Milestone 5: Prompt Studio and story library

- **Tasks:** Card selector and layered preview (FR-401–402); generation, review, translation, build and validate scripts (§6); 12 evergreen stories per band; story reader with audio, second language and client-rendered disclosure (FR-404–405); coverage gate (FR-406). Run `stories:generate` for all 3 bands and hand the queue to the reviewer (the run itself needs an API key and is not part of CI).
- **Verification:**
  ```bash
  pnpm typecheck                         # includes scripts/stories/*.ts
  pnpm vitest run scripts/stories        # auto-checks; CSV escaping; apply-review sets editedByHuman; mocked SDK: refusal → retry → generation-failed
  pnpm stories:build && pnpm stories:validate
  pnpm exec playwright test e2e/prompt-studio.spec.ts   # every combo key resolves to a story or the documented fallback
  ! grep -rn "@anthropic-ai/sdk" app components lib     # SDK never in app code
  pnpm check:no-network
  ```

## Milestone 6: Scanner, parent dashboard, entitlements, release hardening

- **Tasks:** Scanner with distinct markers, homography, white balance, coverage, skin texture and fallbacks (FR-501–506). Parent dashboard: timer (FR-604), local data and backups (FR-603), wipe (FR-605), progress (FR-606), how-it-works (FR-607), licence redeem and gates (FR-1101–1106). Metrics route behind the flag (FR-1201–1203). Full E2E, a11y and perf pass; on-device QA record.
- **Verification:**
  ```bash
  pnpm vitest run lib/scanner            # homography recovers synthetic warps (< 1 px error); coverage on fixture photos
  pnpm vitest run lib/entitlements       # one test per FR-1101 row; tampered signature rejected; expired licence → FREE
  pnpm vitest run lib/storage            # backup export → import round trip equals original; migrations
  pnpm exec playwright test              # all specs, all 3 WebKit projects
  pnpm exec playwright test e2e/scanner.spec.ts   # fake camera: tracks stopped after capture and on unmount
  pnpm exec playwright test e2e/timer.spec.ts     # clock mocked: sand-timer at T-2min, rest screen at T, Off = null never fires
  METRICS_ENABLED=false pnpm build && curl -s -o /dev/null -w "%{http_code}" -X POST localhost:3000/api/metrics | grep 404
  pnpm check:no-network && pnpm check:i18n && pnpm check:audio
  ```
  Manual: on-device perf trace (FR-102b) and VoiceOver walkthrough recorded in `docs/qa/`.

# 8. Final QA and launch acceptance checklist

## Offline resilience and performance
- [ ] Every route works in Airplane Mode after first load (FR-906), on all 3 WebKit projects.
- [ ] `paintRegion` within CI budget; on-device tap-to-paint < 30 ms p95 on iPad (A16) recorded (FR-102).
- [ ] No ImageData snapshots held; undo holds ≤ 50 commands; no canvas context loss during a 20-minute colouring session on device.
- [ ] Storage persistence requested; Home Screen guide shown when not standalone; backup round trip works.

## Pedagogical and module integrity
- [ ] (v2.1) Every week in `content/path/` passes `WeekContentSchema` (6 lessons, fixed order) and has a word, audio and talk card.
- [ ] (v2.1) No streak, hearts, XP or leaderboard element in Sprouts or Builders; the Labs streak appears only on the Labs path and only when enabled; no notification permission is requested anywhere.
- [ ] (v2.1) Collections never shrink; checkpoint answers are never shown to the child as a score.
- [ ] (v2.1) `ProfileSchema` rejects name, birthdate and photo keys; a full session's network log has no profile data.
- [ ] All 6 AI/ML labs + stats lab + coding lab work in all **3** age bands, with the band variants in §3.
- [ ] Regression, mode (incl. ties), P(Rain) (incl. N = 0) and softmax match unit fixtures.
- [ ] Classification labels match the FR-305 table and the ported prototype tests.
- [ ] Meaning Bridge shows "el coche rojo grande" / "la grande voiture rouge".
- [ ] No text code, %, or τ shown below age 7.
- [ ] Text and thin icons use the text-safe colour variants (D-27); axe contrast check passes.

## Security, safety and privacy
- [ ] No child PI collected, stored off-device or transmitted; `check:no-network` passes.
- [ ] No third-party analytics, ads or tracking requests; CSP `connect-src 'self'` present.
- [ ] No runtime model call exists in the shipped app (`@anthropic-ai/sdk` absent from the client bundle).
- [ ] Every shipped story is `APPROVED`; disclosure is rendered client-side; parent info says "AI-assisted, human-reviewed".
- [ ] Metrics route returns 404 unless explicitly enabled after counsel sign-off.

## Hardware and Safari
- [ ] Camera tracks stop immediately after capture and on unmount; upload fallback works.
- [ ] Canvas does not trigger text selection, callouts or Scribble glitches.
- [ ] Rapid audio toggling never locks speech or audio.

## Parent controls and compliance
- [ ] Parental gate guards every item listed in FR-004; audio never reads the question; no long-press path.
- [ ] Session timer: sand-timer at T−2 min, rest screen at T, Off (`null`) never fires; a new session starts only on cold launch or after ≥ 30 min in the background.
- [ ] A child can switch to a lower band freely; a higher band than the parent's default asks for the gate.
- [ ] "Clear local data" removes all IndexedDB and localStorage keys.
- [ ] No purchase UI, prices or locked-content indicators in child views (FR-1102).
- [ ] axe: no serious/critical violations; VoiceOver walkthrough recorded.
- [ ] [COUNSEL] sign-off recorded for privacy notice, disclosure wording and (if enabled) metrics.

# 9. Traceability: Deck claims ↔ SPEC

Status key: **Supported** = the SPEC delivers it as stated. **Supported (changed)** = delivered, but the deck wording must change. **Partial** = only part is in v1. **Not supported** = not in v1 or contradicted; the deck must change. **Out of scope** = not a SPEC matter.

| # | Deck claim (slide) | Status | SPEC reference / required deck change |
|---|---|---|---|
| 1 | Zero open chat (3, 9) | Supported | Non-goal 2, FR-401; v1 has no runtime model at all. |
| 2 | Zero child PII (3, 9) | Supported | Non-goal 1, FR-1001/1003, D-01. |
| 3 | Offline-first PWA (3) | Supported | FR-901–906, D-06. |
| 4 | 100% free scanner, Guideline 3.1.1 (3, 8) | Supported | FR-506, FR-1101. |
| 5 | One photo; camera turns off immediately (3) | Supported | FR-501–502. |
| 6 | 4 corner robot-bolt markers (3) | Supported (changed) | Markers are 4 *different* bolt glyphs (FR-501). |
| 7 | Child's crayon-coloured robot runs their logic (3) | Supported | FR-503 step 5, FR-505. |
| 8 | 6 hands-on labs + coding & statistics (4) | Supported | FR-101–106, FR-201–206, FR-301–306. |
| 9 | Magic Fog "100% static to 0% crisp; AI sculpts noise" (4) | Supported (changed) | Coarse-to-fine reveal (FR-301); avoid "latent". |
| 10 | Word-order flip across English, Spanish & French (4) | Supported | FR-303 (EN→ES/FR; ZH later). |
| 11 | Silliness dial + 4-card Prompt Studio (4) | Supported | FR-304, FR-401–402. |
| 12 | Classification "Sort Fruit vs. Toy" (4) | Not supported | Replaced by "Is it an apple?" (FR-305, D-14). Deck must change. |
| 13 | Weather charts (Mode, %) + Lemonade scatter & trend (4) | Supported | FR-201–206, FR-306. |
| 14 | Developmental table per band (5) | Supported | Band variants in FR-206, FR-301–306; 3–6 absolute arrows (D-10). |
| 15 | "Block-to-real-code translator" for 7–8 (5) | Supported (changed) | Pseudo-Python default + optional JS (D-11). |
| 16 | Stories 200–400 / 300–450 / 400–600 words (5) | Supported | `WORD_RANGE`, §6. |
| 17 | Bilingual vocabulary (3) | Supported | FR-002 second language, FR-601. |
| 18 | Free scanner + starter labs; $29.99/yr family (8) | Supported | FR-1101–1103: free scanner, colouring, coding, stats, dictionary and a taste of each AI lab; web payment provider [VERIFY/founder]. |
| 19 | $4.99 expansion packs (8) | Partial | Pack IDs in the licence schema; purchase flow not in v1. |
| 20 | School bundles $60 / $99 / $199, 3.1.3(c) (8) | Partial | `SCHOOL` tier and seats in licence; no seat management in v1. |
| 21 | 3-tier AI routing; on-device Apple Foundation Models at $0 (9, 11) | Not supported | Tier 1 needs a native wrapper (Appendix C, D-24); not a PWA feature. |
| 22 | Budget cloud fallback (Claude Haiku 5.5 / "GPT-6 Luna") = $0.042–0.0465/child/month (9) | Not supported | v1 runtime AI cost is $0; Haiku 5.5 is used only at build time (a few dollars once). Remove "GPT-6 Luna" (unverifiable). |
| 23 | "Separate blocking parental consent eliminates retention liability" (9) | Not supported | No consent mechanism in v1; a gate toggle is not COPPA VPC (C1). Claim "no child data collected", reviewed by counsel. |
| 24 | Age-band system prompts + Pass-2 moderation + silent regeneration + Art. 50 badges (9) | Supported (changed) | Build-time pipeline with automated checks and **human review of every story** (FR-403); disclosure "AI-assisted, human-reviewed" (FR-404). |
| 25 | COPPA penalties $53,088 per violation (9) | Supported (changed) | "As of 2025; adjusted annually." Rule compliance date 22 Apr 2026 (not "effective"). |
| 26 | Voiceover-assisted math parental gate (9) | Not supported | Audio must not read the question (FR-004, B14). Deck must change. |
| 27 | Zero third-party ad/analytics SDKs (9) | Supported | Non-goal 3, FR-1003. |
| 28 | Works on base A16 iPads and M-series (9) | Supported | §5.7 viewports, FR-102 budgets. Device price "$449" is not a SPEC matter [VERIFY]. |
| 29 | Human-authored vector seeds; protectable IP (9) | Supported | §1 Characters and IP, FR-109 provenance, §6.7 [COUNSEL]. |
| 30 | Covers voiceprints/biometrics (9) | Supported | Non-goal 6: no microphone or speech recognition. |
| 31 | "6-milestone Claude Code sprint" (11) | Supported (changed) | Now Milestones 0–6 (7 milestones). |
| 32 | Vol 1 "Ages 4–6" (11) | Not supported | Vol 1 = Ages 5–6 (A10). |
| 33 | Native iPadOS Kids Category companion (11) | Out of scope | SPEC covers the PWA; FR-1104 and Appendix C note native constraints. |
| 34 | KPI: Book-to-App activation; free-to-paid conversion (12) | Partial | Counters defined (FR-1201–1203) but off until counsel sign-off; App Store Connect for native. |
| 35 | "Interactive prototype live / 6-Lab prototype COMPLETED" (1, 11) | Out of scope | Not verifiable from the SPEC [VERIFY]. |
| 36 | KDP 2-title/week cap; royalty $4.35–4.95 (8, 11) | Out of scope | Print business claims; see deck agent [VERIFY]. |
| 37 | "Over 90% of brain development by age 5" (2) | Out of scope | Misquote (C7); not a SPEC claim. |
| 38 | Market sizes and competitor stats (6, 7) | Out of scope | Need sources [SOURCE NEEDED] (C9). |

# Appendix A. Regulatory references used in this SPEC

All items need counsel review before external use [COUNSEL].

| Topic | Reference | Status in this SPEC |
|---|---|---|
| COPPA | FTC amended COPPA Rule: published 22 Apr 2025, effective 23 Jun 2025, compliance deadline 22 Apr 2026. Civil penalty $53,088 per violation (2025 inflation adjustment; adjusted annually). | Design avoids collecting child PI; no VPC claimed. |
| EU minors online | Digital Services Act Art. 28; European Commission 2025 Guidelines on the protection of minors. | Informs no-dark-patterns and timer design. |
| UK | ICO Age-Appropriate Design Code. | Same. |
| EU pending | Proposed Digital Fairness Act (addictive design) [VERIFY status]. | Track. |
| EU AI Act | Art. 50 transparency obligations apply from 2 Aug 2026 [VERIFY current status]. | Client-rendered disclosure, parent-facing wording. |
| GDPR | Art. 8 (child's consent for information society services). | No consent-based processing in v1. |
| Apple | Guideline 1.3 (Kids Category: parental gate before external links/purchases; no third-party analytics or ads), 3.1.1 (no unlocking with physical items/QR/AR markers), 3.1.3(c) (Enterprise Services). | FR-004, FR-506, FR-1101–1106. |
| Copyright | U.S. Copyright Office, *Copyright and Artificial Intelligence, Part 2: Copyrightability* (Jan 2025). | §6.7. |

The non-existent "EU KIDS Act" cited in v1 has been removed (C2).

# Appendix B. Phase 3 (deferred): runtime cloud story generation — needs counsel sign-off

**Not built in v1.** Build only after (1) counsel signs off in writing, (2) the pre-generated library has proven insufficient, and (3) this appendix is promoted into §3 with tests.

Design constraints (collect **no personal information**, so that it can fit COPPA's support-for-internal-operations reasoning [COUNSEL]):
- Request body: `Phase3StoryRequestSchema` only (enums; no free text; **no consent flag**, because a server with no accounts cannot verify one).
- A server proxy that strips client IPs before forwarding, keeps **no logs** of requests or responses, sets no cookies, uses no persistent or device identifiers, and forwards only the enum payload to the model provider under zero-data-retention terms [VERIFY provider eligibility].
- Same structured-output schema and automated checks as §6, plus a second moderation pass; on any failure, return the approved static story for the combo (the static library remains the fallback).
- Output labelled "made with a computer helper, not checked by a person" in parent info (differs from the v1 "human-reviewed" wording) [COUNSEL].
- Rate limiting per FR-1004; budget cap per month with automatic switch to the static library when reached.
- The parent setting is described as a **product setting**, never as "COPPA consent".

# Appendix C. Phase 3 (deferred): native wrapper and Tier 1 on-device models

- Apple's Foundation Models framework is Swift-only, requires iOS/iPadOS 26 or later and Apple Intelligence-capable hardware (A17 Pro or M1 and later), and cannot be called from a PWA.
- Option: a native app hosting the PWA in `WKWebView` with a Swift message bridge (or a Capacitor plugin) exposing a narrow, enum-only API (`generateStory(combo, band, language)`), with the same Zod validation and automated checks on the result, falling back to the static library on unsupported devices.
- Kids Category rules (Guideline 1.3), StoreKit purchases (FR-1104) and App Store review of on-device generated content need review before this is planned [VERIFY].

# Appendix D. Open questions (for the founder)

v2.1 additions (see `docs/CURRICULUM.md` §12): Labs weekly streak and its default for 11–12 [COUNSEL]; nameless avatar profiles and the on-device age range [COUNSEL]; App Store Kids Category age band for a 3–15 app [VERIFY]; 13–15-year-olds under the UK Children's Code and GDPR Art. 8 [COUNSEL]; who writes and reviews 96 weeks (576 lessons).

See `handoff/spec-REPORT.md` §"Open questions" for the maintained list.
