# design-REPORT: Design doc v2

**Agent:** design. **Output:** `docs/DESIGN.md` (replaces the original Design doc; the original is untouched in `docs/original/`).

## 1. Changelog keyed to hand-off IDs

| ID | Applied? | Where in DESIGN.md | What changed |
|---|---|---|---|
| A1 | Yes | 6.1, 7.8, 7.10, 2.2 | Primary UI language (EN/ES/FR/ZH) + optional second language; "Tri-Lingual" → "Multilingual"; Translation lab EN→ES/FR at launch, ZH later |
| A2 | Yes | 7.10 | 12-term dictionary with child definitions and lab links; per-band term split proposed (6/9/12) |
| A3 | Yes | 2.1, 4.5, 7.2 | Code preview 7–8 only, Python-style pseudocode default + JS tab |
| A4 | Yes | 4.3 | Design tokens are the logic mapping; glyphs ◆ IF, ▶ move, ↻ loop, ● start, ✕ bug on screen and in print keys |
| A5 | Yes | 7.5 | 60–100°F, y-axis to 120, clamp ≥ 0, °C option, worked example 88°F → 76 cups |
| A6 | Yes | 7.9 | τ ∈ [0.1, 1.5], softmax(logits/τ), 5-stop dial, no number under 7; table of probabilities per stop |
| A7 | Yes | 7.4 | Single "Is it an apple?" task; train red/green; test red apple, green apple, red ball, tomato, penguin; Fruit-vs-Toy dropped; 9 red + 1 green |
| A8 | Yes | 2.1, 2.2, 7.2 | Absolute arrows 3–6; relative turns + IF/ELSE + loops 7–8 |
| A9 | Yes | 7.6, 7.9, wireframes | All wireframes use enums; `FAILS_FORWARD` → `TRIES_AGAIN` |
| A10 | Yes | header, 9.2 | Vol 1 = 5–6, Vol 2 = 3–4, Vol 3 = 7–8 |
| A11 | N/A | n/a | No model names in the design doc (stories are pre-generated; no runtime model) |
| A12 | N/A | n/a | SPEC-only (milestone text) |
| A13 | Yes | 1.3, 5, 8 | Scanner is a bridge utility, off the labs list |
| B1 | Yes (UX part) | 9.1 | Tap-to-fill behaviour: whole-region instant fill via region map, SVG path fill for vector spreads, tap-on-line tolerance, command-based undo; scanline only for freehand/scanned art |
| B2 | Yes | 9.2 | Vector PDF Letter 612×792 pt + A4 595×842 pt; 300-DPI PNG fallback (2550×3300 / 2480×3508) |
| B4 | Yes (UX part) | 6.5 | Add-to-Home-Screen card, persistent storage request, export/import backup |
| B7 | Yes (UX part) | 7.3, 7.5, 10.2 | N=0 → "—", tie → "Tie!", <2 points / zero x-variance → no line, clamp |
| B8 | Yes | 7.3 | Guess card → spin → compare; 10-spin tally for 7–8 |
| B10 | Yes | 4.6 | 1180×820 primary; 1024×768 and 1366×1024 also checked |
| B12 | Yes | 7.6 | Coarse-to-fine 8-step reveal (noise and blur both drop); "latent diffusion" removed; parent-only explanation |
| B13 | Yes | 8 | Orientation-distinct corner bolts, perspective warp, white balance from paper margin, per-region coverage, photo as texture, calm fallbacks |
| B14 | Yes | 6.2 | Two-digit × one-digit or year-in-words; audio only says "Ask a grown-up"; long-press removed; gate before links/purchases |
| B15 | Partly | 4.5, 6.4, 10.3 | Pre-recorded audio for all child strings, VoiceOver labels, reduced motion, colour-blind patterns, empty states. Entitlements/paywall left to SPEC (open question) |
| B3, B5, B6, B9, B11 | N/A | n/a | Engineering-only; SPEC agent |
| C1 | Yes | 7.9, 11 | No runtime cloud generation in v1; 768 pre-generated human-reviewed stories; parent switch (if ever) = product setting; [COUNSEL] |
| C2 | Yes | 11 | DSA Art. 28 + 2025 Guidelines + UK AADC; DFA pending; "EU KIDS Act" removed |
| C3 | Yes | 11 | COPPA dates and "$53,088 as of 2025, adjusted annually" |
| C4 | Yes | 7.9, 11 | "AI-assisted, human-reviewed" child mark + parent-facing disclosure; Art. 50 from 2 Aug 2026 |
| C5 | Yes | 6.2, 8, 11 | Gate before external links/purchases; no third-party analytics; scanner free |
| C6 | Yes | 11 | Aggregate first-party counts only, if any; [COUNSEL] |
| C8 | Yes (print part) | 9.2 | B&W interior OK; 88 single-sided pages = 44 artwork pages; KDP trim/bleed [VERIFY] |
| C7, C9 | N/A | n/a | Deck claims; not in the design doc |
| D1 | Yes | 6.1 | Inspector removed from child bar → "How it works (for grown-ups)" |
| D2 | Yes | 5, 11 | "Local data & backups"; "Progress (stored on this iPad only)" |
| D3 | Yes | 3 | Character sheet (Pip, Logic, Data Duck, Byte Bunny) mapped to `WHO` enums; human-authored master art |
| D4 | Yes | 2.1 | Age-band table rebuilt (bands as columns, rows for focus, concepts, reading load, story length, palette, targets, interaction, blocks, code, numbers, strips) |
| D5 | Yes | 6.3 | Per-session timer; 2-min sand-timer icon, no number; Off = `null` |
| D6 | Yes | 7.3 | "Look out the window" quick mode + sample seasons |
| D7 | Yes | 7.8 | "el coche rojo grande" / "la grande voiture rouge" |
| D8 | Yes | 4.3, 7.4, 7.8, 10.3 | Glyphs, word labels, stripe/solid patterns, tile shapes, dashed trend line, Patterns setting |

Also new: per-lab × per-band difficulty matrix (2.2, from deck slide 5 with hand-off corrections), WCAG contrast table and text-safe tokens (4.4), calm feedback copy table (10.2).

**Deck slide 5 corrections implied by 2.2:** Simple Coding 7–8 "Block-to-real-code translator" → "code preview (Python-style pseudocode, optional JS)"; Image Gen 7–8 "Static-to-image denoising" → "coarse-to-fine Magic Fog reveal"; Classification 7–8 edge cases should add the red ball; LLMs 5–6 now include the 5-stop picture dial.

## 2. Contrast table (WCAG 2.x)

| Token | Hex | on #FCFBF7 | on #FFFFFF | Text (4.5) | Text-safe variant | variant on #FCFBF7 / #FFFFFF |
|---|---|---|---|---|---|---|
| ink | #18181B | 17.11 | 17.72 | Pass | n/a | |
| outline | #000000 | 20.28 | 21.00 | Pass | n/a | |
| crayon-green | #22C55E | 2.20 | 2.28 | Fail (also fails 3:1) | #15803D | 4.84 / 5.02 |
| crayon-blue | #2563EB | 4.99 | 5.17 | Pass | optional #1D4ED8 | 6.47 / 6.70 |
| crayon-purple | #9333EA | 5.20 | 5.38 | Pass | optional #7E22CE | 6.74 / 6.98 |
| crayon-amber | #F59E0B | 2.07 | 2.15 | Fail (also fails 3:1) | #B45309 | 4.85 / 5.02 |
| crayon-coral | #F43F5E | 3.55 | 3.67 | Fail (passes 3:1) | #BE123C | 6.07 / 6.29 |
| crayon-teal | #0D9488 | 3.62 | 3.74 | Fail (passes 3:1) | #0F766E | 5.29 / 5.47 |

Text on fills: ink on green 7.78, amber 8.25, coral 4.83, teal 4.73; white on blue 5.17, purple 5.38 (ink on blue 3.43 and ink on purple 3.29 fail). Variants are Tailwind 700-level shades.

Script used (Python, WCAG relative luminance):

```python
def lum(h):
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    c = [x/12.92 if x <= 0.04045 else ((x+0.055)/1.055)**2.4 for x in c]
    return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)
```

## 3. Deliberately not changed

- Hex values of all tokens (only new text-safe tokens added).
- Teaching frameworks (CAL, Qian, AI4K12), Warm Sketchbook direction, fonts, IA shape, lab list, unplugged activities.
- Story word counts per band (from the PRD), though 200–400 words for ages 3–4 is long; worth a content review.

## 4. Open questions (for SPEC agent / orchestrator)

1. Silliness dial stop values τ = 0.1 / 0.3 / 0.6 / 1.0 / 1.5 are my proposal; the SPEC should use the same, or tell me to change.
2. Session timer: "per session" = foreground time since launch/resume. The SPEC should define when a new session starts (e.g. after the rest screen is dismissed by a grown-up, or after N minutes away).
3. Classification confidence targets (7.4) need to match the SPEC engine.
4. Undo depth with command-based history: SPEC sets it (I removed the "10 snapshots" limit from the UX).
5. Age-band switching behind the gate or not.
6. Free vs paid split / subscription screen (B15).
7. Corner-bolt glyph set needs illustration + detection testing.
8. [VERIFY] items: Qian framework citation; CJK font licence; KDP trim/bleed; ES regional variant; localised character names; parental-gate item types vs Apple expectations; scanner auto-snap; tap-on-line tolerance.
9. Final SPEC file path for the cross-reference in the DESIGN.md header.
