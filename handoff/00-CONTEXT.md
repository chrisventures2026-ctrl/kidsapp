# Pip & Logic — Context Hand-off (read this first)

**Written by:** the orchestrating session, 2026-11-27. Every agent starts from this file.
**Sources:** `docs/original/` (markdown conversions of the PRD/SPEC, the Design Doc, the Pitch Deck, plus the original `.pptx`).

## 1. What the product is
An iPad-first PWA that goes with physical KDP colouring books and teaches AI-age concepts to ages 3–8 (coding,
stats/probability, ML classification + regression, image generation, robot AI, translation, LLMs).
There are 3 age bands: 3–4 Emergent Explorers, 5–6 Pattern Builders, 7–8 Junior Architects.
Positioning: privacy first (no child PII), offline first, no open chat, no dark patterns.
Business model: $11.99 print book, $29.99/yr family subscription, $60–$199/yr school bundles.

## 2. Objective the docs must serve
1. **PRD/SPEC** — something Claude Code can execute milestone by milestone, with no contradictions.
2. **Design doc** — a single source of truth for UX that agrees with the SPEC.
3. **Deck** — claims that are accurate and defensible for investors, and that agree with the SPEC.

## 3. Verified findings (the orchestrator checked these; apply them)

### A. Cross-document contradictions (pick the resolution given)
| # | Conflict | Resolution |
|---|---|---|
| A1 | Languages: the PRD has a 4-way EN/ES/FR/ZH switch; the Design doc pairs English with one second language; the dictionary is called "tri-lingual" but lists 4 languages; the Translation lab offers only ES/FR | UI languages are EN, ES, FR, ZH. Model: **primary UI language + optional "second language" shown alongside** (the bilingual pedagogy). Rename "Tri-Lingual" to **"Multilingual"** everywhere. Translation lab: EN→ES/FR at launch, ZH later (its word order differs and needs separate content). |
| A2 | Dictionary terms differ (PRD: Algorithm, Data, Model, Pattern, Prompt, Robot, Training, Prediction. Design: Algorithm, Data, Sensor, Pattern, Loop, Model, Bias, Prompt) | Use the union, capped at **12**: Algorithm, Loop, Data, Pattern, Sensor, Robot, Training, Model, Prediction, Bias, Prompt, Probability. |
| A3 | Code preview: the PRD says JavaScript, the Design doc says Python | Code preview is **age 7–8 only**. Python-style pseudocode by default (more readable for kids) with an optional JS tab. Ages 3–4 and 5–6 never see text code. |
| A4 | Colour→logic mapping: PRD Red=IF, Blue=THEN, Green=LOOP; Design tokens Amber=If/Then, Blue=movement, Purple=loops, Green=start/success, Coral=bugs | **The Design tokens win.** Also add a **shape glyph to every logic colour** (◆ IF, ▶ move, ↻ loop, ● start, ✕ bug) — red/green colour-vision deficiency affects ~8% of boys. |
| A5 | Regression temperature: PRD 55–100°F, Design 60–95°F, wireframe 60–100°F | **60–100°F**. Clamp predicted cups to ≥0 (with the design's line y=2.4x−135, 55°F gives −3 cups). Offer a °C display option for EU/FR markets. |
| A6 | Temperature dial: PRD 0.1–1.0, Design 0–100 and 0.0–1.0 | Internal τ ∈ [0.1, 1.5], softmax(logits/τ). The UI shows a 5-stop "Silliness" dial and never a raw number below age 7. τ=0 is undefined (division by zero) and is not allowed. |
| A7 | Classification items: PRD Red Apple/Green Apple/Tomato/Penguin with labels Apple/Not-Apple; Design Fruit-vs-Toy, green tomato, tomatillo, toy apple, red ball; unplugged page 9 red+1 green vs wireframe 8+1 | One task: **"Is it an apple?"** Training items: red apples and green apples (toggle). Test items: red apple, green apple, **red ball** (shares the colour feature), **tomato** (red, round, edge case), penguin (clear negative). Drop "Fruit vs Toy" (a tomato *is* a fruit, which confuses the lesson). Unplugged page: 9 red + 1 green, everywhere. |
| A8 | Coding blocks: PRD uses relative turns (TURN_LEFT/RIGHT); Design uses absolute directions (Move Up/Right) and Paint Purple | Ages 3–6: **absolute arrows** (↑→↓←); relative turning from the robot's point of view is developmentally hard before about age 7. Ages 7–8: relative turns + IF/ELSE + loops. The engine supports both instruction sets. |
| A9 | Prompt cards: enums PIP_ROBOT/LOGIC_CAT…; wireframes show Monkey/Skateboards/Volcano and CAT/SPACE/CRAYON | **The enums win.** Redraw the wireframes using the enum vocabulary. Rename `FAILS_FORWARD` to `TRIES_AGAIN` (age-appropriate). |
| A10 | Book volume ages: Vol 1 "Ages 4–6" straddles two bands | Vol 1 = **Ages 5–6** (core band), Vol 2 = 3–4, Vol 3 = 7–8. |
| A11 | Model naming: PRD "Claude Haiku 3.5 / GPT-4o-mini at $0.10/$0.50"; deck "Claude Haiku 5.5 / GPT-6 Luna" | **Verified:** Claude Haiku 5.5, model id `claude-haiku-5-5`, costs $0.10 in / $0.50 out per 1M tokens (≤100K-token prompts). Haiku 3.5 is wrong. Remove unverifiable competitor model names. |
| A12 | Milestone 4 verification says "4 age-band modes" | There are **3**. |
| A13 | Design IA lists the Snap & Lock Scanner as AI lab #8 | It is a bridge utility, not a lab. Move it. |

### B. Technical errors in the SPEC
- **B1 Flood fill cannot see SVG boundaries.** The fill runs on the bottom canvas, but the boundaries live in a *separate* SVG layer above it, so the algorithm has nothing to stop at. **Better approach:** at load, rasterise the line art once into an offscreen **region-ID label map** (Uint16Array, one connected-component label per closed region, with the boundary mask dilated by 1px for anti-aliasing). A tap becomes an O(1) lookup, then a pixel paint of that label's pixels. Undo stores `(regionId, prevColor)` commands, a few bytes each, instead of 10 ImageData snapshots (~12.6MB each at 2048×1536, ~126MB in total, which risks Safari's canvas memory limit). Even simpler for vector spreads: set the SVG `<path fill>` directly. Keep the scanline flood fill only for freehand or scanned art.
- **B2 300 DPI vector PDF is self-contradictory.** A vector PDF has no DPI. Spec: vector PDF at US Letter 612×792pt and **A4** 595×842pt (EU/FR market), plus a 300-DPI PNG fallback.
- **B3 Offline-first, but no service worker is specified.** Add Serwist (`@serwist/next`) precaching of routes, SVG spreads and audio. "100% offline" acceptance is untestable without it.
- **B4 Safari storage eviction.** WebKit ITP deletes script-writable storage after 7 days without use for sites not added to the Home Screen. Call `navigator.storage.persist()`, prompt the parent to "Add to Home Screen", and add an export/import backup of artwork.
- **B5 Zustand persist defaults to localStorage.** Artwork must go to IndexedDB (idb-keyval / a custom storage adapter). Settings can stay in localStorage.
- **B6 Zod schemas are Zod 3 syntax.** Target **Zod 4**: `z.literal(true, { error: '...' })` (not `errorMap`), `z.uuid()`, `z.iso.datetime()`. The hex regex `/^#[0-9A-FA-F]{6}$/` has a typo; it must be `/^#[0-9A-Fa-f]{6}$/`. `aiDisclosureBadge` must not come from the model: render it on the client.
- **B7 Derived state stored in schemas** (`totalCount`, `mode`, `rainProbabilityPercent`). Compute these with selectors. Specify edge cases: N=0 gives P=null and shows "—"; a mode tie gives "tie" (show all tied); regression with fewer than 2 points or zero x-variance shows no line. The prediction is clamped to ≥0.
- **B8 FR-204 is underspecified** ("whether the draw matched the prediction"). Spec: the child first picks a guess card, then the wheel draws from the empirical distribution, then the result is compared with the guess. Over 10 spins a tally shows the frequencies converging (law of large numbers, age 7–8 only).
- **B9 Tier 1 "Apple Foundation Models via WebKit native extensions" does not exist.** The Foundation Models framework is Swift-only (iOS/iPadOS 26+), needs Apple Intelligence hardware (A17 Pro/M1+), and cannot be reached from a PWA. Tier 1 is possible only in a native wrapper (WKWebView + Swift bridge, or Capacitor plugin). It belongs to the Phase-3 native app, not the PWA.
- **B10 Playwright viewport.** 1024×768 is an old iPad. The target A16 iPad (11th gen) is **1180×820** CSS px in landscape. Test both, plus 1366×1024, on the **WebKit** project.
- **B11 "<30ms flood fill on A16" cannot be verified in Vitest/Node.** Split it: a Node micro-benchmark budget (CI) plus an on-device WebKit performance trace (manual QA).
- **B12 Image-gen "Magic Fog" as a linear noise-opacity crossfade misrepresents diffusion.** Better approach: a **coarse-to-fine** reveal, where each step lowers noise *and* raises the detail level (blur radius shrinks, so big shapes appear before fine lines). That is closer to how diffusion behaves. Do not call it "latent" diffusion: it isn't, and the term means nothing to the age group (keep it parent-facing only).
- **B13 Snap & Lock.** Corner markers must be orientation-distinct (ArUco-style or 4 different robot-bolt glyphs). Spec a **homography/perspective warp** from the 4 detected corners, then white-balance against the paper margin, then per-region coverage (fraction of non-white pixels in each region mask), not "HSV buckets" alone. Crayon colours under home lighting are unreliable, so use coverage for progress and the warped photo itself as the robot's skin texture.
- **B14 Parental gate.** (a) Do **not** read the multiplication question aloud: audio helps the child bypass the gate, so audio may only say "Ask a grown-up". (b) 7–8-year-olds learn times tables (grade 2–3), so use two-digit × one-digit (e.g. 14 × 6) or "type the year shown in words". (c) Remove the Design doc's **long-press** alternative: children can do it trivially.
- **B15 Missing in SPEC:** i18n library and string catalogue; audio asset pipeline (pre-recorded audio for all child-facing strings, because iPad TTS voices for ZH/FR vary); CSP and security headers; rate limiting for the API route; deployment target; error/empty states; VoiceOver/a11y labels; `prefers-reduced-motion`; colour-blind-safe palettes; entitlements and paywall (the deck sells a $29.99/yr subscription, but the SPEC has no free/paid split).

### C. Safety / legal claims that are wrong or overstated
- **C1 A toggle behind a math gate is NOT COPPA "verifiable parental consent" (VPC).** And the server cannot verify a client-sent `coppaConsentGranted: true` (with no accounts, it can be spoofed trivially). **Better approach (recommended):** remove runtime cloud generation from v1. The prompt space is closed: 4×4×4×4 = **256 combos** × 3 bands = 768 English stories. **Pre-generate them at build time** with Claude Haiku 5.5 (cost: a few dollars), **have a human review every story**, translate with review, and ship them as static JSON. The result: 100% offline, deterministic, zero runtime child-data flow, no moderation pipeline at runtime, ~$0 marginal cost, and stronger copyright posture (human selection/arrangement). If cloud generation is kept later (Tier 3), design it to collect **no personal information** at all: a server proxy strips IPs, no logs, no persistent identifiers, so it fits COPPA's support-for-internal-operations reasoning. Call the parent toggle a *product setting*, not "COPPA consent". Flag it for counsel review.
- **C2 "EU KIDS Act" does not exist** as EU law. Replace it with the EU **Digital Services Act Art. 28** + the Commission's **2025 Guidelines on protection of minors**, and the UK **Age-Appropriate Design Code**. Mention that the proposed EU Digital Fairness Act (addictive design) is pending.
- **C3 FTC amended COPPA Rule:** published Apr 22 2025, effective Jun 23 2025, **compliance deadline Apr 22 2026**. The "$53,088 per violation" is the 2025 inflation-adjusted figure; mark it "as of 2025; adjusted annually".
- **C4 EU AI Act Art. 50** transparency obligations apply from **2 Aug 2026**. Keep the badge, and make the disclosure parent-facing too (a 3-year-old cannot read it). With pre-generated, human-reviewed stories, describe them as "AI-assisted, human-reviewed" in the parent info.
- **C5 Apple 3.1.1 (correct):** apps may not unlock content with QR codes, AR markers or physical items, so the free scanner is the right call. Kids Category = Guideline **1.3** (correct). **3.1.3(c)** = Enterprise Services (correct for B2B). Note: Kids Category also requires a parental gate before any external link or purchase, and **no third-party analytics**.
- **C6 KPIs conflict with "no analytics".** The deck's KPI "Book-to-App activation rate" and "free-to-paid conversion" need measurement. Specify **privacy-preserving first-party aggregate counters** (no identifiers, no device IDs, k-anonymous daily counts, e.g. a `scanner_success` count) plus App Store Connect metrics, which Apple provides in aggregate. Flag for counsel.
- **C7 "Over 90% of brain development occurs by age 5"** is a misquote. The defensible claim: "the brain reaches about 90% of adult size by age 5" / "~1M new neural connections per second in the early years" (Harvard Center on the Developing Child).
- **C8 KDP:** coloring-book interiors are fine in B&W. The deck's "KDP 2-title/week cap" is doubtful (KDP has published a limit on new titles *per day*, not per week); mark it **[VERIFY]**. Royalty: 60% of list minus print cost at a list price ≥ $9.99 (50% below that, since June 2025). Present $4.35–$4.95 as an estimate and show the formula. "88-page single-sided" means 44 artwork pages: say that explicitly.
- **C9 Market-size figures and competitor stats have no citations.** Each one needs a source footnote or a **[SOURCE NEEDED]** tag. Do not invent sources.

### D. Product / pedagogy improvements (recommended)
- D1 **Remove the "Activity/Backend Inspector"** from the child's top bar (raw JSON, model weights). Put it behind the parent gate as "How it works (for grown-ups)".
- D2 Design doc says "COPPA-compliant cloud storage controls" and "parental analytics", which contradict local-only storage and no analytics. Rename them to "Local data & backups" and "Progress (stored on this iPad only)".
- D3 **Mascot/IP:** the Design doc never defines Pip or Logic. Add a character sheet (Pip = robot, Logic = cat, Data Duck, Byte Bunny) and state that the master vector art is human-authored (the copyright posture the deck relies on).
- D4 The Design doc's age-band table is malformed (the last column is empty and its content sits in the wrong column). Rebuild it.
- D5 Session wind-down: the timer should be per-session with a calm 2-minute heads-up shown as a visual sand-timer icon (not a countdown number, since the design forbids countdown pressure). The FR-604 "Off" option and the schema's "UNLIMITED" must match: use `null`.
- D6 Stats lab: "daily" weather logging means a child needs weeks to get data. Add a **"Look out the window" quick mode** plus sample seasons, so one session produces a useful chart.
- D7 Translation example error: "Big Red Car" → "Coche Redondo Rojo" is **wrong** (*redondo* = round). Correct: **"el coche rojo grande"** (ES) / **"la grande voiture rouge"** (FR: *grande* comes before the noun, *rouge* after, which makes a great word-order lesson).
- D8 Accessibility: the red/green apple lab and the colour logic need non-colour cues (patterns, labels, glyphs) for colour-blind children.

## 4. Working conventions for agents
- Work only inside your own worktree, and commit on your branch with clear messages.
- Write `handoff/<your-id>-REPORT.md` when you finish: what you changed, what you deliberately did not change, and open questions. This is how the next agent picks up context.
- Mark anything you cannot verify as **[VERIFY]** or **[SOURCE NEEDED]**. Never invent citations, statistics, or prices.
- Do not include any AI model identifier in commit messages, apart from product-content references to the Claude Haiku 5.5 runtime model the spec itself names.
