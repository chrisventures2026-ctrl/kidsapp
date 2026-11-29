# proto — Report: executable reference engines

**Agent:** proto · **Date:** 2026-11-27 · **Location:** `prototype/` (standalone package)

## 1. What this proves
The corrected spec's deterministic engines can be built framework-free, typed under `strict` TypeScript,
and tested in Node. Every module is pure (no DOM, no timers). Randomness and time are injected, so every test
is deterministic.

Toolchain (what `npm i` installed on 2026-11-27): TypeScript 7.0.2, Vitest 5.1.2, Zod 4.6.7.
`tsconfig` uses `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes`.
Run: `cd prototype && npm i && npx vitest run && npx tsc --noEmit`.

## 2. What is implemented (`prototype/src/`)
| File | Spec refs | Contents |
|---|---|---|
| `schemas.ts` | §4, B6, B7, A1, A5–A9, C1, D5, B2 | All §4 schemas rewritten in Zod 4: `z.literal(true, { error })`, `z.uuid()`, `z.iso.datetime()`, a fixed hex regex `/^#[0-9A-Fa-f]{6}$/`, and `TRIES_AGAIN`. `aiDisclosureBadge` is removed from the response, and the client renders the `AI_DISCLOSURE_BADGE` constant. Derived fields are removed (`totalCount`, `mode`, `rainProbabilityPercent`, `confidenceScore`, `predictedLabel`). Absolute and relative block ids are both present. Classification items carry `color/isRound/isFruitLike/hasStem/isApple`. Regression x is 60–100 °F and cups are integers ≥ 0. `SamplingTemperatureSchema` is [0.1, 1.5]. `ParentSettings` contains `cloudStoriesEnabled` (a product setting, not "COPPA consent"), `sessionMinutes` (15/30/45/60, or `null` = Off), primary + second language (they must differ), °F/°C, and `US_LETTER`/`A4`. `PROMPT_COMBINATIONS` = 256. |
| `rng.ts` | — | Seedable mulberry32 `Rng`, `randInt`. |
| `stats.ts` | FR-201..205, B7, B8 | `weatherCounts`, `totalCount`, `mode` → `none / single / tie(values[])`, `probability` / `rainProbabilityPercent` (`null` when N=0), `weightedDraw(counts, rng)` (`null` when N=0, never draws an empty bucket), `spin(counts, guess, rng)` (guess first, then draw, then compare), and `spinTally` for the law-of-large-numbers view. |
| `regression.ts` | FR-306, A5, B7 | OLS `fitLine` (`null` if n<2 or zero x-variance; r² is `null` if y has zero variance), `predict` clamped to ≥0, `predictCups` (rounded), `fToC`/`cToF`/`displayTemperature`, and `DESIGN_LINE` (y = 2.4x − 135). |
| `temperature.ts` | FR-304, A6 | Stable `softmax(logits, τ)` with τ clamped to [0.1, 1.5] (NaN → 0.1), `SILLINESS_STOPS` [0.1, 0.4, 0.7, 1.0, 1.5], `entropyBits`, `sampleIndex`, `nextWordDistribution` (sorted bar data), and `requiredLogitGap` (a content-authoring helper, see §5). |
| `classifier.ts` | FR-305, A7 | Categorical naive Bayes (Laplace α=1, equal class priors) for "Is it an apple?". Test items are red apple, green apple, red ball, tomato, and penguin. Fixed negatives are banana, orange, lemon, leaf, frog, and soccer ball. Thresholds: ≥70 % "Apple", ≤30 % "Not Apple", otherwise "Uncertain". `classify(toggle, item)` is the selector. |
| `robotEngine.ts` | FR-104..106, A3, A8 | Grid interpreter. Ages 3–6 use `MOVE` arrows. Ages 7–8 use `STEP_FORWARD`, `TURN_LEFT/RIGHT`, `LOOP n` (1–10), `IF_OBSTACLE` / else, and `STOP`. `validateProgram` enforces the instruction set for each age band. `run()` returns a step `trace` (block path + state + sensed branch) and `failure { reason, path, index }`. The reasons are `HIT_WALL`, `OUT_OF_BOUNDS`, `MISSED_GOAL`, `STEP_LIMIT` (500), and `INVALID_BLOCK`. `path` is the nested block path and `index` is the top-level block to highlight. `toPseudocode(program, 'python' \| 'js')`. `codePreviewFor(age, …)` returns `null` below age 7. |
| `regionFill.ts` | FR-101/102, B1, B11 | `boundaryMaskFromRgba` (ink = alpha × darkness ≥ 25 %), separable square `dilate` (1px default), `buildLabelMap`: iterative scanline span-fill labelling (explicit growable `Int32Array` stack, 4-connectivity) into a `Uint16Array`, with per-region bbox + area. Labels are then grown back under the stroke pixels (8-neighbourhood, radius+1 passes) so fills tuck under the SVG lines with no white halo. Also `regionAt` (O(1) tap lookup), `fillRegion(map, uint32Pixels, id, color)` (bbox-bounded), `rgba32` (endianness-aware packing), and `FillHistory`: a command undo/redo of `{regionId, prevColor, nextColor}` with a depth limit and `snapshot()` (one colour per region, for IndexedDB). |
| `parentGate.ts` | FR-004/602, B14 | `generateProblem(rng)`: a ∈ 12..99 (multiples of 10 and 11 excluded as too easy) × b ∈ 3..9. `verifyAnswer` accepts digits only, with whitespace and full-width IME digits tolerated. `GATE_AUDIO_PROMPT` = "Ask a grown-up to help." (the question is never spoken). `ParentGate` swaps the problem after a wrong answer and locks out for 30 s after 3 failures. Time is injectable. |

## 3. Test results
```
 Test Files  8 passed (8)
      Tests  78 passed (78)
```
Per file: schemas 13, stats 10, regression 7, temperature 8, classifier 9, robotEngine 16, regionFill 10, parentGate 5.
`npx tsc --noEmit` exits 0 (tests are type-checked too).

These are the specific assertions the brief asked for:
- The regression recovers slope 2.4 and intercept −135 (to 1e-8) from points on the line. 88 °F → **76** cups (raw 76.2).
- Temperature: at τ=0.1 the top probability is >0.99 for logits [3, 2, 1.5, 0.5, 0.1]. At τ=1.0 the top is <0.7 and entropy is higher. τ=1.5 is flatter still. Entropy rises monotonically across the 5 stops. The probabilities sum to 1 at every stop.
- Bias: with green apples in training (9 red + 4 green), confidence that a green apple is an apple is **86.9 % → "Apple"**. With green apples excluded (9 red only) it is **61.2 % → "Uncertain"**. Red apples stay at about 97–98 % either way, and confidence rises monotonically with the number of green examples (0 → 1 → 2 → 4 → 8).
  Full table (confidence % = P(apple)):

  | training | red apple | green apple | red ball | tomato | penguin |
  |---|---|---|---|---|---|
  | 9 red, 0 green | 97.9 | 61.2 | 32.1 | 97.9 | 0.2 |
  | 9 red, 1 green (unplugged page) | 97.8 | 75.1 | 27.2 | 97.8 | 0.2 |
  | 9 red, 4 green | 97.5 | 86.9 | 16.9 | 97.5 | 0.1 |
- Region fill: a 1px anti-aliased line at x=100.3 (20 %/80 % coverage split) separates two regions, and filling the left region leaves every pixel at x ≥ 101 untouched. An AA circle gives 2 regions, and every pixel is assigned after the grow-back. A 1px gap in a line **leaks without dilation (1 region) and is sealed with 1px dilation (2 regions)**. Undo/redo restores pixels byte-for-byte.

## 4. Benchmark (Node 22, this container; Vitest, single run, 3 repeats shown)
A synthetic 2048×1536 page: an AA grid every 64 px plus 192 AA circles, giving **960 regions**.

| Run | RGBA→mask | dilate + label + grow | **total labelling** | fill one cell (2 927 px) median | blank page (1 region) label | **fill full-page region (3.1 Mpx) median** |
|---|---|---|---|---|---|---|
| 1 | 10.6 ms | 78.5 ms | **89.1 ms** | 0.007 ms | 57.9 ms | 9.07 ms |
| 2 | 12.1 ms | 76.0 ms | **88.1 ms** | 0.007 ms | 37.7 ms | 9.08 ms |
| 3 (full suite) | 12.9 ms | 129.0 ms | **141.9 ms** | 0.007 ms | 38.9 ms | 6.25 ms |

The assertions use generous budgets: labelling < 1500 ms, and fill < 30 ms median for both a cell and the full-page worst case.
Labelling happens once per page load, and a tap costs O(1) plus the region's bbox.
**These numbers do not cover** `putImageData`/compositing on the device. That is likely the real per-tap cost on iPad, so put only the region's bbox as a dirty rect. B11 still applies: the "<30 ms on A16" claim needs an on-device WebKit trace.

Memory at 2048×1536: label map 6.3 MB (Uint16) + fill buffer 12.6 MB (RGBA). An undo entry is about 3 numbers.
The original 10 × ImageData snapshots took about 126 MB.

## 5. Spec math and assumption problems found (beyond the handoff list, or confirmed by code)
1. **Zod 3 `errorMap` fails silently in Zod 4.** TypeScript rejects it, but if it is cast or written in plain JS, Zod 4 ignores the option at runtime and the custom message just disappears (a test proves this). The original hex regex `A-FA-F` rejects lowercase `#f59e0b` (test proves this). The original `aiDisclosureBadge: z.string().default(...)` would let a model-supplied string *override* the disclosure. Zod 4 also **strips** unknown keys by default, so the client must render the badge itself.
2. **FR-203 P(Rain) = Rainy Days / Total Days** divides by zero at N=0. It also counts *observations*, not days: once D6 "look out the window" mode exists, a day can have several observations. Rounding three categories to whole percentages can sum to 99 % (1/3 each → 33+33+33). The UI should either not show a total or should use largest-remainder rounding.
3. **The original `mode: WeatherObservation.nullable()` cannot represent a tie.** The selector returns `tie(values[])`.
4. **Regression.** The original `RegressionPoint` allowed 30–120 °F, which contradicts every slider range. `cupsSold` allowed fractions. y=2.4x−135 is negative below 56.25 °F, so the clamp matters only if the range ever drops below 60. Across 60–100 °F the design line predicts 9–105 cups. **°C display:** if ages 7–8 are shown the equation, the slope must be recomputed in display units (2.4 cups/°F = 4.32 cups/°C, and the intercept changes). Relabelling the axis is not enough. Keep storage and fitting in °F.
5. **Temperature claim "at 0.1 the top word approaches 99 %"** is only true when the authored logits have a big enough top-1 vs top-2 gap. With k candidates the gap must be ≥ τ·ln((k−1)·0.99/0.01), which is ≈ 0.60 for 5 words at τ=0.1. A gap of 0.2 gives only 88 % (tested). The content team needs this rule (`requiredLogitGap`). Also, **τ=1.0 is the model's unmodified distribution, not "silly"**. With the original 0.1–1.0 range the "Silly Pip" end would just be normal sampling, which is why A6's upper bound of 1.5 is needed.
6. **Classifier.** (a) The original features `isRed`/`isFruit` make a tomato *identical* to a red apple, and the A7 features (colour, round, fruit-like, stem) still do: **any** model returns exactly the same confidence for both (97.9 % vs 97.9 %). That works if the lesson is "the computer can't tell them apart from these clues". If the design wants the model to reject the tomato, add a distinguishing feature (e.g. leafy crown vs single stem, "grows on a tree"). (b) The size of the bias effect depends on the negatives. If the not-apple examples are not round, fruit-like or stemmed, shape features dominate and the green-apple drop becomes too small to see. The negatives have to be authored on purpose (here: banana, orange, lemon, leaf, frog, soccer ball). (c) The "Uncertain" band thresholds were unspecified; this implementation uses 70/30. (d) Class imbalance (9–13 apples vs 6 negatives) would shift confidence through the prior, so equal priors are used to keep the lesson about *content*, not counts.
7. **Robot engine.** The original `LogicSymbolId` had `LOGIC_THEN` (not an executable block) and `LOGIC_LOOP_3X` (fixed count). FR-106 "highlight the faulty block" is undefined when the program is just **too short** (no block failed). The engine returns `MISSED_GOAL` with `path: null`, and the UI should highlight the empty "next block" slot. With nesting, a flat index is not enough, so the engine returns both a nested `path` and the top-level `index`. Nested loops need a step cap (3 nested `LOOP 10`s = 1000 steps). The spec does not say whether reaching the goal mid-program ends the run. This implementation stops on reaching the goal. "Obstacle" for `IF` includes the grid edge.
8. **Region fill (B1).** (a) A real bug found while building: growing labels back under strokes with a 4-neighbourhood left unassigned pixels on diagonal and curved strokes, which would show as white specks under the line art. The fix uses the 8-neighbourhood to match the square dilation kernel. (b) 1px dilation seals gaps of ≤2 px. It also **swallows regions narrower than about 3–4 px** (they become unfillable boundary), so the art guide must keep enclosed areas at least ~6 px wide at raster resolution. (c) The ink threshold (25 %) is a tunable that the scanned/freehand path will need to calibrate.
9. **Parental gate.** "7 × 8" is a times-table fact the target 7–8-year-olds know (B14 confirmed). iPad IMEs can enter full-width digits, so normalise them. A lockout after 3 failures stops brute force, since the answer space is small.

## 6. Deliberately not done
- No UI, canvas, SVG rasterisation, or IndexedDB code: these are engines only. In the app, `rgba` comes from drawing the SVG to an `OffscreenCanvas` and calling `getImageData`.
- No "type the year in words" gate variant (B14b alternative). Its words would also need EN/ES/FR/ZH.
- No Snap & Lock homography (B13) or Magic Fog (B12): out of scope for this brief.

## 7. Open questions
- Should reaching the goal mid-program end the run (current behaviour), or should Pip finish the program and need to *end* on the goal?
- Classifier thresholds (70/30) and whether the tomato should be separable (needs a new feature).
- The minimum enclosed-region width for the art guide (proposed ≥ 6 px at 2048×1536).
