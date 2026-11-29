# Pip & Logic Stakeholder Pitch Deck: Fact-Check & Corrections

**Scope:** `docs/original/Pip_and_Logic_Stakeholder_Pitch_Deck.pptx` (12 slides). The corrected deck is `docs/Pip_and_Logic_Stakeholder_Pitch_Deck_v2.pptx`.
**Checked:** 2026-11-27 against the orchestrator findings in `handoff/00-CONTEXT.md` (A10, A11, B9, C1–C9) and web searches.
**Network note:** WebSearch worked, but WebFetch was blocked for third-party hosts (e.g. `selfpublishingadvice.org`, `ebookpbook.com` did not resolve). As a result, some sources below were identified from search-result summaries and not read in full. Those are marked **(search)**. Treat them as leads to confirm before an investor meeting, not as audited citations. Prices and market-research figures change. Re-check them before presenting.

**Legend:** ✅ accurate / defensible · ⚠️ partly right, imprecise or unsourced · ❌ wrong. **[VERIFY]** = could not confirm. **[SOURCE NEEDED]** = no source found; remove the claim if none is provided.
"Applied in v2" says whether the slide text was changed. Uncertain figures were left on the slide and flagged in the speaker notes.

---

## Slide-by-slide table

| Slide | Original claim | Verdict | Corrected text | Source / status | Applied in v2 |
|---|---|---|---|---|---|
| 1 | "The **First** Hybrid Print-to-iPad AI Literacy, Coding & Statistics Playground" | ⚠️ | Keep, but be ready to defend it. QuiverVision already does print-to-iPad (AR), though without an AI/coding curriculum. Safer: "A hybrid print-to-iPad…" | Superlative: [VERIFY] | Notes only |
| 1 | "Interactive Prototype Live" | ⚠️ | Keep only if a shareable prototype URL exists. | [VERIFY] | Notes only |
| 2 | Title: "…With **Zero** Purpose-Built Tools" | ⚠️ | Absolute claim. Consider "Few Purpose-Built Tools". | [VERIFY] (competitor scan of early-years AI-literacy apps) | No |
| 2 | "Over 90% of brain development occurs by age 5" | ❌ | "The brain reaches ~90% of adult **size** by age 5" | Misquote (C7). The ~90%-size figure is widely attributed to Harvard Center on the Developing Child. A PMC review gives ~88% of adult weight by age 5 **(search)**. Cite the primary page: [VERIFY]. The "~1M neural connections per second" figure could not be confirmed (search found a "700 per second" variant): [VERIFY] before using it. | Yes |
| 2 | "Ages 4–8 are the **peak** window for pattern recognition and classification" | ⚠️ | "…a strong window…" | [SOURCE NEEDED] | Yes (softened) |
| 2 | "Early childhood AI frameworks (UNESCO, OECD, UNICEF) focus on ages 8+" | ⚠️ | Keep, pending check | [VERIFY] against UNESCO AI Competency Framework for Students (2024), OECD/EC AI Literacy Framework, UNICEF Policy Guidance on AI for Children | Notes only |
| 2 | "Kids already start robotics & coding classes by age 9" | ⚠️ | Keep | [SOURCE NEEDED] | Notes only |
| 2 | "Parents strongly reject open-ended AI chatbots for young children" | ⚠️ | Keep, cite a survey | [SOURCE NEEDED] | Notes only |
| 2 | "AAP/WHO guidelines advise <1 hr/day of high-quality shared screen time for ages 2–5" | ⚠️ | "AAP (ages 2–5) and WHO (ages 2–4) advise ≤1 hr/day of screen time, ideally high-quality and shared." | AAP: limit to 1 hr/day of high-quality programming for 2–5, co-viewed. WHO 2019 guidelines: ≤1 hr sedentary screen time for 2–4. The two age ranges differ. [VERIFY] exact wording | Yes |
| 2 | "Hardware kits (Osmo) carry $90–$120 upfront friction and start at age 5+" | ✅ | "Hardware kits (Osmo Coding)…" (Osmo's *Little Genius* line starts at 3, so name the coding kit specifically) | Osmo Coding Starter Kit $119.99 list / $90 sale, ages 5–10, playosmo.com **(search)** | Yes |
| 3 | "88-page Amazon KDP single-sided coloring books" | ⚠️ | "88-page KDP coloring books (44 single-sided artwork pages)…" | C8. KDP printing cost is based on all 88 pages | Yes |
| 3 | "Grounded in Marina Bers (CAL), Yufeng Qian (Early AI Literacy), and AI4K12 K–2 Big Ideas" | ⚠️ | Keep | Bers "Coding as Another Language" ✅. AI4K12 Five Big Ideas has K–2 progressions ✅. "Yufeng Qian" citation: [VERIFY] | Notes only |
| 3 | "100% free scanner (fully compliant with Apple App Store Guideline 3.1.1)" | ⚠️ | "…(designed for Apple App Store Guideline 3.1.1: no content unlocked by scanning)" | C5: 3.1.1 bars unlocking content via QR/AR markers/physical items, so a free scanner that unlocks nothing is the right design. "Fully compliant" is an App Review determination, not ours | Yes |
| 3 | "Zero open chat, zero child PII, offline-first" | ✅ (if spec fixed) | Keep | Depends on B3 (service worker) and C1 (no runtime cloud AI) being implemented | Notes |
| 4 | "Sort Fruit vs. Toy … fix the Red/Green Apple bias" | ❌ (pedagogy) | "'Is it an apple?'—inspect %, then fix the Red/Green Apple 'Unfair Pattern!' bias." | A7: a tomato *is* a fruit, so "Fruit vs Toy" confuses the lesson | Yes |
| 4 | "Magic Fog … AI sculpts noise instead of drawing" | ✅ | Keep. Implement as a coarse-to-fine reveal and never call it "latent" | B12 | Notes |
| 4 | "English, Spanish & French reorder grammar tiles" | ✅ | Keep. ZH comes later | A1 | Notes |
| 5 | 7–8: "Block-to-real-code translator" | ⚠️ | "Python-style code preview (JS tab) & Debug Mode" | A3 | Yes |
| 5 | 7–8: "edge cases (Tomato/Penguin)" | ⚠️ | "edge cases (Ball/Tomato/Penguin)" | A7 adds the red ball | Yes |
| 6 | Global EdTech "$213.2B (2026) → $437.5B by 2033" | ✅ | Keep, with footnote | Grand View Research, *Education Technology Market* ($187.0B 2025, $213.2B 2026, $437.54B 2033, 10.8% CAGR) **(search)** | Footnote added |
| 6 | Early Childhood EdTech "$13.4B (U.S. $5.0B) → $55.6B by 2034 (15.3%)" | ⚠️ | "$13.4B (2024; U.S. $5.0B)" | Market.us, *EdTech for Early Childhood Market*: $13.4B is the **2024** base, not current **(search)**. U.S. $5.0B: [VERIFY]. Other publishers estimate this segment much lower (e.g. early-childhood learning apps $6.2B→$23.8B, Market Intelo) | Yes (year) |
| 6 | "North America commands 46.7% global share" | ⚠️ | Keep, pending source | Probably Market.us, same report: [VERIFY] | Notes |
| 6 | Education Apps "$8.80B (2026) → $40.54B by 2034 (21.0%)" | ⚠️ | Keep, pending exact match | Closest match: Straits Research, $8.81B (2026) → $40.57B (2034), 21.04% CAGR **(search)**. [VERIFY] exact figure | Notes |
| 6 | Apps for Kids "$2.81B (2026) → $26.68B by 2035 (28.4%)" | ✅ | Keep | Business Research Insights, *Apps for Kids Market* **(search)** | Footnote |
| 6 | "65% of U.S. kids (3–10) use ed-apps weekly" | ⚠️ | Remove unless sourced | [SOURCE NEEDED] | Notes |
| 6 | "iOS = 41% of global downloads; >70% K–5 teacher usage" | ⚠️ | Remove unless sourced | [SOURCE NEEDED]. Global download share for iOS is usually far below 41%, so check whether this is revenue share or a kids-category figure | Notes |
| 6 | "Every school district and household added computer literacy between 2000 and 2015 … exact same urgency … massive, uncrowded beachhead" | ⚠️ | "Schools and households broadly adopted computer literacy in 2000–2015; parents and K–2 educators now face a similar urgency for AI literacy—an under-served beachhead in ages 3–8." | Overclaim ("every", "exact same", "massive"). Analogy kept | Yes |
| 6 | (whole slide) Four overlapping top-down TAMs | ⚠️ | Add a footnote that the segments overlap and are not additive. Add a bottom-up SAM/SOM | C9 | Footnote added |
| 7 | QuiverVision "$25/yr; $60–$349 schools; 26M+ downloads" | ⚠️ | Keep, pending check | Capterra lists "from $60" (education). $25/yr, $349 and 26M+: [VERIFY] | Notes |
| 7 | Crayola Create & Play "$7.99/mo or $40–$60/yr; 4.3★ (43K ratings)" | ⚠️ | Keep, re-check on the day | Launch price $5.99/mo or $39.99/yr. Current US App Store shows ~$7.99/mo and annual tiers ~$54.99–$59.99 **(search)**. Rating count: [VERIFY] | Notes |
| 7 | Osmo Coding "5–10; $90–$120 hardware kit" | ✅ | Keep | playosmo.com, Target ($119.99) **(search)** | — |
| 7 | codeSpark "$9.99/mo" | ⚠️ | Keep, pending check | Sources conflict: $9.99–$15/mo, $79.99–$116.99/yr. [VERIFY] | Notes |
| 7 | Kodable "$1.7k–$3.5k/sch" | ✅ | Keep | kodable.com/plans: $1,750 / $2,500 / $3,500 per school per year **(search)** | — |
| 7 | Hello Ruby "5+; retail print books" | ⚠️ | Keep | [VERIFY] | Notes |
| 8 | "**Negative-CAC** Print Acquisition Funnel" | ❌ | "Profitable Print Acquisition Funnel + High-Margin Software" | Royalties offset CAC only for organic sales. Paid Amazon ads create real CAC, and there is no data yet | Yes |
| 8 | "$11.99–$12.99 (above KDP's $9.99 royalty cliff)" | ✅ | Keep | KDP Help: from 10 Jun 2025, Amazon.com paperbacks earn 60% at list ≥ $9.99 and 50% at ≤ $9.98 **(search, kdp.amazon.com help G201834330)** | — |
| 8 | "earns $4.35–$4.95 net royalty/copy (36–38% net margin)" | ⚠️ | "est. $4.35–$4.95 royalty/copy = 60% × list − print cost (36–38% of list)" | Formula: 0.60 × list − printing cost. The deck's figures imply a printing cost of ~$2.84. KDP Help lists **$2.30** fixed for black-ink 24–110 pp on Amazon.com **(search)**, which gives ~$4.89 ($11.99) / ~$5.49 ($12.99). The deck is therefore **conservative**. [VERIFY] in the KDP calculator for the chosen trim/paper | Yes (formula shown); numbers kept |
| 8 | "on Amazon & Etsy" | ❌ | "…on Amazon." | KDP POD distributes via Amazon (+ Expanded Distribution). Etsy needs separate POD or inventory, which contradicts "zero inventory" | Yes |
| 8 | "100% Apple Guideline 3.1.1 compliant" | ⚠️ | "(designed for Apple Guideline 3.1.1)" | C5 | Yes |
| 8 | "undercutting Crayola's $40–$60/yr" | ⚠️ | "(below Crayola Create & Play's annual tiers)" | Crayola annual pricing varies by tier and region (see slide 7) | Yes |
| 8 | "Apple Small Business Program (15% fee) delivers 83.0% contribution margin" | ⚠️ | "…(15% fee) → est. 83% contribution margin." | 15% applies below $1M/yr proceeds ✅. 83% = (29.99 − 4.50 − 0.60)/29.99 and excludes hosting, support, refunds and audio/translation costs. A **PWA** subscription sold on the web goes through a payment processor, not Apple. [VERIFY] model assumptions | Yes ("est.") |
| 8 | "Guideline 3.1.3(c)" for B2B | ✅ | Keep | C5 (Enterprise Services) | — |
| 8 | "**Proven** school price tiers: $60/$99/$199" | ❌ | "Proposed school price tiers…" | No pilots or sales yet | Yes |
| 8 | "High annual renewal driven by … budgets" | ⚠️ | "Target: high annual renewal via…" | No renewal data | Yes |
| 9 | Title "83% Software Margins (<$0.05/Kid/Mo AI Cost)" | ⚠️ | "Profitable Print Royalties + ~83% Software Margin (~$0 v1 AI Cost)" | C1: v1 ships pre-generated stories, so runtime AI cost ≈ $0 | Yes |
| 9 | "On-Device (M1+/A17 Pro iPads): $0.00 API cost via Apple Foundation Models" | ❌ (for the PWA) | "Later, native app only: optional on-device Apple Foundation Models (M1+/A17 Pro iPads)." | B9: Foundation Models is Swift-only (iOS/iPadOS 26+) and not reachable from a PWA | Yes |
| 9 | "Claude Haiku 5.5 / GPT-6 Luna at $0.10/$0.50 per 1M tokens" | ⚠️ | Claude Haiku 5.5 only, used at **build time** | A11: Haiku 5.5 $0.10/$0.50 per 1M tokens verified by the orchestrator. "GPT-6 Luna" is unverifiable and was removed | Yes |
| 9 | "= $0.042–$0.0465 / active child / month" | ⚠️ | Removed (no runtime AI in v1) | Assumptions undocumented: [VERIFY] if cloud generation returns | Yes |
| 9 | Chart: "KDP 88pp Print Royalty" bars $1.16–$4.95 | ⚠️ | Image kept | Internally consistent with a ~$2.84 print cost, which is conservative vs KDP's listed $2.30 [VERIFY]. Regenerate the chart once the print cost is confirmed | Notes |
| 9 | Chart: "Budget AI allowance $0.60/yr" | ⚠️ | Image kept | Now a conservative buffer (v1 runtime AI ≈ $0) | Notes |
| 10 | "FTC Amended COPPA Rule (**April 22, 2026**)" | ⚠️ | "FTC Amended COPPA Rule (Comply by Apr 22, 2026)" | C3: published 22 Apr 2025 (90 FR 16918), effective 23 Jun 2025, compliance deadline 22 Apr 2026 **(search: govinfo.gov FR-2025-04-22)** | Yes |
| 10 | "Penalties reach $53,088 per violation" | ⚠️ | "Penalties up to $53,088 per violation (2025 figure, adjusted yearly)" | FTC 2025 inflation adjustment, 16 CFR 1.98, FR 17 Jan 2025 **(search)**. 2026 adjustment: [VERIFY] | Yes |
| 10 | "covers voiceprints, biometrics & AI training" | ⚠️ | "rule adds biometric identifiers & separate consent for third-party disclosure" | The amended rule adds biometric identifiers (incl. voiceprints) to "personal information" and requires separate VPC for third-party disclosure. The FTC's commentary mentions AI training as one example of third-party disclosure, not a standalone rule | Yes |
| 10 | "separate blocking parental consent eliminates retention liability from Day 1" | ❌ | "Zero-PII, local-first design: no child data leaves the iPad in v1. Parent toggles are product settings, not COPPA consent (counsel review)." | C1: a math-gate toggle is not verifiable parental consent, and a client-sent flag can be spoofed | Yes |
| 10 | "Age-band system prompts + independent Pass-2 moderation + calm silent regeneration + EU AI Act Art. 50 badges" | ⚠️ | "Build-time generation + human review of every story + parent-facing EU AI Act Art. 50 disclosure (applies from 2 Aug 2026)." | C1, C4. Art. 50 obligations apply from 2 Aug 2026 **(search: Cooley, Morgan Lewis)**. Ask counsel whether the human-review/editorial-responsibility exception for AI text applies | Yes |
| 10 | "voiceover-assisted math Parental Gate" | ❌ | "math Parental Gate (2-digit × 1-digit; audio says only 'Ask a grown-up')" | B14: reading the question aloud helps the child bypass the gate | Yes |
| 10 | "$449 base A16 iPads (lacking Apple Intelligence)" | ❌ | "$349 base A16 iPads (no Apple Intelligence)" | iPad (A16, 11th gen) launched Mar 2025 at $349, no Apple Intelligence (MacRumors, Apple compare page) **(search)**. Re-check if a successor has shipped | Yes |
| 10 | "Pure prompt-generated books cannot be copyrighted (2025 USCO Report)" | ✅ | "Prompts alone don't make AI output copyrightable (USCO, 2025)…" | USCO *Copyright and AI, Part 2: Copyrightability* (Jan 2025) | Yes (wording) |
| 10 | "Clears Amazon KDP's manual quality inspections" | ❌ | "Follows KDP's AI-content disclosure policy and builds durable, human-authored character IP." | Passing review cannot be promised. KDP requires disclosure of AI-generated content | Yes |
| 10 | (not in deck) "EU KIDS Act" | n/a | If added: use EU DSA Art. 28 + 2025 Commission Guidelines on protection of minors, UK Age-Appropriate Design Code. The Digital Fairness Act is pending | C2. The deck itself does not cite it, but the PRD does | — |
| 11 | "Publish Volume 1 KDP book (**Ages 4–6**…)" | ❌ | "(Ages 5–6, 88pp, $11.99)" | A10 | Yes |
| 11 | "Activate 3-tier AI router (Apple Foundation Models + Claude Haiku 5.5 fallback)" | ❌ | "v1 ships pre-generated, human-reviewed stories (no runtime cloud AI); on-device AI evaluated for native app." | C1, B9 | Yes |
| 11 | "within KDP's **2-title/week** cap" | ⚠️ | "within KDP's title-submission limits" | C8 flagged this as doubtful: KDP's 2023 limit was per **day**. Search (Nov 2026) surfaced reports of a newer **weekly** limit of 2 new titles per format, but no official KDP page was reachable. [VERIFY] on KDP Help before quoting a number | Yes (neutral wording) |
| 11 | "COMPLETED: … clickable 6-Lab Prototype" | ⚠️ | Keep | [VERIFY] | Notes |
| 12 | "45% … two-pass moderation backend" | ⚠️ | "…story generation + human-review pipeline & QA" | C1 | Yes |
| 12 | KPI 1 "Book-to-App Snap & Lock activation rate (%)" | ⚠️ | "…(%), via anonymous aggregate counts." | C6: Kids Category bans third-party analytics. Use first-party k-anonymous counters + App Store Connect | Yes |
| 12 | KPI 2 "Free-to-Paid … conversion" | ⚠️ | Keep | Needs an entitlement/paywall design (B15). Measured via App Store Connect | Notes |
| 12 | KPI 3 "sustained >80% app margin" | ⚠️ | Keep | Consistent with the est. 83%. See slide 8 caveats | Notes |

---

## Narrative gaps investors will ask about

1. **No traction data.** There are no pilot families, waitlist size, pre-orders, KDP sales, prototype usage or test feedback. Even "10 families tested, X% scanned a page, Y% returned on day 7" would help.
2. **No team slide.** Who builds it, who illustrates (the human-authored IP claim depends on this), who owns curriculum and early-childhood expertise, and who are the advisors (child-privacy counsel, educators).
3. **No ask.** Slide 12 has "Pre-Seed Allocation" and percentages but no amount, runway math, monthly burn or valuation/instrument.
4. **CAC assumptions are unstated.** The funnel claims "low-CAC" but there is no book-to-app attach rate, no Amazon ads budget, no creator-seeding cost and no organic-discovery evidence for KDP colouring books (a very crowded category).
5. **How KPIs are measured with no analytics.** The Kids Category forbids third-party analytics, and the product promises "no analytics". Specify privacy-preserving first-party aggregate counters (no identifiers, k-anonymous daily counts) plus App Store Connect aggregates, and get counsel sign-off.
6. **Subscription in a no-account PWA.** How is a $29.99/yr web subscription sold, restored on a second iPad, or shared with a co-parent without accounts or PII? Web payments (Stripe) vs Apple IAP in the native app have different fees and different rules (3.1.1 / 3.1.3). The SPEC has no free/paid split.
7. **PWA vs native story.** The deck moves from "PWA" (Phase 1) to a "native iPadOS Kids Category companion" (Phase 2). Investors will ask why both are needed, the cost of maintaining two, and which one carries the subscription.
8. **Retention / LTV.** There is no churn assumption, LTV, payback period or LTV:CAC. With 768 pre-generated stories and 6 labs, how much content justifies a renewal in year 2?
9. **Market sizing is top-down only.** Four overlapping third-party TAMs, two with forecasts that vary 2–4× between publishers. Add a bottom-up SAM/SOM (e.g. US/EU iPad households with 3–8-year-olds × reachable via Amazon colouring-book buyers × attach rate).
10. **Competitive response.** What stops Crayola, Osmo or Khan Academy Kids (free, not on slide 7) from adding an "AI literacy" module? Khan Academy Kids and PBS Kids are free substitutes that investors will name.
11. **Evidence of learning outcomes.** "Teaching how AI actually works" to 3-year-olds needs a measurement plan (pre/post tasks, an educator pilot) to back school sales.
12. **Regulatory cost and timeline.** A COPPA audit and counsel review are budgeted (10%), but the v1 privacy model (no child data leaving the device) should be the headline. Explain the safe-harbor or legal-review plan and the EU/UK (AADC, DSA Art. 28) launch scope.
13. **Content scale and quality.** Human review of 768 English stories plus ES/FR (and later ZH) translations: who reviews them, at what cost and how fast?
14. **Seasonality and channel risk.** Dependence on Amazon (KDP policy changes such as the 2025 royalty cut and title limits) and on Apple review.

## Recommended new slides
- **Traction & Validation** (family tests, prototype metrics, waitlist).
- **Team & Advisors.**
- **The Ask** (amount, instrument, runway, milestones unlocked).
- **Unit economics v2**: bottom-up funnel (book buyer → scan → trial → paid), with CAC/LTV ranges, and the KDP chart regenerated after the print cost is verified.
- **Privacy architecture in one picture**: on-device only, pre-generated content, no identifiers, aggregate counters.
