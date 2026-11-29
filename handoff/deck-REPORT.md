# deck — REPORT

**Agent:** deck · **Date:** 2026-11-27
**Outputs:**
- `docs/DECK-CORRECTIONS.md`: a slide-by-slide fact-check table (~65 claims), "Narrative gaps investors will ask about" (14 items) and recommended new slides.
- `docs/Pip_and_Logic_Stakeholder_Pitch_Deck_v2.pptx`: the corrected deck. It is a copy of the original with runs replaced in place (formatting preserved), and every slide has speaker notes listing its sources and caveats.

## What changed in the v2 deck
- **S2:** the brain stat is now "~90% of adult size by 5" (it was misquoted as "90% of development"). "Peak window" is softened. Screen-time guidance is split into AAP (2–5) and WHO (2–4). Osmo is named as Osmo Coding.
- **S3:** "88-page (44 single-sided artwork pages)". The scanner is "designed for Guideline 3.1.1", not "fully compliant".
- **S4/S5:** classification is now "Is it an apple?" (Fruit-vs-Toy dropped), edge cases include the red ball, and 7–8 gets the Python-style code preview.
- **S6:** the $13.4B is labelled as a 2024 figure, the "Why Now" overclaims are toned down, and a small source footnote was added (overlapping segments, unsourced strategic-signal stats).
- **S8:** "Negative-CAC" became "Profitable Print Acquisition Funnel". The royalty formula is shown. Etsy was removed (it contradicts zero-inventory KDP POD). "Proven" tiers became "Proposed". Renewal is now a "Target". The 83% margin is marked "est.".
- **S9:** the title is now "~$0 v1 AI Cost", and the AI routing box was rewritten: pre-generated, human-reviewed stories (Claude Haiku 5.5 at build time). Apple Foundation Models are native-app only. GPT-6 Luna and the per-child cloud cost were removed.
- **S10:** the COPPA heading now says "Comply by Apr 22, 2026". The penalty is "up to $53,088 (2025 figure, adjusted yearly)". The "parental consent" claim is replaced with "no child data leaves the iPad; toggles are product settings, not COPPA consent". The moderation pipeline became build-time generation + human review + Art. 50 disclosure (from 2 Aug 2026). The voiceover-assisted gate became a 2-digit × 1-digit gate where audio says only "Ask a grown-up". The A16 iPad is now $349 (not $449). The "clears KDP inspections" claim was removed.
- **S11:** Vol 1 = Ages 5–6. The 3-tier router became "v1 ships pre-generated, human-reviewed stories (no runtime cloud AI)". The KDP cap now reads "title-submission limits".
- **S12:** "two-pass moderation backend" became "story generation + human-review pipeline". KPI 1 is measured "via anonymous aggregate counts".
- Rendered with LibreOffice and checked at 50 dpi: no text overflow on any slide (renders kept in the scratch dir, outside the repo).

## Deliberately not changed
- **The chart images on slide 9.** They are bitmaps. The KDP chart implies a ~$2.84 print cost, which is conservative compared with KDP's listed $2.30 fixed cost, so the numbers were left as they are and flagged in the notes.
- Market-size and competitor numbers that could not be confirmed exactly stay on the slides. Each one is flagged in the notes and in DECK-CORRECTIONS.md.
- Slide 2 title "Zero Purpose-Built Tools" and slide 1 "First": flagged only.

## Still unverified ([VERIFY] / [SOURCE NEEDED])
- KDP current US print cost for an 88-page black-ink book ($2.30 vs. the deck's implied $2.84), and the exact current title limit (search reports a 2-per-week-per-format limit from autumn 2026, but no official page was reachable).
- A 2026 FTC civil-penalty inflation adjustment (the eCFR reportedly still shows $53,088).
- Market figures: U.S. $5.0B, NA 46.7%, Education Apps $40.54B (closest found is Straits $40.57B), "65% of U.S. kids", "iOS 41%", ">70% K–5 teachers".
- Competitors: QuiverVision $25/yr, $349 tier and 26M downloads; Crayola 4.3★/43K; codeSpark price; Hello Ruby ages.
- "Yufeng Qian" citation. UNESCO/OECD/UNICEF "8+" claim. "Peak window 4–8". Parent attitudes to chatbots. Prototype "live/completed" status. Primary Harvard page wording.
- **Network:** WebSearch worked, but WebFetch to third-party hosts was blocked, so the sources were identified from search summaries, not read in full.

## Recommended new slides
Traction & Validation · Team & Advisors · The Ask (amount, runway, milestones) · Bottom-up unit economics (book → scan → trial → paid; CAC/LTV) · Privacy architecture diagram.

## Open questions for the orchestrator / owner
- Should the KDP chart be regenerated with the $2.30 print cost once it is confirmed? That would raise the royalty to ~$4.89–$5.49.
- Is the web PWA subscription sold through Stripe or only through the native app's IAP? This changes the 83% margin and the 3.1.1 framing.
- Should Khan Academy Kids / PBS Kids (free substitutes) be added to the competitor table?
