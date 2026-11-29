# Curriculum review: repetition, flow and active recall

Review of all 96 weeks (576 lessons) as built in `src/content/`, 2026-11-29. It covers four questions: are lessons
repeated or redundant, does knowledge build in a logical order, do exercises make children recall what they learned
(active recall) against a clear objective, and do children see how each week connects to AI.

Method: every lesson was read; lessons were compared pairwise by wording, items and robot boards; topic reuse was
counted across weeks. Week codes: S = Sprouts (3–6), B = Builders (6–10), L = Labs (11–15).

## Summary

- The path is well sequenced. Each strand (code, data, language models, AI and society) returns at a deeper level in
  every division, and the order inside each strand makes sense.
- There is little true repetition. Most reused material is deliberate spiral review. The real problems are a handful
  of reused puzzles, two near-duplicate weeks, and too many apples.
- Exercises are mostly active: children predict, build, fix and explain. The weak points are 54 passive "watch"
  scenes, few retrieval moments between checkpoints, and learning objectives that nobody sees.
- Done in this change: every week now has a "Why it matters for AI" line (see the last section).

## 1. Repeated and redundant lessons

### Reused robot boards

20 pairs of lessons use the identical robot or block board. Most give the board a new task (build it, then predict
it, then debug it), which is good practice. Three are worth changing:

| Lesson | Reuses | Why it matters |
|---|---|---|
| B20 "Maze solver 1", Try it "Zigzag maze" | B12 Try it "Stairs again" and B14 Fix it | The first lesson of a new topic is a board the child has already solved twice |
| S11 Watch "Pip goes to apples" | S03 Project, S04 Watch, S04 Fix | Fourth use of the same small board in the first 11 weeks |
| S12 Fix and S13 Fix | Almost the same intro ("Oops, I bumped a rock! One arrow (in my code) is wrong.") | Different puzzles, but they read as the same lesson |

### Near-duplicate weeks

| Weeks | Overlap | Suggestion |
|---|---|---|
| S08 "Pip can be wrong" and S19 "Sure is not right" | Both teach "the tomato fools Pip". S19 adds the idea of a clue, but uses the same tomato | Give S19 a new example (a toy fish, a plastic apple) so "sure is not right" is learned as a general idea, not a fact about tomatoes |
| B10 "Prompts are instructions" and B15 "Write a clear prompt" | Both are "vague prompt vs clear prompt" with the same card builder | Keep B10. Move B15 to the next step: improving a prompt after a bad answer (follow-up prompts), or adding format and length |

### Topics used too often

| Topic | Weeks | Effect |
|---|---|---|
| Apples | 24 weeks, including 9 of 24 Sprouts weeks | Teach Pip only supports apple modes, so every Sprouts training lesson is apples. Children may learn "AI sorts apples" rather than "AI learns from examples" |
| Tomato as the trick item | S08, S19, S22, B07, B08, L06 | After the second time, children know the answer without reasoning |
| Bees/honey and the Moon as fact-check subjects | 8 weeks each | A child who remembers the facts no longer needs to check the fact card, which is the skill being taught |

### Mismatches between a week and its exercises

| Week | Problem |
|---|---|
| S17 "Teach Pip two kinds" | The week is about cats and fish, but the main Try it trains apples, because Teach Pip cannot do cats and fish |
| B18 "Lemonade stand" and L17 "Line and scatter" | The same lemonade stand predicts about 71 cups at 30 °C in Builders and about 40 cups at 30 °C in Labs. B18 also switches from °F to °C inside the week |

## 2. Logical flow of knowledge building

The four strands build well:

| Strand | Path |
|---|---|
| Code | arrows (S03) → order (S04) → code (S13) → loops (S14) → blocks, turns, IF (B01–B05) → debugging (B02, B13, B23) → Python read-only (B14, B25) → variables, functions (B26, B34) → editing Python (B35, L01–L04) → lists, events, tests (L13–L15) |
| Data and models | patterns, sorting (S05–S06) → examples (S07) → training (S17) → bias (S18, S22) → confidence (B07) → edge cases (B08) → models (B27) → unbalanced data (B28) → classes, accuracy, datasets (L05–L07) → model cards, fairness audits (L26–L27) |
| Language models | story cards (S09, S20) → silliness dial (S21) → prompts (B10, B15) → checking answers (B16) → next-word machine (B29) → tokens, temperature, context (L08–L10) → made-up answers, sources (L19–L20) → evaluation (L28) |
| AI and society | ask a grown-up (S10) → AI-made pictures (B09) → fairness, privacy (B32–B33) → synthetic media, responsibility (L21–L22) → jobs, privacy by design, rules (L29–L31) |

The dial → next-word → temperature sequence and the debugging sequence are especially strong.

Gaps worth filling:

1. **"Features" is never taught.** Models in B28, L05, L06 and L26 work from features ("snout length, fluffiness,
   size", "the model only knows colour and length"), but the word and idea are never introduced. Suggest it as the word
   of L05, or a scene in B27: "the computer turns each example into numbers it can compare".
2. **Rules versus learning is never made explicit.** The Code strand (people write the rules) and the Data strand
   (the computer finds a pattern in examples) run side by side, but no lesson puts them next to each other. This is the
   central idea of AI literacy. Suggest one scene in B27 or L05 comparing "an IF rule a person wrote" with "a pattern
   found in examples". The new AI links (below) start this connection week by week.
3. **Train/test split** appears informally in B27 ("a new example it has never seen") and formally only in L06. That
   order is fine; consider saying "test examples" by name in B27 so L06 builds on a known term.

## 3. Active recall and learning objectives

### What already works

- Most "Watch Pip" lessons in code weeks ask the child to predict where Pip stops before the run (prediction is
  retrieval).
- Every "Fix it" lesson makes the child find an error, which needs the rule to be recalled, not recognised.
- Feedback explains why after every answer, and retries are unlimited.
- Talk cards ask open questions, so children explain the idea in their own words to a grown-up.
- Checkpoints and practice pockets revisit earlier sections.

### Gaps

| Measure | Now |
|---|---|
| Passive lessons (a scene with no question) | 54 of 576 (9%), mostly lesson 2 of data, language and society weeks |
| Weeks that open by recalling an earlier week | 14 of 96 (review, project and graduation weeks only) |
| Spacing of recall | Checkpoints every 11–12 weeks; practice pockets appear only after mistakes |
| Word of the week | Recognition only: the child hears and says the word, but is never asked to recall it later outside checkpoints |
| Learning objectives | Fixed: each week now has a goal for the child ("You will …", `weekGoals.ts`) that Pip says when the week opens. The grown-up big idea is still not shown in the Parent area |

### Recommendations, in order of value

1. **A one-question "Remember?" warm-up** at the start of each regular week, about the previous one or two weeks.
   It can reuse the checkpoint question format, so no new activity type is needed. This adds spaced retrieval between
   checkpoints (96 short questions to write).
2. **One prediction question in every scene**, asked before the reveal ("What will the computer guess?"). This turns
   the 54 passive lessons into retrieval practice.
3. **Show the big idea to grown-ups**, in the weekly summary and on the week card in the Parent area, so they know
   what to talk about.
4. **Recall the word of the week later**: a Word Book game where the child hears a meaning and picks the word.

## 4. Why it matters for AI (added)

Every week now has one line linking what the child practises to how AI works or is used. It is in
[`src/content/aiLinks.ts`](../src/content/aiLinks.ts), so all 96 can be reviewed together.

- **Start of the week:** a "Why it matters for AI" card on the week screen, with a read-aloud button.
- **End of the week:** when all six lessons are done, Pip says "All six done!" followed by the same line, so the
  week ends by naming the connection.
- **Rules:** Sprouts at most 2 sentences and 20 words, Builders 2 and 30, Labs 3 and 45, plus the banned-word list.
  The content validator enforces them and tests check every week has a unique line.
- **Wording:** Sprouts meets the word "AI" in week 1 as "a kind of computer that learns". Coding weeks link to how
  people build and check AI. AI never "thinks", and Pip is compared with a machine, never presented as AI.

All 96 lines were approved by the founder on 2026-11-29.

## Decisions needed

| # | Decision | Recommendation |
|---|---|---|
| 1 | Approve the 96 AI-link lines | Approved 2026-11-29 |
| 2 | Teach Pip supports apples only | Add a cats/fish mode so S17 matches its week, and vary the trick item after S08 |
| 3 | B18 temperature units and the B18/L17 lemonade numbers | Celsius throughout, one shared lemonade dataset |
| 4 | B10/B15 and S08/S19 overlap | Re-aim B15 at follow-up prompts; give S19 a new example |
| 5 | Add "Remember?" warm-ups and scene predictions | Yes; warm-ups first |
| 6 | Add "feature" and a rules-versus-learning scene | Yes, in B27 or L05 |
