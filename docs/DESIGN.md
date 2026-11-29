# Pip & Logic: Design Document v2

**UX architecture, visual design system, wireframes and teaching plan (ages 3–8; v2.1 adds the 3–15 learning path)**

| | |
|---|---|
| Status | v2.1, 2026-11-29: learning path in three divisions (§2.0, §5.1, §6.6, §10); `docs/CURRICULUM.md` is the source of truth for the path. v2 draft, 2026-11-27. Replaces `docs/original/Pip__Logic___Updated_Design_Document_AI_Age_Curriculum.md` |
| Scope | iPad-first PWA + KDP colouring books (Vol 1 Ages 5–6, Vol 2 Ages 3–4, Vol 3 Ages 7–8) |
| Agrees with | The v2 SPEC (rewritten in parallel from the same hand-off resolutions in `handoff/00-CONTEXT.md`) [VERIFY final file path and cross-check once both are merged] |
| Conventions | **[VERIFY]** means a claim or number that still needs checking. **[SOURCE NEEDED]** means a claim that needs a citation. Hand-off IDs (A1, B12, D5 …) appear in brackets where a v1 decision changed. |

> **How to read this doc.** Wireframes use the **enum vocabulary** from the SPEC (e.g. `LOGIC_CAT`, `SPACE_STATION`). In the real UI each enum shows as a localised label, an icon and a voiced name (e.g. 🐱 "Logic the Cat"). The ASCII shows the enum so design, content and engineering use the same IDs [A9].

---

## Contents

1. Design vision and teaching approach
2. Age bands and difficulty matrix (2.0 Divisions, v2.1)
3. Characters (character sheet)
4. Visual design system ("Warm Sketchbook & Tactile Crayon")
5. Information architecture and screen flow (5.1 Path map, v2.1)
6. Global UX patterns (top bar, parental gate, session wind-down, language, audio; 6.6 path, collections and streak, v2.1)
7. Lab blueprints and wireframes
8. Snap & Lock scanner (bridge utility)
9. Colouring, print and canvas rules
10. Calm feedback, microcopy and accessibility
11. Privacy, AI disclosure and compliance constraints on the design
12. Open questions

---

# 1. Design vision and teaching approach

## 1.1 Purpose

Pip & Logic gets children aged 3–15 ready for the AI age, on one path in three divisions: **Pip Sprouts** (3–6), **Pip Builders** (6–10) and **Pip Labs** (11–15) (v2.1). This document details the labs for ages 3–8 (Sprouts and the start of Builders). Originally: Pip & Logic gets children aged 3–8 ready for the AI age. Between 2000 and 2015 schools taught basic computer literacy, keyboarding and media navigation. In the same way, Pip & Logic explains today's ideas (coding, statistics, probability, machine learning and generative AI) with tactile colouring spreads, clear physical logic and **non-magical mental models**, before children turn 9.

## 1.2 Teaching frameworks (kept from v1)

- **Marina Bers's Coding as Another Language (CAL) and Coding Playgrounds.** Computational thinking is treated as a symbolic medium for self-expression, storytelling and structured play, not as technical drills. Children build literacy through open-ended exploration more than rigid puzzles.
- **Yufeng Qian's early-childhood AI literacy framework.** Three technical dimensions:
  - *Patterns*: spotting distributions and repeating structures.
  - *Decision-making*: rule-based choices vs data-driven choices.
  - *Feedback*: adjusting and correcting in loops.
  - Plus the core computational practices: *decomposing*, *abstracting*, *sequencing* and *debugging*.
  - [VERIFY] the exact citation for the Qian framework (paper title and year) before it appears in parent or marketing copy.
- **AI4K12 Five Big Ideas (K–2 band alignment):**
  1. *Perception.* Computers sense the world through sensors (cameras, microphones, whiskers).
  2. *Representation & Reasoning.* Agents build internal models of the world to solve problems.
  3. *Learning.* Computers learn from patterns in data rather than only from fixed rules.
  4. *Natural Interaction.* AI systems interact with people through language, images and visual cues.
  5. *Societal Impact.* AI shapes daily life and needs human oversight, fairness checks and ethical awareness.

## 1.3 The unplugged-to-screen bridge

Every module starts on a **paper colouring spread**. Physical work grounds abstract ideas in fine-motor activity. Children colour the sheet with crayons or markers. The free **Snap & Lock scanner** (Section 8) then takes one photo, straightens it and brings the child's own artwork into the matching digital activity. The scanner is a **bridge utility, not a lab** [A13], and it never locks or unlocks content (Apple Guideline 3.1.1, see Section 11).

---

# 2. Age bands and difficulty matrix

## 2.0 Divisions and the weekly path (v2.1)

| | **Pip Sprouts** | **Pip Builders** | **Pip Labs** |
|---|---|---|---|
| Ages | 3–6 | 6–10 | 11–15 |
| Sections | S1 Little (3–4) · S2 Big (5–6) | B1 Starter (6–7) · B2 Maker (7–9) · B3 Senior (9–10) | L1 Starter (11–12) · L2 Maker (12–14) · L3 Pro (13–15) |
| Weeks | 24 | 36 | 36 |
| Band in §2.1 | Ages 3–4 = S1 · Ages 5–6 = S2 | Ages 7–8 ≈ B1–B2 (B3 = former Pip Labs 9–10) | Pip Labs design doc |
| Lesson length | 3–5 min | 5–8 min | 10–15 min |
| Collection | Pip's Garden | Pip's Workshop | Lab Log + weekly streak |
| Look | Warm Sketchbook, "poppier" | Warm Sketchbook + workshop | Maker lab (light/dark) |

Every week has the same six lessons: **Word of the week → Watch Pip → Try it → Fix it → Mini project → Unplugged + talk card**. Four strands repeat in each division at more depth: Code, Data & learning, AI language, AI & me. The labs in §7 appear as weeks on the path (CURRICULUM §10.4); the bands in §2.1–2.2 now describe the **difficulty level** each week uses, not a choice the child makes.

## 2.1 Age bands (rebuilt table) [D4]

The v1 table was malformed: the last column ("Interface & Pedagogical Ergonomics") was empty, and its content sat under "Technical Concepts". The table below separates the concepts from the interface ergonomics.

| | **Ages 3–4: Emergent Explorers** | **Ages 5–6: Pattern Builders** | **Ages 7–8: Junior Architects** |
|---|---|---|---|
| **Primary focus** | Hands-on interaction, sensory mapping, simple sequences | Loops, simple conditionals, data and fairness (bias) | Symbols and code, edge cases, predictive models |
| **Key concepts** | Sensors vs human senses; counting; first/next/last; sort by one feature | Repeat loops; bar charts and the mode; training data and bias; meaning bridges between languages; 4-card prompt recipes | Python-style code preview; probability %; confidence %; noisy data and edge cases; trend lines; Silliness (temperature) dial; multi-step debugging |
| **Reading load** | Pre-literate. Every string is voiced. Icons first, at most 3 words per label | Emerging reader. Short labels (≤ 5 words) with icon. All strings voiced | Reader. Sentences allowed. Voice-over available, not automatic |
| **Story length** (Prompt Studio) | 200–400 words | 300–450 words | 400–600 words |
| **Crayon palette** | 4 colours | 8 colours | 16 colours |
| **Touch targets** | 64×64 pt minimum, ≥ 16 pt spacing | 56×56 pt minimum (64 preferred) | 56×56 pt minimum |
| **Interaction model** | Single tap only. No drag-and-drop. One action per screen | Tap and simple drag (with tap-to-place alternative) | Tap, drag, sliders, multi-step build-then-run |
| **Coding blocks** [A8] | Absolute arrows ↑ → ↓ ← (max 3-step strips) | Absolute arrows ↑ → ↓ ← + `Repeat ×2/×3` | Relative turns (`TURN_LEFT` / `TURN_RIGHT`), `IF / ELSE`, loops |
| **Text code** [A3] | Never | Never | Code preview: Python-style pseudocode by default, optional JS tab |
| **Numbers shown** | Counts up to 10, as pictures | Counts, "most / fewest", 3-level meters | Percentages, axis values, τ value on the dial |
| **Instruction strips** | 3-step picture strip | 4–5-step picture + word strip | Written steps + "show me" replay |

## 2.2 Per-lab × per-band difficulty matrix

Based on deck slide 5 ("Developmental Progression"), corrected by the hand-off. Corrections to the slide are marked in brackets. The deck should be updated to match this table.

| Lab / pillar | Ages 3–4 (Explorers) | Ages 5–6 (Pattern Builders) | Ages 7–8 (Junior Architects) |
|---|---|---|---|
| **Simple coding** | 3-step First/Next/Last strips with absolute arrows | Color-by-Code + `Repeat ×2/×3` loops, absolute arrows [A8] | Relative turns + `IF/ELSE` + loops; block-to-code preview (Python-style pseudocode, optional JS tab) and Debug Mode [A3, A8] |
| **Statistics & probability** | Counting and more/less sorting with weather picture cards | Live weather bar chart and the mode ("most common"); "Look out the window" quick mode and sample seasons [D6] | Probability %; guess-then-spin prediction wheel; 10-spin tally showing frequencies settle (law of large numbers) [B8] |
| **ML classification** "Is it an apple?" [A7] | Sort by one feature (colour **or** shape) into two baskets | Red/green apple bias lab: train with red apples only, see green apples rejected, add green apples, retrain | Confidence % meter and edge cases: red ball (shares the colour), tomato (red and round), penguin (clear no) |
| **ML regression** | Bigger/smaller picture patterns | Predict the next sunflower bar height | Lemonade Stand scatter plot and trend line, 60–100°F (°C option) [A5] |
| **Image generation** "Magic Fog" | Reveal a hidden shape (tap the fog away, big shapes first) | 3-card scene (`WHO + ACTION + PLACE`) + coarse-to-fine fog reveal | Step-by-step coarse-to-fine reveal with a step counter and "add fog back" [B12; replaces "static-to-image denoising"] |
| **Robot AI** "Sense → Think → Act" | Match Pip's sensors to human senses | One sensor + one `IF/THEN` rule | Multiple sensors, several rules, obstacle course and debugging |
| **Language translation** "Meaning Bridge" [A1] | Two-language picture words (primary + second language) | Meaning Bridge: same picture, two languages, tiles stay together | Word-Order Flip: watch adjectives move (EN → ES/FR) [D7] |
| **LLMs & Prompt Studio** | Pick cards, hear a 200–400-word story (pre-written, human-reviewed) [C1] | 4-card prompt recipe; 300–450-word stories; 5-stop Silliness dial with pictures, no numbers [A6] | 400–600-word stories; Silliness dial with τ value and next-word probability bars [A6] |
| **Dictionary** (Multilingual) [A1, A2] | 6 picture-first terms (Robot, Sensor, Pattern, Loop, Data, Prompt) | 9 terms (+ Algorithm, Training, Bias) | All 12 terms (+ Model, Prediction, Probability) |

The split of dictionary terms by band is a design proposal; all 12 terms ship in all languages.

---

# 3. Characters (character sheet) [D3]

v1 used Pip and Logic throughout but never defined them. The four characters below match the `WHO` prompt enum, so every story, lab host and colouring page uses the same cast.

**IP and copyright posture.** All **master character art (vectors, turnarounds, expressions) is drawn by human artists.** Generative tools are not used to create master character art or the line art of book pages. This supports the human-authorship position the deck relies on. [VERIFY with counsel: wording of the artist work-for-hire / assignment agreements and the disclosure for AI-assisted story text, Section 11.]

| Enum | Name (EN) | What they are | Personality | Teaching role / lab host | Shape language and print rules |
|---|---|---|---|---|---|
| `PIP_ROBOT` | **Pip** | Small friendly robot | Curious, a bit clumsy, makes mistakes and **tries again** | Main guide. Hosts Coding, Robot AI, Debug Mode. Shows that mistakes are part of learning | Rounded rectangle body, round head, one antenna, big circle eyes (camera), wheel feet, bump whiskers. Sensors drawn as clear separate parts so "Match Pip's Sensors" works |
| `LOGIC_CAT` | **Logic** | Cat | Calm, careful, likes rules and patterns | Explains IF/THEN, sorting rules and classification. Hosts the ML Classification lab | Simple triangle ears, long whiskers (link to Pip's bump whiskers = sensors), curled tail that forms a ↻ loop shape |
| `DATA_DUCK` | **Data Duck** | Duck | Counts everything, keeps tidy tallies, loves charts | Hosts Statistics and the Lemonade Stand (Regression). Carries a clipboard / tally sheet | Round body, flat bill, clipboard prop. Tally marks are drawn, not coloured, so they print in B&W |
| `BYTE_BUNNY` | **Byte Bunny** | Rabbit | Imaginative, playful, likes silly ideas | Hosts Image Generation (Magic Fog), Prompt Studio, the Silliness dial and Translation | Long ears that can show "silly" vs "sensible" poses (ears up / ears floppy) for the dial stops |

**Rules for all characters**

- Characters are **not presented as AI** and never claim to think or feel the way the computer does. Pip is a robot *character* that the child programs. Copy says "the computer found a pattern", not "Pip magically knows" (Section 10).
- Every character must work as **closed-path #000000 line art** (colourable, B&W printable) and as a coloured digital version.
- Expressions sheet per character: happy, curious, thinking, oops (mild, never distressed), calm/sleepy (used for wind-down).
- No character is gendered in copy by default; names are used instead of pronouns. [VERIFY with content team: localised copy in ES/FR needs grammatical gender for nouns such as *el robot* / *le robot*; agree a style rule.]
- Names in other languages: keep "Pip", "Logic", "Byte"; localise "Duck"/"Bunny" if the content team prefers (e.g. ES "Pata Datos" [VERIFY with a native reviewer]).

---

# 4. Visual design system ("Warm Sketchbook & Tactile Crayon")

## 4.1 Aesthetic direction

No neon arcade clutter, no game-style stress mechanics, no addictive dark patterns. The interface uses a calm, tactile "Warm Sketchbook" look: paper-like surfaces, crisp outlines and deliberate colour coding for key computing ideas.

## 4.2 Colour tokens (hex values unchanged from v1)

| Token | Hex | Visual metaphor | Meaning |
|---|---|---|---|
| `paper` | `#FCFBF7` | Warm off-white sketchbook paper | App background, viewport canvas |
| `sheet` | `#FFFFFF` | Crisp white sheet | Cards, drawing areas, interactive surfaces |
| `ink` | `#18181B` | Deep charcoal ink | Text, borders, control icons |
| `outline` | `#000000` | Pure black vector | Colouring boundaries, line art |
| `crayon-green` | `#22C55E` | Emerald crayon | **Start** signals, run, success states, fair patterns |
| `crayon-blue` | `#2563EB` | Cobalt crayon | **Movement** commands, sequence steps, raw data points |
| `crayon-purple` | `#9333EA` | Amethyst crayon | **Loops**, repetition; image generation |
| `crayon-amber` | `#F59E0B` | Warm amber crayon | **If/Then** decisions, branches; bias alerts; the Silliness dial |
| `crayon-coral` | `#F43F5E` | Vivid coral crayon | **Bugs**, debug mode; regression trend line |
| `crayon-teal` | `#0D9488` | Deep teal crayon | Sensors, statistics, translation bridge |

## 4.3 Logic colours and shape glyphs [A4, D8]

The **design tokens are the colour→logic mapping** (the v1 PRD mapping Red=IF / Blue=THEN / Green=LOOP is retired). **Every logic colour always comes with a shape glyph**, on screen and in print. About 8% of boys have a red/green colour-vision deficiency, and printed books are B&W, so colour can never be the only cue.

| Logic concept | Colour token | Glyph | Where it appears |
|---|---|---|---|
| **IF / decision** (incl. `ELSE`) | `crayon-amber` | **◆** (diamond, as in flowcharts) | IF blocks, rule-builder slots, colour-by-code key |
| **Move / action** | `crayon-blue` | **▶** (play triangle) | Arrow blocks, step blocks, `TURN_*` blocks |
| **Loop / repeat** | `crayon-purple` | **↻** (circular arrow) | `Repeat ×N` blocks, loop brackets |
| **Start / success** | `crayon-green` | **●** (filled circle) | Start block, Run button, "worked!" state |
| **Bug / stop** | `crayon-coral` | **✕** (cross) | Faulty block highlight, `STOP`, debug markers |

Rules:

- The glyph sits at the **leading edge** of every block, chip and key swatch, at ≥ 40% of the block height.
- On printed colour-by-code pages, the key uses **glyph + number + colour word** (e.g. "◆ 1 = amber"), because the book interior is B&W.
- Non-logic uses of a crayon colour (e.g. amber bias alert, coral trend line) use their **own icon** (⚖ for bias, a dashed line for the trend line), never a logic glyph, so the glyphs keep one meaning.

## 4.4 WCAG contrast check

Computed with the WCAG 2.x relative-luminance formula (script in `handoff/design-REPORT.md`). Thresholds: **4.5:1** normal text (AA), **3:1** large text (≥ 24 px, or ≥ 18.66 px bold) and non-text UI parts (SC 1.4.11).

**Tokens as foreground on the two surfaces**

| Token | Hex | on `paper` #FCFBF7 | on `sheet` #FFFFFF | Normal text (4.5) | Large text / UI (3.0) |
|---|---|---|---|---|---|
| `ink` | #18181B | 17.11 | 17.72 | Pass (AAA) | Pass |
| `outline` | #000000 | 20.28 | 21.00 | Pass (AAA) | Pass |
| `crayon-green` | #22C55E | 2.20 | 2.28 | **Fail** | **Fail** |
| `crayon-blue` | #2563EB | 4.99 | 5.17 | Pass (AA) | Pass |
| `crayon-purple` | #9333EA | 5.20 | 5.38 | Pass (AA) | Pass |
| `crayon-amber` | #F59E0B | 2.07 | 2.15 | **Fail** | **Fail** |
| `crayon-coral` | #F43F5E | 3.55 | 3.67 | **Fail** | Pass |
| `crayon-teal` | #0D9488 | 3.62 | 3.74 | **Fail** | Pass |

**Text-safe variants** (new tokens, for coloured *text* and thin icons only; crayon fills keep the original hex)

| New token | Hex | on `paper` | on `sheet` | Replaces for text |
|---|---|---|---|---|
| `crayon-green-text` | #15803D | 4.84 | 5.02 | `crayon-green` |
| `crayon-amber-text` | #B45309 | 4.85 | 5.02 | `crayon-amber` |
| `crayon-coral-text` | #BE123C | 6.07 | 6.29 | `crayon-coral` |
| `crayon-teal-text` | #0F766E | 5.29 | 5.47 | `crayon-teal` |
| `crayon-blue-text` (optional) | #1D4ED8 | 6.47 | 6.70 | headroom for small text |
| `crayon-purple-text` (optional) | #7E22CE | 6.74 | 6.98 | headroom for small text |

(Coral #E11D48 was rejected: 4.54 on paper is too close to the limit.)

**Text on top of a crayon fill** (block labels, chips)

| Fill | `ink` #18181B on it | White #FFFFFF on it | Rule |
|---|---|---|---|
| `crayon-green` | 7.78 | 2.28 | Ink text |
| `crayon-amber` | 8.25 | 2.15 | Ink text |
| `crayon-coral` | 4.83 | 3.67 | Ink text |
| `crayon-teal` | 4.73 | 3.74 | Ink text |
| `crayon-blue` | 3.43 | 5.17 | White text |
| `crayon-purple` | 3.29 | 5.38 | White text |

**Non-text rule.** Green and amber fills fail 3:1 against the paper, so every crayon-filled block, chip or swatch gets a **2 px `ink` border**. The border carries the contrast; the fill carries the meaning, together with the glyph.

## 4.5 Typography

- **Display: Fredoka.** Rounded, friendly, readable. Page titles, modal headers, main card labels, age-band selector.
- **Body and UI: Nunito.** Warm sans-serif with high legibility. Instructions, story text, parent options.
- **CJK fallback for ZH:** Fredoka and Nunito have no Chinese glyphs. Use a rounded CJK face (e.g. a system PingFang SC fallback) with matched size and weight. [VERIFY licence and the iPadOS fallback in testing.]
- **Code: monospace** (Fira Code or JetBrains Mono). Used only in the 7–8 code preview panel [A3].
- Minimum sizes: 20 px body for 5–6, 18 px for 7–8; 3–4 labels are icons + voice, with 24 px when text is shown.

## 4.6 Touch and viewport ergonomics

- **Touch targets:** see the band table (64 pt for 3–4; 56 pt minimum otherwise) with generous hit-box padding.
- **iPad landscape (primary)** [B10]: design for **1180×820** CSS px (iPad 11th gen, A16). Also check **1024×768** (older iPads) and **1366×1024** (12.9"/13" iPad Pro). Canvas screens are locked with `h-dvh` and `overflow-hidden` to stop accidental scrolling.
- **Portrait / narrow screens:** layouts fold into a single column with no horizontal scroll. Labs with a side panel move the panel below the canvas.

---

# 5. Information architecture and screen flow

Changes from v1: the Scanner moved out of the labs list [A13]; the Activity / Backend Inspector left the child's top bar [D1]; the dashboard items were renamed [D2]; the Cloud consent item was removed [C1]; the dictionary is now "Multilingual" with 12 terms [A1, A2].

```
                                   [ APP LAUNCH ]
                                         |
                                   [ HOME HUB ]
          +------------------+-----------+-----------+---------------------+
          v                  v                       v                     v
 [ AGE BAND PILL ]   [ PLAY AREA ]          [ SNAP & LOCK SCANNER ]   [ GROWN-UP LOCK ]
  3-4 | 5-6 | 7-8           |                (bridge utility, free)    (parental gate)
                            |                  -> opens the matching         |
                            |                     colouring page or lab      v
     +----------------------+----------------------+               [ GROWN-UP DASHBOARD ]
     v                      v                      v                - Session timer (wind-down)
 [ COLOUR & CODE ]   [ AI LABS ]             [ DICTIONARY ]         - Progress (stored on this
  - Colouring          1. Statistics &        (Multilingual,           iPad only)
    studio                Probability          12 terms)            - Local data & backups
  - Simple coding      2. ML Classification                         - Print packs (Letter / A4)
    lab                   "Is it an apple?"                         - Language & audio
                       3. ML Regression                             - Accessibility
                          (Lemonade Stand)                          - How it works (for grown-ups)
                       4. Image Generation                          - About AI in this app
                          (Magic Fog)                               - Subscription [VERIFY: SPEC
                       5. Robot AI                                    entitlements]
                          (Sense-Think-Act)                         - Delete all data
                       6. Language Bridge
                       7. LLM & Prompt Studio
```

---

## 5.1 Path map (v2.1)

Home is now the **path map**. The labs above are reached through weekly stops, not a lab menu (a free-play lab shelf for replaying finished lessons sits behind the collection button).

```
 [ AVATAR PICKER ]  (up to 6 nameless profiles: animal + colour)
        |
 [ PATH MAP ]  top bar: avatar · Word Book · Garden/Workshop · sound · Grown-ups lock
        |
   ( S1 W1 ) -- ( W2 ) -- ( W3 )* -- ( W4 ) -- fog ... -- [ CHECKPOINT GATE ] -- ( S2 W13 ) ...
                            |                      \__ ( practice pocket )  (side stop, optional)
                            v
                   [ WEEK STOP: 6 bubbles ]
          Word -> Watch Pip -> Try it -> Fix it -> Mini project -> Unplugged + talk card
                            |
                   [ LESSON END ]  one plant / part added; calm praise
   ... -- ( W23 bridge ) -- ( W24 GRADUATION ) --> ceremony --> Builders W1 (Pip's new look)

 * = glowing "next" stop · fog = not reached yet (never a padlock or price)
```

---

# 6. Global UX patterns

## 6.1 Home hub top bar

| Control | Behaviour |
|---|---|
| **Age band pill** (3–4 / 5–6 / 7–8) | Changes target sizes, text density, code representation and lab difficulty (matrix in 2.2). The first choice is made in grown-up setup. [Open question: should children be able to switch band without the gate? v2 default: switching is free but the parent sets the default.] |
| **Language** [A1] | The **primary UI language** (EN, ES, FR or ZH) plus an **optional second language** shown alongside (small caption under labels, a second voice button on cards). This bilingual pairing is the teaching model. Primary language is set in the dashboard; the second-language chip can be toggled in the top bar. |
| **Sound** | Mute / unmute voice-over and effects. |
| **Sand timer** (only during wind-down) | Appears 2 minutes before the session ends (6.3). |
| **Grown-up lock** 🔒 | Opens the parental gate (6.2). |

**Removed from the child's top bar [D1]:** the "Activity / Backend Inspector" (raw JSON, model weights, matrices). It is now **"How it works (for grown-ups)"** inside the dashboard. It shows plain-language explanations with optional details (the trend-line formula, the classifier's feature table, the τ softmax formula), never raw JSON for children.

## 6.2 Parental gate [B14]

Used before: the grown-up dashboard, any purchase or subscription screen, **any external link** (Kids Category rule, C5), extending a session after wind-down, and deleting data.

```
+-----------------------------------------------------------------------+
| [x Close]                    GROWN-UPS ONLY                   [🔊]     |
+-----------------------------------------------------------------------+
|                                                                       |
|        Please solve this to continue:                                 |
|                                                                       |
|                       14 × 6 = [ ___ ]                                |
|                                                                       |
|              [ 1 ] [ 2 ] [ 3 ]                                        |
|              [ 4 ] [ 5 ] [ 6 ]                                        |
|              [ 7 ] [ 8 ] [ 9 ]                                        |
|              [ ⌫ ] [ 0 ] [ OK ]                                       |
|                                                                       |
|   🔊 only says: "Ask a grown-up to help."                              |
+-----------------------------------------------------------------------+
```

- **Question type:** a random **two-digit × one-digit** product (e.g. 14 × 6, 23 × 7), avoiding × 1, × 2, × 5 and × 10 and multiples of 10 in the two-digit number. 7–8-year-olds are learning times tables, so single-digit facts (7 × 8) are not a gate. Alternative item type: "Type the year shown in words" (e.g. "two thousand nineteen" → 2019). [VERIFY with a child-safety reviewer that both types meet Apple's parental-gate expectations.]
- **Audio:** the question is **never read aloud**, because that helps a child pass it. The speaker button only says "Ask a grown-up to help."
- **No long-press alternative.** v1's long-press option is removed: children can do it easily.
- **Wrong answer:** a new question appears, with calm copy ("Let's try a different one"). After 3 wrong answers, the gate closes back to the hub. No alarm sounds, no lock-out timer.
- Number pad only (no system keyboard), so the gate works the same for every language.

## 6.3 Session wind-down [D5]

The timer is **per session**, not a daily allowance. It counts the time the app is in the foreground for the current session.

| Setting (dashboard) | Values | Stored as |
|---|---|---|
| Session length | 15 / 30 (default) / 45 / 60 min / Off | minutes, or **`null` for Off** (matches the SPEC; replaces v1 "UNLIMITED") |

Sequence:

1. **T − 2 minutes:** a small **sand-timer icon** appears in the top bar and fills slowly. It shows **no number** and no countdown. Pip (calm/sleepy pose) says once, voiced: "Almost time to rest. Let's finish this picture." No repeat, no flashing.
2. **T = 0:** the child's current action is allowed to finish (a fill, a run of code, a spin). Nothing is cut off mid-stroke. Artwork autosaves.
3. **Rest screen:** "Time to rest and colour on paper!" with a picture of the matching book page or a print-pack suggestion. Calm illustration of the four friends resting. Only a **"Grown-up: more time"** button, behind the gate.
4. **Reduced motion:** the sand timer changes in still steps (full → half → almost empty) instead of animating.

Not allowed: countdown numbers, red colours, "Hurry!", sad characters, guilt copy ("Pip will miss you").

## 6.4 Audio and voice

- Every child-facing string has a **pre-recorded voice-over** in EN, ES, FR and ZH (iPad text-to-speech voices vary in quality, especially ZH and FR). Speech synthesis is a fallback only.
- The speaker icon sits at the same place on every instruction card (top-right) and every interactive item has a voiced name.
- Ages 3–4: instructions auto-play once on screen entry; 5–8: on tap.

## 6.5 Install, storage and backup prompts [B4]

Safari can delete a website's stored data after 7 days without use unless the PWA is added to the Home Screen. The UX therefore:

- Shows a grown-up-facing **"Add to Home Screen"** card at first setup (with 3 picture steps), and again in the dashboard until installed.
- Asks the browser for persistent storage when the parent completes setup.
- Offers **Export backup / Import backup** of artwork in "Local data & backups".
- Never shows these prompts to children in the play area.

## 6.6 Path, collections and the Labs streak (v2.1)

- **Glowing next stop.** Exactly one stop glows (amber ring, ◆-free so it isn't read as IF). Sprouts S1 auto-plays "Tap the glowing stop!" once.
- **Lesson end.** One plant (Sprouts) or machine part (Builders) flies into the collection with a soft chime; reduced motion shows it already in place. Praise names the strategy, never the child's ability (§10.1).
- **Collections only grow.** No counter goes down, nothing withers, and no "you missed a day" message exists.
- **Pacing (grown-up setting).** With "one new lesson a day" on, the next new lesson shows a small moon icon and "See you tomorrow! You can replay any lesson." No countdown.
- **Checkpoint gate.** A friendly gate with Data Duck; 3 or 5 picture questions; a miss gets "Let's look again". No score.
- **Practice pockets.** A small side stop with a leaf (Sprouts) or a wrench (Builders): "Want to practise this with Pip?" Optional.
- **Graduation.** Calm ceremony (no flashing or confetti storm; reduced motion = a still picture), Pip's new look, "Ask a grown-up to print your certificate."
- **Labs weekly streak (Labs only).** A small teal flask in the Labs path top bar with "N weeks" and up to two snowflake freeze tokens. Reset copy: "A new streak starts this week. Your Lab Log keeps everything." Never shown in Sprouts or Builders, never as a pop-up, never with a notification. Details in the Pip Labs design doc §3.1.

---

# 7. Lab blueprints and wireframes

## 7.1 Summary: unplugged ↔ digital

| Lab | Unplugged paper activity (book) | Digital activity (PWA) | Core concept |
|---|---|---|---|
| **Image generation** | **"Find the Hidden Picture"**: colour a grid by number keys; big squares first, then small squares, to reveal a picture | **"Magic Fog"**: coarse-to-fine reveal. Big shapes appear first, then details | Generating images by removing noise step by step; prompts |
| **Robot AI** | **"Match Pip's Sensors"**: connect Pip's camera, microphone and bump whiskers to human senses | **"Sensor Rule Builder"**: program Pip to cross the sidewalk (◆ IF puddle → STOP; ◆ IF bell → GO) | Perception, input → processing → output, rules |
| **Language translation** | **"The Meaning Bridge"**: colour word tiles on tracks across English, Spanish and French | **"Word-Order Flip"**: tiles move across the bridge and reorder | Same meaning, different word order; words as tokens |
| **LLMs & prompts** | **"Finish Pip's Sentence"**: colour the bubble branch for the next word ("The cat sat on the [mat 80% / moon 15% / banana 5%]") | **"Silliness Dial"** + 4-card Prompt Studio | Next-word probabilities; temperature |
| **ML classification** | **"Sort the Basket"** (9 red + 1 green apple) and **"Oops! Unfair Pattern!"** | **"Is it an apple?"** confidence sorter | Supervised learning, training data, bias |
| **ML regression** | **"How Tall Will It Grow?"**: join measured points on a plant-growth grid | **"Pip's Lemonade Stand"** | Trend lines, prediction from continuous data |
| **Statistics** | Weather tally chart | Weather logger, bar chart, mode, probability wheel | Counting, mode, probability |
| **Simple coding** | Colour-by-code with glyph keys | Block coding lab + colouring studio | Sequences, loops, conditionals, debugging |

## 7.2 Simple coding lab and colour-by-code [A3, A4, A8]

- **Ages 3–4:** a 3-slot strip (First / Next / Last) with absolute arrow blocks ▶↑ ▶→ ▶↓ ▶← (blue, ▶ glyph). Tap a block to fill the next slot. Run moves Pip on a 3×3 picture grid.
- **Ages 5–6:** up to 5 slots, absolute arrows, `Repeat ×2 / ×3` (purple ↻ bracket) and a **Paint** block (blue ▶ block with a crayon swatch chip) that colours the cell Pip stands on.
- **Ages 7–8:** relative turns from Pip's point of view (`TURN_LEFT`, `TURN_RIGHT`, `STEP`), `IF / ELSE` (amber ◆), loops, `STOP` (coral ✕). A **code preview panel** shows Python-style pseudocode, with an optional **JS** tab.
- **Debug mode:** when Pip hits a wall, Pip stops calmly, the faulty block gets a coral ✕ marker and outline, and voice-over explains ("Pip bumped into the wall at step 3. Which arrow should change?"). No buzzer.

```
+-----------------------------------------------------------------------+
| [< Back]        SIMPLE CODING LAB  (Ages 7-8)          [?]   [🔊]      |
+-----------------------------------------------------------------------+
|  BLOCKS:                     |  PIP'S GRID:                           |
|  [● START]                   |   +---+---+---+---+                    |
|  [▶ STEP]                    |   | P |   | # |   |    P = Pip         |
|  [▶ TURN_LEFT]               |   +---+---+---+---+    # = wall        |
|  [▶ TURN_RIGHT]              |   |   |   |   |   |    ★ = goal        |
|  [↻ REPEAT ×_ ]              |   +---+---+---+---+                    |
|  [◆ IF wall ahead / ELSE]    |   |   |   |   | ★ |                    |
|  [✕ STOP]                    |   +---+---+---+---+                    |
|------------------------------+----------------------------------------|
|  MY PROGRAM:                 |  CODE PREVIEW   [ Python* | JS ]       |
|  ● START                     |   repeat 3:                            |
|  ↻ REPEAT ×3                 |       if wall_ahead():                 |
|  |  ◆ IF wall ahead          |           turn_right()                 |
|  |  |  ▶ TURN_RIGHT          |       else:                            |
|  |  ◆ ELSE                   |           step()                       |
|  |  |  ▶ STEP                |                                        |
|                              |                                        |
|  [ ● Run ]  [ Step-by-step ]  [ Undo ]                                |
+-----------------------------------------------------------------------+
  * Python-style pseudocode is the default tab. No code panel below age 7.
```

## 7.3 Statistics & probability lab [B7, B8, D6]

- **Logging:** tap SUNNY / RAINY / CLOUDY picture cards to add an observation.
- **"Look out the window" quick mode** [D6]: the child looks outside now and logs today, then Data Duck adds a ready-made "sample week" so one session already gives a useful chart. **Sample seasons**: "Rainy Season", "Sunny Summer", "Mixed Spring". The child's own entries stay visually distinct (crayon outline vs printed icon).
- **Bar chart:** each bar has its icon and a word label under it (no colour-only legend). Bars are teal with ink outline.
- **Numbers shown** (all calculated live, never stored):
  - **N** ("days counted"). With N = 0, the chart shows an empty state ("Let's count some weather!") and P shows **"—"**.
  - **Mode** ("most common"). With a tie, the label says **"Tie!"** and all tied bars are highlighted.
  - **P(rain)** (7–8 only) as a percentage.
- **Prediction wheel** (5–6 picture version; 7–8 with %): the child **first picks a guess card** (☀️ / 🌧 / ☁️). Then the wheel, whose slices are the child's data, spins and lands. Then the result is compared with the guess ("You guessed rainy. The wheel landed on sunny. Sunny has the biggest slice, so it lands there most often.").
- **10-spin tally** (7–8 only): "Spin 10 times" adds tally marks next to the wheel, so children see the counts get closer to the slice sizes as spins add up.

```
+-----------------------------------------------------------------------+
| [< Back]     STATISTICS LAB  (Ages 7-8)  host: DATA_DUCK  [?]  [🔊]    |
+-----------------------------------------------------------------------+
|  ADD WEATHER:  [ ☀️ SUNNY ]  [ 🌧 RAINY ]  [ ☁️ CLOUDY ]                |
|  [ 🪟 Look out the window ]   [ Sample seasons ▾ ]   [ Clear ]        |
|                                                                       |
|   7 |  ███                                                            |
|   6 |  ███                                                            |
|   5 |  ███                                                            |
|   4 |  ███          ███                                               |
|   3 |  ███   ███    ███                                               |
|   2 |  ███   ███    ███                                               |
|   1 |  ███   ███    ███                                               |
|     +---------------------                                            |
|       ☀️     🌧     ☁️                                                   |
|      Sunny  Rainy Cloudy                                              |
|                                                                       |
|  Days counted (N): 14   Most common: Sunny   Chance of rain: 21%      |
|                                                                       |
|  1) Pick your guess: [☀️] [🌧] [☁️]   2) [ Spin! ]   [ Spin 10 times ] |
|  Tally after 10 spins:  ☀️ |||||   🌧 ||   ☁️ |||                      |
+-----------------------------------------------------------------------+
```

(14 days: 7 sunny, 3 rainy, 4 cloudy. P(rain) = 3/14 ≈ 21%. The wheel slices are 50% / 21% / 29%, so a 10-spin tally of 5 / 2 / 3 is a typical result.)

## 7.4 ML classification: "Is it an apple?" [A7, D8]

One task only: **"Is it an apple?"** with three answers: **Apple**, **Not an apple**, **Not sure**. "Fruit vs Toy" is dropped, because a tomato *is* a fruit, which confuses the lesson.

- **Training items** (toggle on/off): red apples, green apples.
- **Test items:**

| Test item | Why it is in the set | Trained on **red apples only** | Trained on **red + green apples** |
|---|---|---|---|
| Red apple | Normal case | Apple, high confidence (≈98%) | Apple, high confidence (≈98%) |
| Green apple | Shows **bias** from missing data | **Not sure** (≈61%: wrong, Pip hesitates) | **Apple** (≈87%) |
| **Red ball** | Shares only the colour | Not sure (≈33%) | Not an apple (≈18%) |
| **Tomato** | Edge case: red, round, has a stem | **Apple, ≈97%: fooled!** | **Apple, ≈95%: still fooled** |
| Penguin | Clear negative | Not an apple (<1%) | Not an apple (<1%) |

**Two lessons, on purpose:** (1) *missing data causes bias*: adding green apples fixes the green apple; (2) *confident is not the same as correct*: fair data does **not** fix the tomato, because the robot only knows colour, shape and stem. Child copy for the tomato: "A tomato is red and round with a stem, just like an apple. Pip was fooled! Computers make mistakes like this too." (Ages 7–8 extension: "What clue could help Pip?" leads to the leafy crown.)

Numbers are approximate. The deterministic engine tests (SPEC §FR-305, `prototype/src/classifier.test.ts`) are the source of truth.

- **Unplugged page:** **9 red apples + 1 green apple** (the same everywhere: book, wireframes, digital default training set) [A7].
- **Bias alert:** amber card with a ⚖ icon and calm copy: "Hmm, the robot only saw red apples. Let's show it some green ones!" Not a warning triangle, not red.
- **Colour-blind support** [D8]: every item card has a **word label** ("red apple", "green apple"), and with "Patterns" on (default on in this lab) red items have a solid fill and green items a diagonal stripe texture. The lesson never relies on telling red from green by colour alone.
- **Confidence display by band:** 3–4: sort into two baskets, no meter. 5–6: 3-level picture meter (😀 sure / 🤔 not sure / 😕 very unsure). 7–8: % bar.

```
+-----------------------------------------------------------------------+
| [< Back]    IS IT AN APPLE?  (Ages 7-8)  host: LOGIC_CAT   [?]  [🔊]   |
+-----------------------------------------------------------------------+
|  TRAINING DATA (what the robot learns from):  |  TEST ITEM:           |
|                                               |  +-----------------+  |
|  [✓] 🍎 red apple    ×9    (solid)            |  |                 |  |
|  [ ] 🍏 green apple  ×1    (striped)          |  |   🔴 RED BALL    |  |
|                                               |  |   "red ball"    |  |
|  [ ● Train the robot ]                        |  +-----------------+  |
|                                               |  [ Next item > ]      |
|-----------------------------------------------+-----------------------|
|  ROBOT'S ANSWER:   Apple                                              |
|  How sure:   [██████████████░░░░░░░░░░]  58%                          |
|                                                                       |
|  ⚖ Hmm, the robot thinks red things are apples.                       |
|    It only learned from red apples. Try adding green apples!          |
|                                                                       |
|  Test set: [🍎 red apple] [🍏 green apple] [🔴 red ball]               |
|            [🍅 tomato] [🐧 penguin]                                    |
+-----------------------------------------------------------------------+
```

## 7.5 ML regression: Pip's Lemonade Stand [A5, B7]

- **Temperature range 60–100°F** everywhere (slider, wireframe, SPEC). **°C display option** in the dashboard (60–100°F = 15.6–37.8°C) for EU/FR markets; the model works in °F internally.
- Built-in data follows roughly **cups = 2.4 × temp − 135** (60°F → 9 cups; 100°F → 105 cups), so the **y-axis goes to 120**.
- **Predicted cups are never below 0** (clamped). Child-added points can pull the line down, so the clamp matters.
- **"Add a day"**: the child drags a new point onto the chart (or taps the chart, 7–8). The line refits live.
- **No line** when there are fewer than 2 points or all points share one temperature: "Data Duck needs at least two different days to draw a line."
- 7–8 shows the slope in words: "Each degree warmer → about 2.4 more cups". The formula `y = 2.4x − 135` is in "How it works (for grown-ups)" and in an optional "show the maths" chip for 7–8.
- 5–6 version: "Predict the next sunflower bar height" (no axes values, no equation).
- The trend line is a **coral dashed line**; points are blue circles with ink outline. Line vs points differ by shape and dash, not only colour.
- v1's "syrup needed" output is removed (it was a second unexplained prediction).

```
+-----------------------------------------------------------------------+
| [< Back]  PIP'S LEMONADE STAND  (Ages 7-8)  host: DATA_DUCK [?] [🔊]   |
+-----------------------------------------------------------------------+
|  HOW HOT IS IT?   88°F                                                |
|  [ 60°F cool ═══════════════════════════●═══════ hot 100°F ]  [°F|°C] |
|                                                                       |
|  CUPS SOLD                                                            |
|  120 |                                                                |
|  100 |                                         ● - -                  |
|   80 |                            ●      ◎ - -                        |
|   60 |                      ● - - - -                                 |
|   40 |              ●  - - -                                          |
|   20 |      ● - - -                                                   |
|    0 +----------+----------+----------+----------+                    |
|     60°F       70°F       80°F       90°F      100°F                  |
|                                                                       |
|  ● days we sold lemonade    - - trend line    ◎ Pip's guess for 88°F  |
|                                                                       |
|  Pip predicts: about 76 cups      Each degree warmer → ~2.4 more cups |
|  [ + Add a day ]   [ Show the maths ]   [ Reset ]                     |
+-----------------------------------------------------------------------+
```

(88°F → 2.4 × 88 − 135 = 76.2 → "about 76 cups".)

## 7.6 Image generation: Magic Fog [B12]

v1 described a linear crossfade from "100% Gaussian noise" to the image and called it "latent diffusion". That misrepresents diffusion. v2 uses a **coarse-to-fine reveal**: at each step the noise **and** the blur go down, so **big shapes appear before fine lines**, which is closer to how diffusion models behave.

- **Steps:** 8 discrete stops (snap points), not a continuous 0–100% slider. At each step: noise amplitude drops, and the blur radius applied to the target image shrinks (e.g. large → none), so blobs → shapes → outlines → details. [Exact radii and noise levels: SPEC.]
- **Target image:** the composited scene from the cards, or the child's scanned artwork (from Snap & Lock).
- **Cards:** 3 cards: `WHO + ACTION + PLACE` (closed vocabulary, same enums as the Prompt Studio).
- **"Add fog back"** moves back one step; **"New fog"** starts again with a different noise pattern (same picture). There is no "Generate variation" that implies a different picture is made.
- **Words:** children see "Magic Fog", "foggy", "clear", "step". The term "latent diffusion" is **not used** anywhere (it isn't latent diffusion and means nothing to this age group). The grown-up explanation says: "This is a simplified picture of how image generators work: they start from noise and remove it step by step, big shapes first. Pip & Logic does not run a real image model here."
- **Unplugged:** the "Find the Hidden Picture" sheet is a 2×2 grid. Panel 1 has the biggest squares, panel 4 the smallest, so colouring in order shows the same coarse-to-fine idea.
- **Reduced motion:** steps change with a cross-dissolve of ≤ 150 ms or instantly.

```
+-----------------------------------------------------------------------+
| [< Back]       MAGIC FOG  (Ages 7-8)  host: BYTE_BUNNY     [?]  [🔊]   |
+-----------------------------------------------------------------------+
|  PICTURE RECIPE:                                                      |
|  [ 🐱 LOGIC_CAT ] + [ 🚀 BUILDS_ROCKET ] + [ 🛰 SPACE_STATION ]          |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  |                                                                 |  |
|  |      step 3 of 8: big blurry shapes are showing,                |  |
|  |      small details still foggy                                  |  |
|  |      [ CANVAS: COARSE-TO-FINE REVEAL ]                          |  |
|  |                                                                 |  |
|  +-----------------------------------------------------------------+  |
|                                                                       |
|  FOGGY  ○──○──●──○──○──○──○──○  CLEAR        Step 3 of 8 (7-8 only)  |
|                                                                       |
|  [ < Add fog back ]   [ Clear one step > ]   [ New fog ]              |
+-----------------------------------------------------------------------+
```

## 7.7 Robot AI: Sense → Think → Act

- **Sensors:** Camera Eyes, Mic Ears, Bump Whiskers (teal, each with its own icon).
- **Obstacles:** Puddle, Bell, Wall.
- **Rules:** `◆ IF [sensor] detects [object] → ▶ [action]` (e.g. ◆ IF Camera Eyes see a puddle → ✕ STOP; ◆ IF Mic Ears hear the bell → ● GO).
- **Bands:** 3–4 matching only; 5–6 one sensor + one rule; 7–8 several sensors and rules on a longer course, with debug mode when Pip gets stuck.
- Pip's run animates step by step; failure is calm ("Pip didn't see the puddle. Which sensor could help?").

## 7.8 Language translation: Meaning Bridge / Word-Order Flip [A1, D7]

- **Launch pairs:** EN → **ES** and EN → **FR**. **ZH comes later** (its word order and classifiers need separate content). The UI language can be ZH at launch; only this lab lacks ZH.
- **Example (corrected):** "the big red car"
  - **ES:** **"el coche rojo grande"**: both adjectives go after the noun.
  - **FR:** **"la grande voiture rouge"**: *grande* goes **before** the noun, *rouge* **after**. Good lesson: some adjectives move and some don't.
  - v1's "Coche Redondo Rojo" was wrong (*redondo* means *round*).
  - [VERIFY with native reviewers: regional variant for ES (*coche* in Spain vs *carro/auto* in Latin America); choose per market.]
- **Tiles:** each tile has a **role shape** as well as a colour, so the reorder works for colour-blind children: noun = rectangle, size word = rounded tile with ↕ icon, colour word = rounded tile with a crayon icon, article = small square. The **meaning picture** (a big red car) stays fixed in the middle of the bridge.
- **7–8 extra:** articles change too (*el* / *la*): "car" is a "he-word" in Spanish and a "she-word" in French. [VERIFY wording with the content team.]

```
+-----------------------------------------------------------------------+
| [< Back]   WORD-ORDER FLIP  (Ages 7-8)  host: BYTE_BUNNY   [?]  [🔊]   |
+-----------------------------------------------------------------------+
|  FROM: English            TO: [ Español | Français* ]                 |
|                                                                       |
|   ENGLISH:   [the] [ big ↕ ] [ red 🖍 ] [  car  ]                     |
|                                                                       |
|                      ===== MEANING BRIDGE =====                       |
|                            ( 🚗 big red car )                          |
|                      ==========================                       |
|                                                                       |
|   FRANÇAIS:  [la] [ grande ↕ ] [ voiture ] [ rouge 🖍 ]               |
|                                                                       |
|   "grande" stayed in front. "rouge" moved after the noun!             |
|   (Español: el coche rojo grande: both moved after.)                  |
|                                                                       |
|  [ ▶ Translate ]   [ 🔊 Hear both ]   [ Try another ]                 |
+-----------------------------------------------------------------------+
```

## 7.9 LLM lab and Prompt Studio [A6, A9, C1]

**Prompt Studio.** Four rows of cards, closed vocabulary only (no free text, ever):

| Row | Enum values |
|---|---|
| WHO | `PIP_ROBOT`, `LOGIC_CAT`, `DATA_DUCK`, `BYTE_BUNNY` |
| ACTION | `PLANTS_GARDEN`, `BUILDS_ROCKET`, `PAINTS_ART`, `TRIES_AGAIN` (renamed from `FAILS_FORWARD`) |
| PLACE | `NEON_CITY`, `MAGIC_FOREST`, `SPACE_STATION`, `SUNNY_BEACH` |
| MOOD | `HAPPY`, `CURIOUS`, `SILLY`, `CALM` |

- 4 × 4 × 4 × 4 = **256 combinations × 3 bands = 768 stories** per language. **All stories are written ahead of time** (generated at build time with AI assistance, then **every story is reviewed by a person**, then translated and reviewed), and ship with the app. There is **no runtime cloud generation in v1**: it works fully offline and no child data leaves the iPad [C1].
- Choosing 4 cards shows a black-and-white scene and the story; **"Colour this scene!"** opens it in the colouring studio.
- Each story shows a small, consistent **"AI-assisted, human-reviewed"** mark (icon + short label), and the full explanation is in the grown-up area (Section 11) [C4].

**Silliness dial (temperature).** Internally τ is in **[0.1, 1.5]** and probabilities are `softmax(logits / τ)`. τ = 0 is not allowed (division by zero). The dial has **5 stops**:

| Stop | Picture / label (child) | τ (internal) | "The cat sat on the …" mat / moon / banana |
|---|---|---|---|
| 1 | 🧐 Very sensible | 0.1 | 100% / <1% / <1% |
| 2 | 🙂 Sensible | 0.3 | >99% / <1% / <1% |
| 3 | 😊 In between | 0.6 | 93% / 6% / 1% |
| 4 | 😜 Silly | 1.0 | 80% / 15% / 5% |
| 5 | 🤪 Super silly | 1.5 | 67% / 22% / 11% |

The base distribution is the book page's 80 / 15 / 5 (τ = 1.0). The intermediate τ values are a design proposal [VERIFY: agree the exact stop values with the SPEC]. Any candidate with a probability above zero shows "<1%", never "0%".

- **Under age 7, no number is shown**: the dial shows only the 5 pictures, and the bars have no % labels. **Ages 7–8** see the τ value under the dial and % on each bar.
- The next-word bars come from a small **pre-computed word list**, not a live language model. The grown-up explanation says so.

```
+-----------------------------------------------------------------------+
| [< Back]   LLM LAB: SILLINESS DIAL  (Ages 7-8)  host: BYTE_BUNNY [🔊]  |
+-----------------------------------------------------------------------+
|  STORY CARDS:                                                         |
|  [WHO: 🐱 LOGIC_CAT] [ACTION: 🎨 PAINTS_ART] [PLACE: 🌲 MAGIC_FOREST]   |
|  [MOOD: 😜 SILLY]                                                      |
|                                                                       |
|  "Logic the Cat sat on the ___"                                       |
|                                                                       |
|  SILLINESS DIAL:                                                      |
|   🧐 ──── 🙂 ──── 😊 ──── [😜] ──── 🤪                                 |
|                          τ = 1.0   (τ shown for ages 7-8 only)        |
|                                                                       |
|  NEXT-WORD CHANCES:                                                   |
|   1. "mat"     [████████████████████████████████]  80%                |
|   2. "moon"    [██████                          ]  15%                |
|   3. "banana"  [██                              ]   5%                |
|                                                                       |
|  [ 🔊 Read the story ]   [ Pick the next word ]                        |
|                                      ✦ AI-assisted, human-reviewed    |
+-----------------------------------------------------------------------+
```

## 7.10 Multilingual dictionary [A1, A2]

Renamed from "Tri-Lingual" to **"Multilingual"** (EN, ES, FR, ZH). **12 terms**, each with a picture, a one-line child definition, a voiced name in the primary and second language, and a link to the lab that uses it.

| Term | Child definition (EN draft) | Lab link |
|---|---|---|
| Algorithm | A list of steps to do a job. | Coding |
| Loop | Doing the same steps again. | Coding |
| Data | Things we count, measure or collect. | Statistics |
| Pattern | Something that repeats or happens a lot. | Statistics, Classification |
| Sensor | A part that helps a robot see, hear or feel. | Robot AI |
| Robot | A machine that follows instructions. | Robot AI |
| Training | Showing a computer lots of examples. | Classification |
| Model | What the computer learned from the examples. | Classification, Regression |
| Prediction | A good guess about what comes next. | Regression, Statistics |
| Bias | When the examples were unfair, so the guess is unfair. | Classification |
| Prompt | The words or cards we give to ask for something. | Prompt Studio |
| Probability | How likely something is to happen. | Statistics, LLM lab |

Definitions are drafts for the content team; translations need native review.

---

# 8. Snap & Lock scanner (bridge utility) [A13, B13]

The scanner is **free and never locks or unlocks content**. Purchasing a book is never needed for any app feature. It is reached from the hub and from each lab's "Bring in my paper page" button.

## 8.1 Flow

```
 [1 Point]          [2 Snap]          [3 Straighten]       [4 Check]          [5 Play]
 Live camera  -->   One frame is  --> Find the 4 corner -> Measure how much -> Open the page or
 view with the      captured; the     bolts; warp the     of each region     lab with the
 4 corner-bolt      camera turns      photo flat; even    is coloured in;    child's own
 guides             off at once       out the paper       show progress      artwork as
                                      colour                                 texture
```

1. **Point.** Live view with 4 guides matching the page's 4 **different** corner-bolt glyphs (e.g. slotted, cross, hex and star bolt heads), so the app knows which corner is which even if the page is upside down. Simple picture hint: "Fit the 4 bolts in the 4 corners."
2. **Snap.** One frame is captured. The camera is **stopped immediately** (the green camera indicator turns off). Shutter is a big ● button; also auto-snap when all 4 corners are steady for ~1 s (5–8 only) [VERIFY: auto-snap reliability in testing].
3. **Straighten.** The app finds the 4 corners, **warps the photo flat** (perspective correction), then **evens out the colour** using the white paper margin as the reference white.
4. **Check.** For each region of the page, the app measures **how much of it is coloured in** (share of non-white pixels). This drives progress ("You coloured 18 of 20 parts!"). It does **not** try to judge which crayon colour was used, because crayon colours under home lighting are unreliable.
5. **Play.** The **straightened photo itself** is used as the artwork (e.g. Pip's "skin" in the robot lab, the target picture in Magic Fog). The child sees their own colours, exactly as drawn.

## 8.2 Errors and fallbacks (calm)

| Situation | What the child sees |
|---|---|
| Corners not found | "Pip can't see all 4 bolts. Let's try again with the whole page in the frame." + picture hint |
| Too dark / blurry | "It's a bit dark. Can a grown-up turn on a light?" |
| Low coverage confidence on a region | Child can **tap a region to mark it "done"** (replaces v1 "Check Pip's Eyes" threshold tool) |
| Camera permission denied | "No camera? That's okay!" → **Upload a photo** or **Pick a sample page** |

The photo never leaves the iPad.

---

# 9. Colouring, print and canvas rules

## 9.1 Two-layer canvas and tap-to-fill [B1]

Visually the canvas still has two layers: crisp **#000000 line art on top** (`pointer-events: none`, so it can never be painted over) and the **colour layer underneath**. What changed is how taps find regions.

```
 +-----------------------------------------+
 | TOP: line art (SVG, #000000)            |  <- never painted over
 | pointer-events: none                    |
 +-----------------------------------------+
                    |
 +-----------------------------------------+
 | BOTTOM: colour layer                    |  <- tap-to-fill uses a region map
 | (fills, Apple Pencil / finger strokes)  |     made from the line art at load
 +-----------------------------------------+
```

**Tap-to-fill behaviour (what the child experiences):**

- **Tap anywhere inside a region → the whole region fills instantly** with the selected crayon, right up to the line, with no gaps or leaks. (At load, the line art is turned once into a map of numbered regions, so a tap is a lookup, not a search. Details in the SPEC.)
- **Book spreads made of vector shapes** are filled by colouring the shape itself, which gives perfectly crisp edges.
- **Tap on a line:** the fill goes to the nearest region within a small tolerance (≈ 8 pt) [VERIFY value in testing]; if none is close, nothing happens. No error sound.
- **Tap on an already-filled region with the same colour:** nothing happens. With a different colour: the region is recoloured.
- **Fill animation:** a quick ≤ 150 ms ripple from the tap point; instant under reduced motion.
- **Undo / Redo:** big buttons, always visible. Each fill is one undo step. Because history stores small "region X was colour Y" records instead of full-screen snapshots, undo history is cheap and is not limited to 10 steps; the SPEC sets the depth.
- **Freehand brush** (Apple Pencil / finger) paints on the colour layer as normal. The classic scanline flood fill is used **only** for freehand or scanned artwork where no region map exists.
- **Crayon palette:** 4 / 8 / 16 colours by band (2.1). On colour-by-code pages, swatches show the logic glyph.

## 9.2 Print export [B2, C8]

| Rule | Spec |
|---|---|
| **Formats** | **Vector PDF** at **US Letter 612 × 792 pt** and **A4 595 × 842 pt** (EU/FR market). A vector PDF has no DPI. Plus a **300-DPI PNG fallback** (Letter 2550 × 3300 px; A4 2480 × 3508 px) |
| **Line art** | Pure #000000 paths on #FFFFFF; no grey shading or noise |
| **Paths** | 100% closed paths, so neither crayon nor digital fill can leak |
| **Colour-by-code keys** | Glyph + number + colour word (pages print in B&W) |
| **Corner markers** | 4 **orientation-distinct** corner-bolt glyphs on every scannable page (Section 8) |
| **KDP layout** | B&W interior (acceptable for colouring books). Single-sided artwork: each artwork page is followed by a blank back page to prevent bleed-through. An **88-page** book therefore has **44 artwork pages**. [VERIFY KDP trim size, margins and bleed settings for each volume.] |
| **Book volumes** [A10] | Vol 1 = Ages 5–6 (core band), Vol 2 = Ages 3–4, Vol 3 = Ages 7–8 |

```
+-----------------------------------------------------------------------+
| [slotted bolt]                                          [cross bolt]  |
|                                                                       |
|                [ CLOSED-PATH VECTOR LINE ART PAGE ]                   |
|                                                                       |
|          Vector PDF: Letter 612×792 pt  |  A4 595×842 pt              |
|          PNG fallback: 300 DPI (2550×3300 / 2480×3508 px)             |
|          Pure black (#000000) on white                                |
|                                                                       |
|  Key:  ◆1 amber   ▶2 blue   ↻3 purple   ●4 green   ✕5 coral           |
|                                                                       |
| [hex bolt]                                               [star bolt]  |
+-----------------------------------------------------------------------+
```

---

# 10. Calm feedback, microcopy and accessibility

## 10.1 Principles

- **No punishing alarms**, no red warning banners, no buzzers. Mistakes get a soft tone and an encouraging line.
- **Non-magical language.** Computers find patterns, follow steps and make guesses. They are not magic and do not "know" or "feel".
- **Praise effort and strategy**, not ability ("You tried a new way" rather than "You're a genius").
- **No pressure:** no countdowns, streaks, scores that go down, loot or "come back" nudges. No push notifications. *(v2.1: the only exception is the Pip Labs (11–15) weekly streak with freezes, §6.6 [COUNSEL]. It never appears for ages 3–10.)*

## 10.2 Calm feedback copy (good vs bad)

| Situation | Don't write | Write instead | Why |
|---|---|---|---|
| Code fails (Pip hits a wall) | "Wrong! Try again." | "Pip bumped into the wall. Which step should change?" | Names the bug, invites debugging |
| Classifier mistake | "The AI got it wrong. Bad robot!" | "The robot guessed 'apple'. It only learned from red apples. What could we show it?" | Explains why; points to data, not blame |
| Bias alert | "⚠️ WARNING: BIASED DATA!" | "⚖ Hmm, the examples weren't fair. Let's add some green apples." | Calm, actionable |
| Correct answer | "Perfect! You're a genius!" | "You found the pattern! You looked carefully." | Praises the strategy |
| Low-probability word chosen | "Random nonsense!" | "That was a silly pick! The dial made unusual words more likely." | Links outcome to the dial |
| Image generation | "The AI magically paints your picture!" | "Each step clears a little fog. Big shapes first, then details." | Non-magical model |
| Scanner can't find the page | "Scan failed. Error 3." | "Pip can't see all 4 bolts. Let's try again with the whole page in the frame." | Concrete fix, no code |
| Session ending | "Only 2 minutes left! Hurry!" | (sand timer appears) "Almost time to rest. Let's finish this picture." | No countdown pressure |
| Leaving the app | "Pip will miss you! Stay a bit longer?" | "See you next time! Your picture is saved." | No guilt or retention nudge |
| Coming back after a break (v2.1) | "You missed 5 days!" | "Welcome back! Your garden is just as you left it." | No loss framing |
| Practice pocket offered (v2.1) | "You failed this part." | "Want to practise this with Pip?" | Optional, effort-focused |
| Labs streak resets (v2.1) | "You lost your 6-week streak!" | "A new streak starts this week. Your Lab Log keeps everything." | No loss framing |
| Graduation (v2.1) | "LEVEL UP! +500 XP" | "You're a Builder now! Pip got a new backpack." | No points |
| Parental gate wrong answer | "Incorrect!" | "Let's try a different one." | Neutral for adults and children |
| Empty data (N = 0) | "No data. Probability: 0%" | "Let's count some weather!" (P shows "—") | No misleading number |
| Prediction below 0 | "−3 cups" | "0 cups. Too cold for lemonade!" | Clamped, makes sense |
| Mode tie | "Mode: Sunny" (picks one silently) | "Tie! Sunny and Rainy both have 4." | Honest about ties |

## 10.3 Accessibility checklist

- **Colour is never the only cue** [D8]: logic glyphs (4.3), word labels on apple items, stripe/solid patterns, tile shapes in translation, dashed trend line, labelled chart bars.
- **Contrast:** use text-safe variants for coloured text (4.4); 2 px ink border on crayon-filled controls.
- **"Patterns" setting** (dashboard, Accessibility): adds textures to colour swatches throughout the app; on by default in the classification lab. Designers check each screen with a deuteranopia and protanopia simulator.
- **VoiceOver:** every control has an accessible label in the active language; labs announce state changes ("Pip moved 2 steps. Pip stopped at the wall.").
- **Pre-literate support:** icons + voice on every instruction and interactive item.
- **Reduced motion:** honour `prefers-reduced-motion`; no flashing, no fast particle effects, animations ≤ 150 ms or replaced by still steps.
- **High contrast mode** (dashboard): thicker outlines, `ink` text only.
- **Touch:** sizes in 2.1; drag always has a tap-to-place alternative.

---

# 11. Privacy, AI disclosure and compliance constraints on the design

This section lists how regulation shapes the UX. It is not legal advice; items marked **[COUNSEL]** need review.

| Topic | Design consequence |
|---|---|
| **No child personal data** | No child accounts, names, birthdays, photos sent anywhere, voice recording or tracking. Artwork stays on the iPad. |
| **No cloud generation in v1** [C1] | Stories are pre-written and human-reviewed; nothing about the child is sent to a server. If cloud generation is added later, the parent switch is a **product setting** (not "COPPA consent"), and the design must collect no personal information. **[COUNSEL]** |
| **COPPA** [C3] | FTC amended COPPA Rule: published 22 Apr 2025, effective 23 Jun 2025, compliance deadline 22 Apr 2026. Civil penalty figure $53,088 per violation is the 2025 inflation-adjusted amount (adjusted annually). **[COUNSEL]** |
| **EU / UK** [C2] | Follow the EU **Digital Services Act Art. 28** and the Commission's **2025 Guidelines on the protection of minors**, plus the UK **Age-Appropriate Design Code**. The proposed EU Digital Fairness Act (addictive design) is pending; the no-streaks / no-countdown rules already point in its direction. ("EU KIDS Act" in v1 materials does not exist and is removed.) **[COUNSEL]** |
| **EU AI Act Art. 50** [C4] | Transparency obligations apply from **2 Aug 2026**. Child-facing: the small "AI-assisted, human-reviewed" mark on stories. **Parent-facing:** "About AI in this app" in the dashboard explains which content was AI-assisted (story text drafts) and that every story was reviewed by a person; character art and book line art are human-made. A 3-year-old can't read the badge, so the parent disclosure is the real one. **[COUNSEL]** |
| **Apple** [C5] | Kids Category (Guideline 1.3): **parental gate before any external link or purchase**, and **no third-party analytics**. Guideline 3.1.1: no unlocking content with QR codes, markers or physical items, so the scanner stays free. 3.1.3(c) covers school (enterprise) sales. |
| **Measurement** [C6] | No third-party analytics. If the SPEC adds first-party counts, they are aggregate only (e.g. a daily "scanner success" count with no identifiers). "About AI in this app" / privacy page states this in plain words. **[COUNSEL]** |
| **Dashboard naming** [D2] | v1 "COPPA-compliant cloud storage controls" → **"Local data & backups"**. v1 "parental analytics" → **"Progress (stored on this iPad only)"**. |

---

# 12. Open questions

1. **Silliness dial stop values** (τ = 0.1 / 0.3 / 0.6 / 1.0 / 1.5) are a design proposal inside the fixed [0.1, 1.5] range; confirm with the SPEC.
2. **Age band switching:** can a child switch bands freely, or only through the gate? (v2: free switching, parent sets the default. **v2.1:** superseded; placement on the path sets the band, CURRICULUM §6.)
3. **Classification confidence targets** in 7.4 must match the SPEC engine's actual outputs.
4. **Undo depth** with command-based history: the SPEC sets the number.
5. **Corner-bolt glyph set:** final four bolt designs need illustration and detection testing (lighting, crayon over the bolt).
6. **Free vs paid** split and the subscription screen (B15): not specified here; follow the SPEC.
7. **Spanish regional variant** (*coche* vs *carro/auto*) and localised character names.
8. **Qian framework citation**, CJK font licence, KDP trim/bleed settings: [VERIFY].
9. **(v2.1)** Path-map art: the S1 → S2 → Builders visual transition, the Garden and Workshop item sets (one item per lesson: 144 in Sprouts, 216 in Builders; item types can repeat), and Pip's three looks.
10. **(v2.1)** Labs streak icon and freeze tokens; counsel review of the streak (CURRICULUM §12, C1).
