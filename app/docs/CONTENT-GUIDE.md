# Content guide

How to write weeks and lessons for Pip & Logic, and what the validator checks. Everything here is plain TypeScript
data in [`src/content/`](../src/content/); adding or changing a week needs no screen code.

## Contents

1. [How content is organised](#how-content-is-organised)
2. [Writing a week](#writing-a-week)
3. [Authoring helpers](#authoring-helpers)
4. [The 24 activity types](#the-24-activity-types)
5. [Week goal and why it matters for AI](#week-goal-learning-objective)
6. [Copy rules by division](#copy-rules-by-division)
7. [Pictures](#pictures)
8. [Running the validator](#running-the-validator)
9. [Adding a week](#adding-a-week)
10. [Placement items](#placement-items)
11. [Checkpoints](#checkpoints)
12. [Stories](#stories)
13. [Regenerating the curriculum map](#regenerating-the-curriculum-map)

## How content is organised

| File | Holds |
|---|---|
| [`path.ts`](../src/content/path.ts) | All 96 weeks as rows: number, title, kind, strands, word of the week, big idea. Joins the authored lessons by week id |
| [`sprouts/w01.ts` … `w24.ts`](../src/content/sprouts/) | One file per Sprouts week (imported directly by `path.ts`) |
| [`builders/w01.ts` … `w36.ts`](../src/content/builders/) + `b1.ts` `b2.ts` `b3.ts` | Builders weeks; each section index maps week id → lessons |
| [`labs/w01.ts` … `w36.ts`](../src/content/labs/) + `l1.ts` `l2.ts` `l3.ts` | Labs weeks, same pattern |
| [`placement.ts`](../src/content/placement.ts) | 32 placement items, `PLACEMENT_PREFIX`, `placementItemsFor(age)` |
| [`checkpoints.ts`](../src/content/checkpoints.ts) | 42 section checkpoint questions |
| [`stories.ts`](../src/content/stories.ts) | Story cards and 41 pre-written stories |
| [`build.ts`](../src/content/build.ts) | Authoring helpers (below) |
| [`schema.ts`](../src/content/schema.ts) | Zod schemas mirroring `src/contracts.ts` |
| [`validate.ts`](../src/content/validate.ts) | All checks; also used on import in dev mode |
| [`index.ts`](../src/content/index.ts) | `content` API and the age → start table (`suggestedStart`) |

Ids: week `sprouts-w03`, lesson `sprouts-w03-try` (week id + lesson kind). `sixLessons` builds the lesson ids for you.

## Writing a week

Every week has the same six lessons, always in this order (CURRICULUM §3):

| # | Kind | Lesson | Allowed activity |
|---|---|---|---|
| 1 | `word` | Word of the week | `wordCard` only; its `word` must equal the week's word in `path.ts` |
| 2 | `watch` | Watch Pip | any except `talkCard` |
| 3 | `try` | Try it (full hints) | any except `talkCard` |
| 4 | `fix` | Fix it (Pip's deliberate mistake) | any except `talkCard` |
| 5 | `project` | Mini project | any except `talkCard` |
| 6 | `unplugged` | Unplugged + talk card | `talkCard`; Labs may use `writeUp` instead |

A lesson has `title`, `host` (`pip`, `logic`, `duck`, `bunny`), `intro` (spoken when the lesson opens), `activity`
and `celebrate` (effort or strategy praise, e.g. "You looked carefully!").

Minimal Sprouts week ([`sprouts/w03.ts`](../src/content/sprouts/w03.ts), shortened):

```ts
import { arrows, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w03', {
  word: {
    title: 'Rule', host: 'logic', intro: 'Here is a new word. Rule!',
    activity: { type: 'wordCard', word: 'Rule', picture: 'arrow-right', sentence: 'The rule is: one arrow, one step.' },
    celebrate: 'You said a new word!',
  },
  watch: { /* robotWatch */ }, try: { /* robotBuild */ }, fix: { /* robotFix */ }, project: { /* robotBuild */ },
  unplugged: {
    title: 'Arrow game', host: 'pip', intro: 'Let’s play an arrow game!',
    activity: {
      type: 'talkCard', picture: 'foot',
      activity: 'Play “Robot steps”: a grown-up points one way, and you take one step that way.',
      question: 'If I point this way, where do you step?',
      tip: 'Point once for one step. One arrow, one step — just like Pip’s rule.',
    },
    celebrate: 'You talked together!',
  },
});
```

`sixLessons` takes a `Record<LessonKind, …>`, so the compiler rejects a week with a missing lesson.

Good examples to copy: Sprouts [`w03`](../src/content/sprouts/w03.ts) (robot), [`w16`](../src/content/sprouts/w16.ts)
(weather); Builders [`w05`](../src/content/builders/w05.ts) (loops), [`w17`](../src/content/builders/w17.ts) (spinner);
Labs [`w04`](../src/content/labs/w04.ts) (Python functions), [`w07`](../src/content/labs/w07.ts) (balanced dataset).

## Authoring helpers

From [`build.ts`](../src/content/build.ts):

| Helper | Returns | Use |
|---|---|---|
| `c(id, label, picture = id)` | `Choice` | Picture choices everywhere |
| `sixLessons(weekId, defs)` | `Lesson[]` | Every week file |
| `grid(w, h, [sx, sy], [gx, gy], walls?)` | `Level` (Pip faces east) | Sprouts robot grids |
| `cell(x, y)` | `{x, y}` | Answer cells for `robotWatch` |
| `arrows('RIGHT', 'DOWN')` | `Program` of `MOVE`s | Sprouts programs |
| `rep(2 \| 3, 'RIGHT')`, `strip(rep(3,'RIGHT'), 'DOWN')` | Repeat item / mixed strip | Sprouts S2 Repeat |
| `maze(['S..#', '#..G'])` | `Level` from ASCII | Builders/Labs: `#` wall, `.` open, `G` goal, `S` or `>` start east, `<` west, `^` north, `v` south. One start, one goal, equal row lengths |
| `fwd()`, `left()`, `right()` | Relative blocks | Builders/Labs programs |
| `loop(times 1–5, ...body)` | `LOOP` block | e.g. `loop(3, fwd())` |
| `ifWall(then, else?)` | `IF_OBSTACLE` block | `then` runs when the cell ahead is a wall or the edge |
| `blockCount(program)` | number | Blocks as a child places them (a LOOP/IF counts 1 plus its bodies); compare with `maxBlocks` |

Coordinates: `x` to the right, `y` down; the top-left cell is `0,0`.

**Repeat for ages 3–6.** The robot engine allows only `MOVE` for the 3–6 band. A Sprouts Repeat item is written as a
`LOOP` of one `MOVE` (`rep`) and is unrolled into plain arrows before running, both in the lesson components
(`lessons/robot.ts`) and in the validator. Repeat is for S2 only.

## The 24 activity types

Defined in [`src/contracts.ts`](../src/contracts.ts) (`Activity`), rendered by
[`src/lessons/registry.tsx`](../src/lessons/registry.tsx). "Used" counts are from the validator on 2026-11-29 05:45 UTC.
Every type also passes its zod schema; the rules below are the extra checks in `validate.ts`.

### Shared by all divisions

#### `wordCard` (used 96)
```ts
{ type: 'wordCard', word: 'Loop', picture: 'loop', sentence: 'A loop repeats some steps a number of times.' }
```
Rules: lesson 1 only, and lesson 1 must be one; `word` equals the week's word.

#### `talkCard` (used 95)
```ts
{ type: 'talkCard', activity: 'Make a dance loop: hop, clap, spin. Repeat it 5 times together.', picture: 'dance',
  question: 'Is “repeat 5 times” shorter to say?', tip: 'A loop is a short way to say “do these steps again”.' }
```
Rules: lesson 6 only (Labs lesson 6 may be a `writeUp` instead). "We talked!" completes it.

#### `scene` (used 54)
```ts
{ type: 'scene', frames: [{ picture: 'sunny', say: 'Monday was sunny.' }, { picture: 'chart', say: 'Counting gives us data!' }] }
```
Rules: schema only. No right answer; good for Watch Pip.

#### `tapChoice` (used 51)
```ts
{ type: 'tapChoice', prompt: 'Which happened most?', choices: [c('sunny', 'Sunny'), c('rainy', 'Rainy')],
  correct: ['sunny'], explain: 'Three suns and one rain. Sunny is the most.' }
```
Rules: unique choice ids; every `correct` id is a choice; not every choice is correct (more than one correct = multi-select); labels within the division limit.

#### `sort` (used 26)
```ts
{ type: 'sort', prompt: 'Sort by colour.', feature: 'colour',
  baskets: [c('red', 'Red'), c('green', 'Green')],
  items: [{ ...c('red-apple', 'Apple'), basket: 'red' }, { ...c('leaf', 'Leaf'), basket: 'green' }] }
```
Rules: every item's basket exists; no empty basket; unique item ids; labels within limit.

#### `sequence` (used 10)
```ts
{ type: 'sequence', prompt: 'First, next, last.', cards: [c('shoe', 'Shoes'), c('sock', 'Socks'), c('door', 'Go out')],
  correctOrder: ['sock', 'shoe', 'door'], explain: 'First socks, next shoes, last go outside.' }
```
Rules: `correctOrder` uses each card exactly once; cards must not already be in the correct order.

#### `sillinessDial` (used 6: Sprouts, Builders, Labs)
```ts
{ type: 'sillinessDial', prompt: 'Turn the dial.', sentenceStart: 'I brush my…', dialLabels: 'named',
  candidates: [{ word: 'teeth', picture: 'tooth', logit: 3 }, { word: 'hair', picture: 'hand', logit: 2.4 },
               { word: 'banana', picture: 'banana', logit: 0.6 }], explain: 'Careful picks the usual word.' }
```
`dialLabels`: `faces` (Sprouts default), `named` (Builders, Careful…Wild), `value` (Labs, shows τ 0.1–1.5).
Rules: 3–5 candidates, unique words, one clear top logit; at the lowest stop (τ 0.1) the usual word has ≥ 80 %;
at the highest stop (τ 1.5) the silliest word has ≥ 5 % and the usual word ≤ 70 %.

### Sprouts (3–6)

#### `robotWatch` (used 6)
```ts
{ type: 'robotWatch', level: grid(3, 1, [0, 0], [1, 0]), program: arrows('RIGHT'),
  question: 'Where will Pip stop?', choices: [cell(1, 0), cell(2, 0)] }
```
Rules: valid level (start, goal and walls inside the grid; no wall on start/goal; start ≠ goal); the program runs (only "missed the goal" allowed) and Pip's end cell is one of the choices; unique, on-grid choices. Sprouts strip limits apply (below).

#### `robotBuild` (used 10)
```ts
{ type: 'robotBuild', level: grid(3, 2, [0, 0], [2, 1]), palette: ['RIGHT', 'DOWN'], maxBlocks: 3,
  hint: 'Right, right, then down.' }
```
Rules: solvable within `maxBlocks` from `palette` (brute-force search); `maxBlocks` ≤ 4 in S1, ≤ 5 in S2;
`allowRepeat: true` only in S2, and only when the level actually needs Repeat to fit in `maxBlocks`.

#### `robotFix` (used 7)
```ts
{ type: 'robotFix', level: grid(3, 1, [0, 0], [2, 0]), program: arrows('RIGHT', 'LEFT'), bugIndex: 1,
  palette: ['RIGHT', 'LEFT'], hint: 'Tap the arrow that points back.' }
```
Rules: `bugIndex` in range; the buggy program does not already succeed; some other palette arrow at `bugIndex`
fixes it (the Repeat count of that item is kept).

Sprouts strip limits for all three robot types: every block is an arrow or a Repeat ×2/×3 of one arrow; Repeat in
S2 only; at most 4 strip items in S1 and 5 in S2. Week 1 (warm-up) uses no robot activity.

#### `teachPip` (used 9: Sprouts 7, Builders 2)
```ts
{ type: 'teachPip', prompt: 'Teach Pip apples.', mode: 'apples', explain: 'Pip found a pattern in your examples.' }
```
`mode`: `apples` (mixed examples), `bias` (red apples only, then the green apple), `tomato` (sure is not right),
`edge` (Builders edge cases; `showPercent: true` shows the confidence bar as %). Examples are built into the
component and run through `engines/classifier.ts`. Rules: schema only.

#### `storyCards` (used 4)
```ts
{ type: 'storyCards', prompt: 'Pick who, then pick where.', slots: ['who', 'place'] }
```
Slots: `who`, `action`, `place`, `mood`. The child hears a pre-written story from `stories.ts`. Rules: no duplicate
slots; not allowed in checkpoint weeks; every card combination must resolve to a story (checked once for the whole set).

#### `weatherCount` (used 2)
```ts
{ type: 'weatherCount', prompt: 'Which weather happened most?', days: ['SUNNY', 'RAINY', 'SUNNY', 'CLOUDY', 'SUNNY'],
  explain: 'Sunny came three times.' }
```
Rules: 5–10 days; at least two kinds of weather; exactly one most-common weather (no tie).

### Builders (6–10)

#### `blockCode` (used 53)
```ts
{ type: 'blockCode', mode: 'fix', prompt: 'Fix the first Repeat number.', level: maze(['S....', '####.', '####G']),
  palette: ['STEP_FORWARD', 'TURN_RIGHT', 'LOOP'], program: [loop(3, fwd()), right(), loop(2, fwd())],
  bugPaths: [0], maxBlocks: 5, hint: 'Pip needs 4 steps, not 3.' }
```
Modes: `build` (assemble from `palette`), `fix` (repair blocks at `bugPaths`), `watch` (predict the end cell from
`choices`). Options: `codeView` (read-only Python beside the blocks), `compareHelper` (B2 w22: compare with Pip's
BFS helper). Rules: valid level; `program` uses only 7–8 blocks with LOOP 1–5. build: a path exists from start to
goal, `maxBlocks` ≥ 3, palette has `STEP_FORWARD`. fix: has `program` and in-range `bugPaths`, the program fails as
given, a path exists. watch: the program runs (only "missed the goal"), ≥ 2 unique on-grid choices, end cell among them.

#### `spinner` (used 3)
```ts
{ type: 'spinner', prompt: 'Guess, then spin.', counts: { SUNNY: 6, RAINY: 3, CLOUDY: 1 }, spins: 10,
  explain: 'Sunny has the biggest part, so it is most likely.' }
```
Rules: total > 0; at least two kinds of weather.

#### `trendLine` (used 3)
```ts
{ type: 'trendLine', prompt: 'Predict cups at 85°F.', unit: 'F', predictAtF: 85,
  points: [{ tempF: 60, cups: 10 }, { tempF: 75, cups: 44 }, { tempF: 90, cups: 80 }],
  explain: 'It is a careful guess, not a promise.' }
```
Rules: ≥ 3 points with at least 2 different temperatures. Always author in °F; `unit: 'C'` converts for display.

#### `factCheck` (used 11, Builders + Labs)
```ts
{ type: 'factCheck', prompt: 'Tap what the fact card does not support.', question: 'Facts about octopuses?',
  answer: [{ text: 'An octopus has eight arms.', madeUp: false }, { text: 'Its blood is green.', madeUp: true }],
  factCard: ['An octopus has eight arms.', 'Octopus blood is blue.'], explain: 'The blood colour was made up.' }
```
Rules: at least one made-up and one supported sentence.

#### `promptLab` (used 14, Builders + Labs)
```ts
// compare
{ type: 'promptLab', mode: 'compare', prompt: 'Pick the prompt that did the job.', task: 'A camping packing list.',
  options: [{ id: 'vague', text: 'Packing list.', answer: 'Passport, sunscreen…', good: false },
            { id: 'context', text: 'Two nights, rainy forest. List 8 things.', answer: '1. Waterproof jacket …', good: true }],
  explain: 'Context made the answer useful.' }
// build: one card per slot; answers keyed by card ids joined with '|'
{ type: 'promptLab', mode: 'build', prompt: 'Build a prompt.', task: 'A short story.', options: [],
  slots: [{ id: 'who', label: 'Who is it about?', cards: [{ id: 'dog', text: 'a happy dog' }, { id: 'thing', text: 'something' }] },
          { id: 'where', label: 'Where is it?', cards: [{ id: 'beach', text: 'at the beach' }] }],
  answers: { 'dog|beach': { text: 'A happy dog dug in the sand…', good: true },
             'thing|beach': { text: 'Something was at the beach. The end.', good: false } },
  explain: 'Clear cards gave a clearer story.' }
```
Every answer is pre-written (closed sandbox). Rules: unique option ids. compare: ≥ 2 options, ≥ 1 good. build:
has slots, slot labels within limit, unique card ids per slot, an answer for every card combination (checked up to
256 combinations), ≥ 1 good answer.

#### `trainModel` (used 16, Builders + Labs)
```ts
{ type: 'trainModel', prompt: 'Balance the classes, then train.', minPerClass: 3, balanceGoal: true, showMatrix: true,
  classes: [c('dog', 'Dog'), c('cat', 'Cat')],
  pool: [{ ...c('dog-1', 'Dog, big', 'dog'), classId: 'dog', features: [8, 4, 2] }, /* … */],
  tests: [{ ...c('test-cat', 'Cat', 'cat'), classId: 'cat', features: [3, 4, 7] }],
  explain: 'With three of each pet, no class wins by being common.' }
```
k-nearest (k = 3) on the feature vectors (`lessons/knn.ts`). `showMatrix` adds accuracy and a confusion matrix
(Labs); `balanceGoal` adds the balance meter. Rules: unique class and item ids; every item's class exists; each class
has ≥ `minPerClass` pool items; all feature vectors have the same length; labels within limit.

#### `chartLab` (used 18, Builders + Labs)
```ts
{ type: 'chartLab', mode: 'spotTrick', trick: 'cutAxis', axisFrom: 40, prompt: 'Is this chart fair?',
  title: 'Votes for lunch', data: [{ label: 'Pizza', value: 52 }, { label: 'Pasta', value: 48 }],
  question: 'What makes the gap look big?', choices: [c('axis', 'The axis starts at 40', 'chart'), c('more', 'Many more votes', 'chart')],
  correct: ['axis'], explain: 'Starting the axis at 40 makes a small gap look huge.' }
```
Modes: `build`, `spotTrick`, `meanMedian`, `scatter`. Tricks: `cutAxis`, `tinySample`, `cherryPick`, `pictureSize`.
Rules: data labels within limit; `spotTrick` needs a `trick` and a question (choices + correct); `cutAxis` needs
`axisFrom`; any optional question follows the `tapChoice` rules.

### Labs (11–15)

#### `codeLab` (used 55: Builders 14 read-only, Labs 41)
```ts
// edit: change code until the checks pass
{ type: 'codeLab', mode: 'edit', prompt: 'Make area(width, height) return the area.',
  starter: 'def area(width, height):\n    return width + height',
  checks: [{ call: 'print(area(3, 4))', expectOutput: '12' }, { call: 'print(area(5, 2))', expectOutput: '10' }],
  hint: 'In Python, * means multiply.', explain: 'return width * height uses both parameters.' }
// robot: success = Pip reaches the star
{ type: 'codeLab', mode: 'edit', prompt: 'Change one number.', starter: 'for i in range(2):\n    step()',
  checks: [{ call: 'reach_goal' }], robot: maze(['S...G']), hint: 'Count the squares.', explain: 'range(4) runs four times.' }
```
Modes: `read` (read code, answer a question), `edit`, `debug` (`noHints: true` hides hints), `step` (step through
line by line). Check conventions (pylite):

| Field | Passes when |
|---|---|
| `expectOutput` | The whole printed output, trimmed, equals it (after running `call`, if given) |
| `call` | An expression run after the program; its printed output or the `str`/`repr` of its value is compared |
| `expectVar: { name, value }` | The global's `str` or `repr` equals `value` (`repr` keeps string quotes) |
| `call: 'reach_goal'` with `robot` | Pip ends on the goal; robot lessons always check this |

Rules: read: has a question and a valid choice set. edit/debug: ≥ 1 check, or a `robot` level (then `checks: []` or
`[{ call: 'reach_goal' }]`); a robot maze must have a path; every check expects something; **the starter must not
already pass every check** (the script runs it through pylite). step: an optional valid choice question. Starter
code is checked for the always-banned words only. Only use the Python that pylite supports
(see [ARCHITECTURE.md](ARCHITECTURE.md#pips-python-pylite)).

#### `tokenLab` (used 3)
```ts
{ type: 'tokenLab', prompt: 'Tap each sentence.', samples: ['The lab is open today.', 'Hello!'],
  question: 'What does a language model read?', choices: [c('tokens', 'A list of tokens', 'abc'), c('meaning', 'The meaning', 'brain')],
  correct: ['tokens'], explain: 'Text is split into tokens first.' }
```
Rules: an optional valid choice set; choices need a `question`.

#### `rubric` (used 6)
```ts
{ type: 'rubric', prompt: 'Tick the checklist items each argument meets.', item: 'Who is responsible?',
  answers: [{ id: 'a', text: 'The student. It is all their fault.' }, { id: 'b', text: 'Mostly the company, because…' }],
  checklist: ['States a clear position', 'Gives a reason', 'Names a trade-off'], explain: 'Strong arguments give reasons.' }
```
No score. Rules: unique answer ids.

#### `writeUp` (used 18: Builders 2, Labs 16)
```ts
{ type: 'writeUp', prompt: 'Write short project notes.',
  fields: [{ id: 'works', label: 'What did your machine sort well?', placeholder: 'It sorted…', minChars: 20 }],
  checklist: ['I described what the model got right.'], explain: 'Notes make work easier to improve.' }
```
Saved to the Lab Log on the device as `{fields:[{id,label,text}], checklist:[{item,checked}]}`. Rules: unique field
ids; field labels within limit. Allowed as Labs lesson 6.

## Week goal (learning objective)

Every week has one goal in [`weekGoals.ts`](../src/content/weekGoals.ts), written for the child: "You will …". Pip
says it in the speech bubble when the week opens ("… Start with the word!") and keeps it there all week ("… Next: Try
it."). It replaces the old "Six little lessons this week". Write it from what the six lessons actually do. The
grown-up note stays in `path.ts` as `bigIdea`.

Rules (`GOAL_LIMITS`, checked by the validator): starts with "You will", one sentence, at most 16 words (Sprouts),
20 (Builders) or 24 (Labs); banned words apply.

## Why it matters for AI

Every week has one line in [`aiLinks.ts`](../src/content/aiLinks.ts) that tells the child how the week's idea is
used in AI. It shows as a card on the week screen from the first visit (with a read-aloud button), and Pip says it
again when all six lessons are done ("All six done! …"). The validator requires one for every built week.

| | Sprouts | Builders | Labs |
|---|---|---|---|
| Sentences | ≤ 2 | ≤ 2 | ≤ 3 |
| Words | ≤ 20 | ≤ 30 | ≤ 45 |

Write what is true today, in the child's words. Coding weeks link to how people build and check AI (code, loops,
tests, debugging). AI never "thinks", and Pip and friends are compared with machines, never presented as AI.
Sprouts introduces the word in week 1: "AI is a kind of computer that learns."

## Copy rules by division

Limits (`COPY_LIMITS` in `validate.ts`). "Labels" are choice labels, sort items and baskets, promptLab slot labels,
writeUp field labels, trainModel classes/items, chartLab data labels and sillinessDial words.

| | Sprouts | Builders | Labs |
|---|---|---|---|
| Label words | ≤ 5 | ≤ 5 | ≤ 12 |
| Intro sentences | ≤ 2 | ≤ 3 | ≤ 4 |
| Lesson title words | ≤ 5 | ≤ 5 | ≤ 8 |
| Banned everywhere | `genius`, `Pip thinks`, `magic`/`magical`, `wrong!` | same | same |
| Also banned | `fail`/`failed`, `error`, `perfect` | same | allowed (Labs teaches error messages and failing tests) |

Sentences are counted by `.`, `!`, `?` or `…` followed by a space or the end. The banned-word scan is deep: every
copy string in lessons, placement items and checkpoint questions (ids, enums, picture ids and code are skipped).

House style (from CURRICULUM §3 and DESIGN §4.3/§10; not all machine-checked):

- Mistakes are debugging, not failure. Fix it lessons start with "Oops!" and Pip's own mistake.
- Calm feedback: no alarms, no red, no "wrong" sound; retries are unlimited.
- Language is not magical: "the computer found a pattern", never "Pip thinks". Characters are drawn by people and never presented as AI.
- Real-life framing first (recipes, brushing teeth, traffic lights, laundry), then the screen.
- Celebrate effort and strategy ("You counted carefully!"), never ability ("genius", "smart").
- Sprouts: every instruction is spoken; write for listening. Builders: short sentences, labels ≤ 5 words.
- No names, photos or personal questions in any prompt. Talk cards ask about the world, not the child's details.
- AI and jobs, fairness and rules copy is balanced; no named laws (L3 decision).

## Pictures

A `picture` is a lower-kebab id (`red-apple`, `traffic-light`) looked up in `PICTURES` in
[`src/ui/Picture.tsx`](../src/ui/Picture.tsx). The registry has 384 ids; the content uses 244 of them (measured
2026-11-29). Values are emoji placeholders until an illustrator delivers (assumption A7).

- Unknown ids render `❓`. The validator script warns about any id missing from the registry.
- `c(id, label)` uses the id as the picture, so choose choice ids that are also picture ids, or pass the third argument.
- Ids starting with `ai-` (e.g. `ai-cat`, `ai-street`) always render with a visible "AI-made" badge. Use them only for
  "Real or AI-made?" style lessons.
- To add a picture: add `id: '🙂'` to `PICTURES` (owned by the screens/UI workstream), then use it in content.

## Running the validator

```bash
npm run validate:content     # = npx tsx scripts/validate-content.ts
```

It prints totals, a per-type count, placement/checkpoint/story counts and missing pictures, then either
`✓ Content is valid.` or the list of problems (exit code 1). Output on 2026-11-29 05:45 UTC:

```
Weeks: 96 (96 authored)
Authored weeks by division: sprouts 24 · builders 36 · labs 36
Lessons: 576 (robot/blockCode activities checked: 76)
Placement items: 32 · Checkpoint questions: 42
Stories: 41
Pictures: all ids are in the registry
✓ Content is valid.
```

What it checks, beyond the per-type rules above:

- Zod schemas for divisions, placement, checkpoints, stories and story cards.
- Path shape: 96 weeks; sections `S1 S2 B1 B2 B3 L1 L2 L3` in order, 12 weeks each; 24/36/36 weeks; week numbers 1…n.
- Unique ids across weeks, lessons, placement items and checkpoints; lesson id = `${weekId}-${kind}`.
- Each week has 0 or 6 lessons in the fixed order; lesson 1 and lesson 6 rules; `talkCard` only in lesson 6.
- Copy limits and banned words.
- Placement: known target weeks; each item in exactly one age set; 5–10 items and ≥ 3 strands per age set.
- Checkpoints: 3 per Sprouts section, 5 per Builders section, 6–8 per Labs section.
- Stories: every card combination resolves; a who + place pick keeps both cards.
- `suggestedStart` points to real weeks.
- `codeLab` starters run in pylite (only in the script; the dev-mode check on import skips this).

## Adding a week

All 96 weeks exist. To replace or add a week's lessons:

1. Check (or edit) its row in [`path.ts`](../src/content/path.ts):
   `[number, title, kind, strands | 'All', [word, picture, meaning] | null, bigIdea]`.
   `kind` is `warmup | regular | project | checkpoint | bridge | graduation`.
2. Create the week file, e.g. `src/content/builders/w05.ts`, exporting `sixLessons('builders-w05', { … })`.
3. Register it:
   - Sprouts: import it in `path.ts` and add `'sprouts-w05': w05` to `AUTHORED`.
   - Builders: add it to `AUTHORED_B1` / `B2` / `B3` in `builders/b1.ts` / `b2.ts` / `b3.ts`.
   - Labs: add it to `AUTHORED_L1` / `L2` / `L3` in `labs/l1.ts` / `l2.ts` / `l3.ts`.
4. Write its goal in [`weekGoals.ts`](../src/content/weekGoals.ts) and its "Why it matters for AI" line in [`aiLinks.ts`](../src/content/aiLinks.ts) (see [Why it matters for AI](#why-it-matters-for-ai)).
5. Run `npm run validate:content`, then `npm run dev` and play the week.
6. Regenerate [CURRICULUM-MAP.md](CURRICULUM-MAP.md).

A week with no entry in `AUTHORED` has `lessons: []` and shows as fog. Adding a whole new activity type needs a
contract change (`contracts.ts`), a zod schema (`schema.ts`), a component in `src/lessons/` and its registry entry,
and validator rules.

## Placement items

[`placement.ts`](../src/content/placement.ts). Each item is a `tapChoice`, `sequence` or `sort` with a `strand` and
a `targetWeekId` (the stop it checks for).

| Age range | Id prefix | Items | Suggested start (`index.ts`) |
|---|---|---|---|
| 3–4 | (none) | 0, no check | Sprouts week 1 |
| 5–6 | `place-s1-`, `place-s2-` | 8 | Sprouts week 13 |
| 7–8 | `place-78-` | 6 | Builders week 1 |
| 9–10 | `place-910-` | 6 | Builders week 13 |
| 11–12 | `place-1112-` | 6 | Labs week 1 |
| 13–15 | `place-1315-` | 6 | Labs week 1 |

`placementItemsFor(age)` returns an age set; the Placement screen uses it. Scoring
(`suggestFromPlacement` in [`screens/Placement.tsx`](../src/screens/Placement.tsx)): items are grouped by target
week in path order; a group passes with ≥ 75 % right on the first try and moves the suggestion to its target; the
first missed group stops the walk. A miss at or below the age suggestion can move the start back. The grown-up confirms.

## Checkpoints

[`checkpoints.ts`](../src/content/checkpoints.ts). Each question is a `tapChoice` or `sequence` with `sectionId` and
`strand`. Counts: S1 3, S2 3, B1–B3 5 each, L1–L3 7 each (42 in total). Id style: `cp-s1-c-dress`. The checkpoint
is offered from the section's checkpoint or graduation week. Answers are stored for grown-ups only. Missing most of
a section's questions on one strand opens a practice pocket for that strand.

## Stories

[`stories.ts`](../src/content/stories.ts) holds the story cards (who: Pip, Logic, Data Duck, Byte Bunny; four
actions, four places, four moods, from `engines/schemas.ts`) and 41 pre-written stories keyed
`who|action|place|mood` with `*` for "any". `findStory` picks the most specific match. Every story is a draft that
needs human review before release (FR-36).

## Regenerating the curriculum map

[CURRICULUM-MAP.md](CURRICULUM-MAP.md) is generated from `src/content` by
[`docs/tools/curriculum-map.ts`](tools/curriculum-map.ts): one table per section (week, title, kind, word, strands,
activity type of each of the six lessons) plus a per-division count of activity types. From the repo root:

```bash
npx tsx docs/tools/curriculum-map.ts > docs/CURRICULUM-MAP.md
```
