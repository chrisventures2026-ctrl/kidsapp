/**
 * The whole learning path: 3 divisions · 8 sections · 96 weeks (CURRICULUM §10).
 * Week titles and words are the content team's draft. Weeks without authored lessons have
 * `lessons: []` and show as fog on the path map.
 */
import type { Division, DivisionId, Lesson, Section, SectionId, Strand, Week, WeekKind } from '../contracts.js';
import w01 from './sprouts/w01.js';
import w02 from './sprouts/w02.js';
import w03 from './sprouts/w03.js';
import w04 from './sprouts/w04.js';
import w05 from './sprouts/w05.js';
import w06 from './sprouts/w06.js';
import w07 from './sprouts/w07.js';
import w08 from './sprouts/w08.js';
import w09 from './sprouts/w09.js';
import w10 from './sprouts/w10.js';
import w11 from './sprouts/w11.js';
import w12 from './sprouts/w12.js';
import w13 from './sprouts/w13.js';
import w14 from './sprouts/w14.js';
import w15 from './sprouts/w15.js';
import w16 from './sprouts/w16.js';
import w17 from './sprouts/w17.js';
import w18 from './sprouts/w18.js';
import w19 from './sprouts/w19.js';
import w20 from './sprouts/w20.js';
import w21 from './sprouts/w21.js';
import w22 from './sprouts/w22.js';
import w23 from './sprouts/w23.js';
import w24 from './sprouts/w24.js';
import { AI_LINKS } from './aiLinks.js';
import { WEEK_GOALS } from './weekGoals.js';
import { AUTHORED_B1 } from './builders/b1.js';
import { AUTHORED_B2 } from './builders/b2.js';
import { AUTHORED_B3 } from './builders/b3.js';
import { AUTHORED_L1 } from './labs/l1.js';
import { AUTHORED_L2 } from './labs/l2.js';
import { AUTHORED_L3 } from './labs/l3.js';

/** Authored lessons by week id. Every entry has exactly 6 lessons (enforced by `sixLessons`). */
const AUTHORED: Record<string, Lesson[]> = {
  ...AUTHORED_B1,
  ...AUTHORED_B2,
  ...AUTHORED_B3,
  ...AUTHORED_L1,
  ...AUTHORED_L2,
  ...AUTHORED_L3,
  'sprouts-w01': w01,
  'sprouts-w02': w02,
  'sprouts-w03': w03,
  'sprouts-w04': w04,
  'sprouts-w05': w05,
  'sprouts-w06': w06,
  'sprouts-w07': w07,
  'sprouts-w08': w08,
  'sprouts-w09': w09,
  'sprouts-w10': w10,
  'sprouts-w11': w11,
  'sprouts-w12': w12,
  'sprouts-w13': w13,
  'sprouts-w14': w14,
  'sprouts-w15': w15,
  'sprouts-w16': w16,
  'sprouts-w17': w17,
  'sprouts-w18': w18,
  'sprouts-w19': w19,
  'sprouts-w20': w20,
  'sprouts-w21': w21,
  'sprouts-w22': w22,
  'sprouts-w23': w23,
  'sprouts-w24': w24,
};

const ALL: Strand[] = ['C', 'D', 'L', 'M'];

/** [number, title, kind, strands ('All' = C D L M), word | null, bigIdea] */
type Row = [number, string, WeekKind, Strand[] | 'All', W | null, string];
/** [text, picture, child-friendly meaning] */
type W = [string, string, string];

const SECTIONS: { id: SectionId; division: DivisionId; title: string; ages: string; rows: Row[] }[] = [
  {
    id: 'S1', division: 'sprouts', title: 'Little Sprouts', ages: '3–4',
    rows: [
      [1, 'Meet Pip', 'warmup', ['M'], ['Robot', 'robot', 'A machine people built that follows steps.'], 'A robot is a machine people built; it follows steps'],
      [2, 'Pip’s senses', 'warmup', ['D'], ['Sensor', 'camera', 'A part that helps a machine notice things.'], 'Pip “sees” with a camera, much like our eyes'],
      [3, 'Follow the arrow', 'regular', ['C'], ['Rule', 'arrow-right', 'A rule tells you what to do.'], 'One arrow moves Pip one step'],
      [4, 'First, next, last', 'regular', ['C'], ['Step', 'foot', 'One small move, or one part of a job.'], 'Steps happen in order; fix the wrong step'],
      [5, 'Same or different?', 'regular', ['D'], ['Pattern', 'pattern', 'Something that happens again and again.'], 'Sort things by colour into two baskets'],
      [6, 'Sort by shape', 'regular', ['D'], ['Sort', 'basket', 'Put things that go together in a group.'], 'Sort the same things a different way'],
      [7, 'Teach Pip apples', 'regular', ['D'], ['Example', 'red-apple', 'One thing that shows what a group is like.'], 'Pip learns from the examples we show it'],
      [8, 'Pip can be wrong', 'regular', ['M'], ['Guess', 'question', 'An answer when you are not sure.'], 'The tomato fools Pip; computers can be wrong'],
      [9, 'Pick a story card', 'regular', ['L'], ['Prompt', 'book', 'Words or cards that ask a computer for something.'], 'Picking cards changes the story'],
      [10, 'Ask a grown-up', 'regular', ['M'], ['Safe', 'heart', 'Okay and looked after.'], 'When a screen asks something strange, ask a grown-up'],
      [11, 'Pip’s apple path', 'project', ['C', 'D'], null, 'Program Pip’s arrows to the apple basket'],
      [12, 'Checkpoint week', 'checkpoint', 'All', null, 'Review games, 3-picture checkpoint, practice pockets'],
    ],
  },
  {
    id: 'S2', division: 'sprouts', title: 'Big Sprouts', ages: '5–6',
    rows: [
      [13, 'Code with arrows', 'regular', ['C'], ['Code', 'arrow-right', 'Steps a computer can follow.'], 'A list of arrows is a little program'],
      [14, 'Repeat it!', 'regular', ['C'], ['Loop', 'repeat', 'Doing the same steps again.'], 'Repeat ×2/×3 saves steps'],
      [15, 'Brushing-teeth robot', 'regular', ['C'], ['Algorithm', 'toothbrush', 'A list of steps to do a job.'], 'Everyday jobs are step lists'],
      [16, 'Count the weather', 'regular', ['D'], ['Data', 'chart', 'Things we count or notice and keep.'], 'Count and chart; find the most common'],
      [17, 'Teach Pip two kinds', 'regular', ['D'], ['Training', 'fish', 'Showing a computer lots of examples.'], 'Cat vs fish: more varied examples teach better'],
      [18, 'Red apples only', 'regular', ['D'], ['Bias', 'green-apple', 'When missing examples make unfair mistakes.'], 'The apple bias lab: missing examples cause mistakes'],
      [19, 'Sure is not right', 'regular', ['M'], ['Clue', 'magnifier', 'Something that helps you find the answer.'], 'Pip is sure about the tomato and still wrong; what clue could help?'],
      [20, '4-card story recipe', 'regular', ['L'], ['Prompt', 'book', 'Cards that tell the computer what story you want.'], 'Who + action + place + mood makes a story'],
      [21, 'The Silliness dial', 'regular', ['L'], ['Surprise', 'silly', 'Something you did not expect.'], 'The dial makes unusual words more likely (pictures only)'],
      [22, 'Teach Pip fairly', 'project', ['D', 'M'], null, 'Fix an unfair basket and tell the story of it'],
      [23, 'Peek at Builders', 'bridge', ['C'], ['If', 'umbrella', 'If tells you when to do something.'], '“If it rains, take an umbrella”: a first IF'],
      [24, 'Sprouts graduation', 'graduation', 'All', null, 'Teach Pip apples fairly, then program Pip’s path to the basket. Final checkpoint and ceremony'],
    ],
  },
  {
    id: 'B1', division: 'builders', title: 'Starter Builders', ages: '6–7',
    rows: [
      [1, 'Welcome to the workshop', 'warmup', ['C'], ['Block', 'block', 'One instruction you can drag into a program.'], 'Drag blocks; review arrows and loops'],
      [2, 'Bugs are normal', 'warmup', ['C'], ['Debug', 'bug', 'Find and fix a mistake in a program.'], 'Finding and fixing mistakes is the job'],
      [3, 'Turn left, turn right', 'regular', ['C'], ['Sequence', 'turn-right', 'Steps in the right order.'], 'Turns depend on which way Pip faces'],
      [4, 'If there’s a wall', 'regular', ['C'], ['Condition', 'question', 'Something that can be true or not true.'], 'IF/ELSE lets Pip choose (traffic-light scenario)'],
      [5, 'Loops save steps', 'regular', ['C'], ['Loop', 'loop', 'Repeat some steps a number of times.'], 'Repeat up to ×5'],
      [6, 'Sandwich robot', 'regular', ['C'], ['Algorithm', 'sandwich', 'Exact steps that solve a problem.'], 'Write exact steps; Pip follows them literally'],
      [7, 'How sure is Pip?', 'regular', ['D'], ['Confidence', 'chart', 'How sure a computer is about its guess.'], 'The confidence % bar'],
      [8, 'Tricky test items', 'regular', ['D'], ['Edge case', 'penguin', 'An unusual example that is easy to get wrong.'], 'Red ball, tomato, penguin'],
      [9, 'Real or AI-made?', 'regular', ['M'], ['AI-made', 'computer', 'Made by a computer program, not a person.'], 'Some pictures are made by computers; look for clues'],
      [10, 'Prompts are instructions', 'regular', ['L'], ['Prompt', 'speech', 'Instructions you give to an AI.'], 'Clear cards get better answers than vague cards'],
      [11, 'Pip’s safe road', 'project', ['C', 'D'], null, 'Sense, think, act: one sensor plus one IF rule'],
      [12, 'Checkpoint week', 'checkpoint', 'All', null, 'Review, 5-question checkpoint, practice pockets'],
    ],
  },
  {
    id: 'B2', division: 'builders', title: 'Maker Builders', ages: '7–9',
    rows: [
      [13, 'Debug detective', 'regular', ['C'], ['Bug', 'bug', 'A mistake in a program.'], 'Multi-step debugging in blocks'],
      [14, 'Peek at the code', 'regular', ['C'], ['Code', 'computer', 'Instructions written for a computer.'], 'Block-to-code preview (Python-style, read-only)'],
      [15, 'Write a clear prompt', 'regular', ['L'], ['Instruction', 'list', 'Words that tell someone exactly what to do.'], 'Build a card prompt that gets the answer you need'],
      [16, 'Check the answer', 'regular', ['L'], ['Check', 'check', 'Make sure something is true.'], 'A fluent answer can still be made up; check the fact card'],
      [17, 'Spin and guess', 'regular', ['D'], ['Probability', 'question', 'How likely something is to happen.'], 'Guess, then spin; tallies settle over many spins'],
      [18, 'Lemonade stand', 'regular', ['D'], ['Prediction', 'lemon', 'A careful guess about what will happen.'], 'A trend line predicts cups sold from temperature'],
      [19, 'Maze on paper', 'regular', ['C'], ['Plan', 'map', 'Deciding the steps before you start.'], 'Solve the maze by hand and write the steps first'],
      [20, 'Maze solver 1', 'regular', ['C'], ['Path', 'map', 'The way from start to finish.'], 'Program a block maze bot: moves and turns'],
      [21, 'Maze solver 2', 'regular', ['C'], ['Strategy', 'idea', 'A plan that works again and again.'], 'The wall-follow rule with IF and loops'],
      [22, 'Pip’s helper', 'regular', ['C', 'M'], ['Compare', 'magnifier', 'Look at two things to see how they differ.'], 'Compare your program with Pip’s automatic path finder, and spot when the helper picks a worse route'],
      [23, 'Fix my buggy maze bot', 'project', ['C'], null, 'Find and fix 2 planted bugs'],
      [24, 'Checkpoint week', 'checkpoint', 'All', null, 'Review, 5-question checkpoint, practice pockets'],
    ],
  },
  {
    id: 'B3', division: 'builders', title: 'Senior Builders', ages: '9–10',
    rows: [
      [25, 'Blocks and Python', 'regular', ['C'], ['Python', 'computer', 'A language people use to write code.'], 'The same program as blocks and as Python (read-only)'],
      [26, 'Boxes for numbers', 'regular', ['C'], ['Variable', 'box', 'A named box that stores a value.'], 'Variables store values'],
      [27, 'Train a model', 'regular', ['D'], ['Model', 'brain', 'What a computer builds from its examples.'], 'Two classes, guided collection by camera or drawing'],
      [28, 'The unfair model', 'regular', ['D'], ['Bias', 'green-apple', 'When unbalanced examples make unfair results.'], 'Unbalanced classes make an unfair model; rebalance it'],
      [29, 'Next-word machine', 'regular', ['L'], ['Next word', 'speech', 'The word a chatbot picks to come next.'], 'Chatbots pick likely next words; a dial with named stops'],
      [30, 'Survey and chart', 'regular', ['D'], ['Survey', 'list', 'Asking many people the same question.'], 'Collect, then draw bar and picture charts'],
      [31, 'Is this chart fair?', 'regular', ['D'], ['Sample', 'chart', 'The group you collected data from.'], 'Small samples and picture tricks'],
      [32, 'Fair or unfair?', 'regular', ['M'], ['Fair', 'friends', 'Treating everyone in the right way.'], 'Sort fairness cards and pick a side'],
      [33, 'What’s mine?', 'regular', ['M'], ['Privacy', 'key', 'Keeping your own information to yourself.'], 'Things that are private and why'],
      [34, 'Reuse your code', 'regular', ['C'], ['Function', 'gear', 'A named set of steps you can use again.'], 'Functions save repeating yourself'],
      [35, 'Peek at Labs', 'bridge', ['C'], ['Edit', 'pencil', 'Change something that is already there.'], 'Change one line of Python and watch the blocks update'],
      [36, 'Builders graduation', 'graduation', 'All', null, 'Build a maze Pip solves, train Pip to sort the treasure, and explain one way the sorting could be unfair. Final checkpoint and ceremony'],
    ],
  },
  {
    id: 'L1', division: 'labs', title: 'Lab Starter', ages: '11–12',
    rows: [
      [1, 'Welcome to the lab', 'warmup', ['C'], ['Program', 'computer', 'A set of instructions a computer runs.'], 'Lab tools, the editor, review of Builders'],
      [2, 'Debug like an engineer', 'warmup', ['C'], ['Debugger', 'magnifier', 'A tool that runs code one line at a time.'], 'Step through code line by line'],
      [3, 'Edit the Python', 'regular', ['C'], ['Syntax', 'abc', 'The spelling and grammar rules of code.'], 'Edit either side; blocks and Python stay in sync'],
      [4, 'Functions with inputs', 'regular', ['C'], ['Parameter', 'gear', 'A value you pass into a function.'], 'Functions that take values'],
      [5, 'Three classes', 'regular', ['D'], ['Class', 'tag', 'One of the groups a model sorts into.'], 'Train a 3–4-class model'],
      [6, 'How good is it?', 'regular', ['D'], ['Accuracy', 'check', 'How often a model is right.'], 'Accuracy and the confusion matrix'],
      [7, 'Balance your data', 'regular', ['D'], ['Dataset', 'data', 'All the examples a model learns from.'], 'Balance classes yourself'],
      [8, 'Tokens', 'regular', ['L'], ['Token', 'abc', 'A small piece of text a model reads.'], 'Text is split into tokens'],
      [9, 'Temperature', 'regular', ['L'], ['Temperature', 'fire', 'A setting that makes answers more or less random.'], 'The raw temperature value and its effect'],
      [10, 'Better prompts', 'regular', ['L'], ['Context', 'book', 'Extra information that shapes an answer.'], 'Compare prompts in the sandbox; context changes answers'],
      [11, 'My sorting machine', 'project', ['C', 'D'], null, 'Train a 3-class model and write Python that acts on its guess'],
      [12, 'Checkpoint week', 'checkpoint', 'All', null, 'Review, 6–8-question checkpoint, practice pockets'],
    ],
  },
  {
    id: 'L2', division: 'labs', title: 'Lab Maker', ages: '12–14',
    rows: [
      [13, 'Lists and loops', 'regular', ['C'], ['List', 'list', 'An ordered collection of values.'], 'Work through collections of values'],
      [14, 'Build a small game', 'regular', ['C'], ['Event', 'bell', 'Something that happens, like a tap or key press.'], 'Programs that react to taps and keys'],
      [15, 'Three bugs, no hints', 'regular', ['C'], ['Test', 'check', 'Code that checks other code works.'], 'Write tests, then fix 2–3 bugs'],
      [16, 'Survey data', 'regular', ['D'], ['Average', 'numbers', 'A single number that sums up many.'], 'Mean vs median'],
      [17, 'Line and scatter', 'regular', ['D'], ['Correlation', 'chart', 'When two measures change together.'], 'Patterns between two measures'],
      [18, 'Spot the trick', 'regular', ['D'], ['Axis', 'chart', 'The scale along the side of a chart.'], 'Cut-off axes, cherry-picked ranges, tiny samples'],
      [19, 'Made-up answers', 'regular', ['L'], ['Hallucination', 'cross', 'A confident answer that is not true.'], 'Fluent is not true; check against fact cards'],
      [20, 'Prompts for research', 'regular', ['L'], ['Source', 'books', 'Where a piece of information comes from.'], 'Ask for sources, then check them'],
      [21, 'Real or AI? A closer look', 'regular', ['M'], ['Synthetic', 'computer', 'Made by a computer to look real.'], 'Clues in labelled AI-made images (never real people)'],
      [22, 'Who is responsible?', 'regular', ['M'], ['Responsibility', 'hands', 'Being the one who answers for a choice.'], 'Write a short argument and weigh trade-offs'],
      [23, 'Data detective report', 'project', ['D', 'M'], null, 'Find and fix a misleading chart and explain it'],
      [24, 'Checkpoint week', 'checkpoint', 'All', null, 'Review, checkpoint, practice pockets'],
    ],
  },
  {
    id: 'L3', division: 'labs', title: 'Lab Pro', ages: '13–15',
    rows: [
      [25, 'Plan a project', 'regular', ['C'], ['Requirement', 'list', 'Something your project must do.'], 'Decide what your project must do'],
      [26, 'Model cards', 'regular', ['D'], ['Model card', 'tag', 'A note on what a model can and can’t do.'], 'Write down what your model can and can’t do'],
      [27, 'Fairness audit', 'regular', ['D', 'M'], ['Fairness', 'friends', 'Working equally well for every group.'], 'Test your model on every group of examples'],
      [28, 'Judge the answers', 'regular', ['L'], ['Evaluation', 'check', 'Scoring answers against a checklist.'], 'Score sandbox answers against a checklist'],
      [29, 'AI and jobs', 'regular', ['M'], ['Automation', 'gear', 'Machines doing tasks people used to do.'], 'What AI changes in work, and what it doesn’t'],
      [30, 'Privacy by design', 'regular', ['M'], ['Personal data', 'key', 'Information about a real person.'], 'Build projects that collect nothing they don’t need'],
      [31, 'Rules for AI', 'regular', ['M'], ['Regulation', 'books', 'Laws and rules set for everyone.'], 'Why there are laws for AI, in plain words'],
      [32, 'Capstone 1: build', 'project', 'All', ['Prototype', 'build', 'A first working version.'], 'Build the first version'],
      [33, 'Capstone 2: test with someone', 'project', 'All', ['Feedback', 'speech', 'What people tell you after trying it.'], 'Show it to a friend or family member in person (offline)'],
      [34, 'Capstone 3: fix and reflect', 'project', 'All', ['Iterate', 'repeat', 'Improve something step by step.'], 'Improve it and write what changed'],
      [35, 'Your portfolio', 'regular', 'All', ['Portfolio', 'books', 'A collection of your best work.'], 'Export the Lab Log and projects as a file'],
      [36, 'Labs graduation', 'graduation', 'All', null, 'Present the capstone; final checkpoint and certificate'],
    ],
  },
];

const DIVISIONS: { id: DivisionId; title: string; ages: string }[] = [
  { id: 'sprouts', title: 'Pip Sprouts', ages: '3–6' },
  { id: 'builders', title: 'Pip Builders', ages: '6–10' },
  { id: 'labs', title: 'Pip Labs', ages: '11–15' },
];

export const weekId = (division: DivisionId, n: number) => `${division}-w${String(n).padStart(2, '0')}`;

function toWeek(division: DivisionId, section: SectionId, [n, title, kind, strands, word, bigIdea]: Row): Week {
  const id = weekId(division, n);
  return {
    id,
    division,
    section,
    number: n,
    title,
    kind,
    strands: strands === 'All' ? [...ALL] : strands,
    bigIdea,
    aiLink: AI_LINKS[id],
    goal: WEEK_GOALS[id],
    word: word ? { text: word[0], picture: word[1], meaning: word[2] } : null,
    lessons: AUTHORED[id] ?? [],
  };
}

export const divisions: Division[] = DIVISIONS.map((d) => ({
  ...d,
  sections: SECTIONS.filter((s) => s.division === d.id).map(
    (s): Section => ({
      id: s.id,
      division: s.division,
      title: s.title,
      suggestedAges: s.ages,
      weeks: s.rows.map((r) => toWeek(s.division, s.id, r)),
    }),
  ),
}));

export const allWeeks: Week[] = divisions.flatMap((d) => d.sections.flatMap((s) => s.weeks));
