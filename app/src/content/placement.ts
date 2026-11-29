/**
 * Placement checks (CURRICULUM §6). The check only suggests; a grown-up confirms.
 * Each item's `targetWeekId` is the stop a child is ready for when they pass that item's group
 * (screens/Placement.tsx suggestFromPlacement walks groups in path order, ≥ 75 % passed moves forward).
 * Use `placementItemsFor(age)` to get the set for one age range (ids are prefixed by age set):
 *
 *  5–6   place-s1-* → sprouts-w13 (S1 skills; missing most = back to S1) · place-s2-* → builders-w01 (S2 skills)
 *  7–8   place-78-*   → builders-w01 (Sprouts S2 skills) · builders-w13 (B1 skills: may move to B2)
 *  9–10  place-910-*  → builders-w13 (B1 skills; missing most = back to B1) · builders-w25 (B2 skills: may move to B3)
 *  11–12 place-1112-* → labs-w01 (Builders B3 skills) · labs-w13 (L1 skills: may move to L2)
 *  13–15 place-1315-* → labs-w13 (L1 skills: may move to L2) · labs-w25 (L2 skills: may move to L3)
 */
import type { AgeRange, PlacementItem } from '../contracts.js';
import { c } from './build.js';

export const placementItems: PlacementItem[] = [
  {
    id: 'place-s1-c-teeth',
    strand: 'C',
    targetWeekId: 'sprouts-w13',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps in order: first, next, last.',
      cards: [c('rinse', 'Rinse with water', 'cup'), c('paste', 'Put on toothpaste', 'toothpaste'), c('brush', 'Brush your teeth', 'toothbrush')],
      correctOrder: ['paste', 'brush', 'rinse'],
      explain: 'First toothpaste, next brush, last rinse.',
    },
  },
  {
    id: 'place-s1-d-colour',
    strand: 'D',
    targetWeekId: 'sprouts-w13',
    activity: {
      type: 'sort',
      prompt: 'Is it red or green?',
      items: [
        { ...c('strawberry', 'Strawberry'), basket: 'red' },
        { ...c('frog', 'Green frog'), basket: 'green' },
        { ...c('red-ball', 'Red ball'), basket: 'red' },
        { ...c('leaf', 'Green leaf'), basket: 'green' },
      ],
      baskets: [c('red', 'Red basket'), c('green', 'Green basket')],
      feature: 'colour',
    },
  },
  {
    id: 'place-s1-m-sensor',
    strand: 'M',
    targetWeekId: 'sprouts-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'What does Pip use to see?',
      choices: [c('ear', 'Ear'), c('camera', 'Camera'), c('shoe', 'Shoe')],
      correct: ['camera'],
      explain: 'Pip sees with a camera.',
    },
  },
  {
    id: 'place-s1-l-card',
    strand: 'L',
    targetWeekId: 'sprouts-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Bunny wants a beach story. Which card?',
      choices: [c('SPACE_STATION', 'Space', 'space'), c('SUNNY_BEACH', 'The beach', 'beach'), c('MAGIC_FOREST', 'The forest', 'forest')],
      correct: ['SUNNY_BEACH'],
      explain: 'The beach card makes a beach story.',
    },
  },
  {
    id: 'place-s2-c-repeat',
    strand: 'C',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'Which one means three steps right?',
      choices: [c('repeat-3', 'Repeat right three times', 'repeat'), c('one-right', 'One right arrow', 'arrow-right')],
      correct: ['repeat-3'],
      explain: 'Repeat three times does the same step three times.',
    },
  },
  {
    id: 'place-s2-d-most',
    strand: 'D',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'Sun 3 days, rain 1 day. Which was most?',
      choices: [c('sun', 'Sunny days'), c('rain', 'Rainy days')],
      correct: ['sun'],
      explain: 'Three is more than one, so sunny days were the most.',
    },
  },
  {
    id: 'place-s2-m-sure',
    strand: 'M',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip is sure the tomato is an apple. Is Pip right?',
      choices: [c('right', 'Yes, Pip is right', 'thumbs-up'), c('wrong', 'No, Pip can be wrong', 'tomato')],
      correct: ['wrong'],
      explain: 'Being sure is not the same as being right.',
    },
  },
  {
    id: 'place-s2-c-if',
    strand: 'C',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'If it rains, what do you take?',
      choices: [c('umbrella', 'Umbrella'), c('kite', 'Kite'), c('ball', 'Ball')],
      correct: ['umbrella'],
      explain: 'If it rains, take an umbrella. That is an IF rule.',
    },
  },

  // ── 7–8 · Builders B1 entry (start builders-w01; may move to B2) ──
  {
    id: 'place-78-c-seed',
    strand: 'C',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'sequence',
      prompt: 'Help the robot plant a seed. Put the steps in order.',
      cards: [c('water', 'Water the seed', 'water'), c('dig', 'Dig a small hole', 'garden'), c('seed', 'Drop in the seed', 'seed')],
      correctOrder: ['dig', 'seed', 'water'],
      explain: 'First dig, next drop in the seed, last water it. Robots need the steps in order.',
    },
  },
  {
    id: 'place-78-d-fly',
    strand: 'D',
    targetWeekId: 'builders-w01',
    activity: {
      type: 'sort',
      prompt: 'Sort them: can it fly?',
      items: [
        { ...c('bird', 'Bird'), basket: 'fly' },
        { ...c('car', 'Car'), basket: 'ground' },
        { ...c('plane', 'Plane'), basket: 'fly' },
        { ...c('turtle', 'Turtle'), basket: 'ground' },
      ],
      baskets: [c('fly', 'Can fly', 'cloud'), c('ground', 'Stays on the ground', 'house')],
      feature: 'whether it can fly',
    },
  },
  {
    id: 'place-78-c-turn',
    strand: 'C',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip faces up, then turns right. Which way does Pip face now?',
      choices: [c('right', 'Right', 'arrow-right'), c('left', 'Left', 'arrow-left'), c('down', 'Down', 'arrow-down')],
      correct: ['right'],
      explain: 'Facing up, a right turn points Pip to the right. Turns depend on which way Pip faces.',
    },
  },
  {
    id: 'place-78-c-if',
    strand: 'C',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip’s rule: if a wall is ahead, turn. Else, step. A wall is ahead. What does Pip do?',
      choices: [c('turn', 'Turn', 'turn-right'), c('step', 'Step forward', 'arrow-up'), c('stop', 'Stop', 'stop')],
      correct: ['turn'],
      explain: 'The wall is there, so the IF part runs: Pip turns.',
    },
  },
  {
    id: 'place-78-d-edge',
    strand: 'D',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip learned that red, round things are apples. Which one could trick Pip?',
      choices: [c('red-ball', 'Red ball'), c('banana', 'Banana'), c('carrot', 'Carrot')],
      correct: ['red-ball'],
      explain: 'A red ball is red and round, like an apple. Tricky test items are called edge cases.',
    },
  },
  {
    id: 'place-78-l-clear',
    strand: 'L',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Which prompt card tells the computer more clearly what you want?',
      choices: [c('clear', 'Draw a red kite', 'kite'), c('vague', 'Draw something', 'question')],
      correct: ['clear'],
      explain: 'A clear prompt says exactly what you want, so the answer fits better.',
    },
  },

  // ── 9–10 · Builders B2 entry (start builders-w13; may move to B3 or back to B1) ──
  {
    id: 'place-910-c-turn',
    strand: 'C',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip faces right, then turns left. Which way does Pip face now?',
      choices: [c('up', 'Up', 'arrow-up'), c('down', 'Down', 'arrow-down'), c('left', 'Left', 'arrow-left')],
      correct: ['up'],
      explain: 'Facing right, a left turn points Pip up.',
    },
  },
  {
    id: 'place-910-d-sure',
    strand: 'D',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip says it is 90% sure the picture is a cat. What does that mean?',
      choices: [c('likely', 'Probably a cat, maybe not', 'thinking'), c('always', 'Definitely a cat', 'trophy')],
      correct: ['likely'],
      explain: 'Ninety percent sure means it is likely, not certain. Sure is not the same as right.',
    },
  },
  {
    id: 'place-910-m-real',
    strand: 'M',
    targetWeekId: 'builders-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'A picture looks like a real photo. Could a computer have made it?',
      choices: [c('yes', 'Yes, it could', 'computer'), c('no', 'No, never', 'cross')],
      correct: ['yes'],
      explain: 'Computers can make pictures that look real. Look for clues and ask where it came from.',
    },
  },
  {
    id: 'place-910-c-debug',
    strand: 'C',
    targetWeekId: 'builders-w25',
    activity: {
      type: 'sequence',
      prompt: 'Pip’s program stops early. Put the debugging steps in order.',
      cards: [c('fix', 'Change that block', 'wrench'), c('run', 'Run the program', 'play'), c('find', 'Find where it stops', 'magnifier')],
      correctOrder: ['run', 'find', 'fix'],
      explain: 'Run it, find where it stops, then change that block and run it again.',
    },
  },
  {
    id: 'place-910-l-check',
    strand: 'L',
    targetWeekId: 'builders-w25',
    activity: {
      type: 'tapChoice',
      prompt: 'A chatbot says spiders have six legs. What do you do?',
      choices: [c('check', 'Check the fact card', 'book'), c('trust', 'Believe it', 'thumbs-up')],
      correct: ['check'],
      explain: 'Spiders have eight legs. A fluent answer can still be made up, so check it.',
    },
  },
  {
    id: 'place-910-d-spin',
    strand: 'D',
    targetWeekId: 'builders-w25',
    activity: {
      type: 'tapChoice',
      prompt: 'A spinner is mostly sun with a little rain. You spin it many times. What comes up most?',
      choices: [c('sun', 'Sun', 'sunny'), c('rain', 'Rain', 'rainy'), c('even', 'Both the same', 'cloudy')],
      correct: ['sun'],
      explain: 'The bigger part comes up more often when you spin many times.',
    },
  },

  // ── 11–12 · Labs L1 entry (start labs-w01; may move to L2) ──
  {
    id: 'place-1112-c-var',
    strand: 'C',
    targetWeekId: 'labs-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'In Python: score = 3, then score = score + 2. What is score now?',
      choices: [c('five', '5', 'numbers'), c('three', '3', 'numbers'), c('thirty-two', '32', 'numbers')],
      correct: ['five'],
      explain: 'score starts at 3. score + 2 is 5, and that new value goes back into the box called score.',
    },
  },
  {
    id: 'place-1112-d-bias',
    strand: 'D',
    targetWeekId: 'labs-w01',
    activity: {
      type: 'tapChoice',
      prompt: 'A model learned from 50 cat photos and 5 dog photos. What is the problem?',
      choices: [c('unbalanced', 'Too few dog examples', 'dog'), c('fine', 'Nothing, it is fair', 'thumbs-up')],
      correct: ['unbalanced'],
      explain: 'Unbalanced classes make an unfair model. It needs more dog examples.',
    },
  },
  {
    id: 'place-1112-c-param',
    strand: 'C',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'def greet(name): print("Hi " + name). What does greet("Sam") show?',
      choices: [c('hi-sam', 'Hi Sam', 'speech'), c('hi-name', 'Hi name', 'tag'), c('sam', 'Sam', 'label')],
      correct: ['hi-sam'],
      explain: 'The parameter name takes the value "Sam", so the function prints Hi Sam.',
    },
  },
  {
    id: 'place-1112-d-acc',
    strand: 'D',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'A model got 8 of 10 test pictures right. What is its accuracy?',
      choices: [c('p80', '80%', 'chart'), c('p8', '8%', 'chart'), c('p10', '10%', 'chart')],
      correct: ['p80'],
      explain: 'Accuracy is right answers out of all tests: 8 out of 10 is 80%.',
    },
  },
  {
    id: 'place-1112-l-token',
    strand: 'L',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Before a chatbot works with text, it splits it into small pieces. What are the pieces called?',
      choices: [c('tokens', 'Tokens', 'blocks'), c('pixels', 'Pixels', 'camera'), c('files', 'Files', 'paper')],
      correct: ['tokens'],
      explain: 'Text is split into tokens: whole words or parts of words.',
    },
  },
  {
    id: 'place-1112-l-temp',
    strand: 'L',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'A low temperature setting makes a chatbot’s next words…',
      choices: [c('predictable', 'More predictable', 'calm'), c('surprising', 'More surprising', 'silly')],
      correct: ['predictable'],
      explain: 'Low temperature picks the most likely words; high temperature gives unusual words more chance.',
    },
  },

  // ── 13–15 · Labs entry (start labs-w01; may move to L2 or L3) ──
  {
    id: 'place-1315-c-return',
    strand: 'C',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'def area(w, h): return w * h. What does area(3, 4) return?',
      choices: [c('twelve', '12', 'numbers'), c('seven', '7', 'numbers'), c('thirty-four', '34', 'numbers')],
      correct: ['twelve'],
      explain: 'w is 3 and h is 4, so the function returns 3 × 4 = 12.',
    },
  },
  {
    id: 'place-1315-d-balance',
    strand: 'D',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'A 3-class model keeps guessing “cat”. The data has 200 cats, 20 dogs and 20 birds. Best first fix?',
      choices: [
        c('collect', 'Collect more dog and bird examples', 'dog'),
        c('longer', 'Train longer on the same data', 'clock'),
        c('tests', 'Remove the test pictures', 'cross'),
      ],
      correct: ['collect'],
      explain: 'The classes are unbalanced. Balancing the data helps the model learn every class.',
    },
  },
  {
    id: 'place-1315-l-context',
    strand: 'L',
    targetWeekId: 'labs-w13',
    activity: {
      type: 'tapChoice',
      prompt: 'Which prompt gives the chatbot the most useful context?',
      choices: [c('bare', 'Write a poem', 'pencil'), c('context', 'Write a 4-line poem about rain for a 10-year-old', 'rain')],
      correct: ['context'],
      explain: 'Saying the topic, length and reader gives context, and context changes the answer.',
    },
  },
  {
    id: 'place-1315-d-median',
    strand: 'D',
    targetWeekId: 'labs-w25',
    activity: {
      type: 'tapChoice',
      prompt: 'Weekly pocket money survey: 2, 3, 3, 4, 40. Which number describes a typical person best?',
      choices: [c('median', 'The median, 3', 'chart'), c('mean', 'The mean, 10.4', 'numbers')],
      correct: ['median'],
      explain: 'One big value pulls the mean up. The median stays in the middle, so it describes a typical person better here.',
    },
  },
  {
    id: 'place-1315-l-madeup',
    strand: 'L',
    targetWeekId: 'labs-w25',
    activity: {
      type: 'tapChoice',
      prompt: 'A chatbot confidently names a book you cannot find anywhere. What is the most likely explanation?',
      choices: [
        c('madeup', 'The title may be made up', 'question'),
        c('secret', 'The book is a secret', 'key'),
        c('sure', 'Confident answers are always true', 'trophy'),
      ],
      correct: ['madeup'],
      explain: 'Fluent is not the same as true. Chatbots can make up titles, so check a source.',
    },
  },
  {
    id: 'place-1315-m-resp',
    strand: 'M',
    targetWeekId: 'labs-w25',
    activity: {
      type: 'tapChoice',
      prompt: 'A school app’s AI marks some essays unfairly. Who is responsible for fixing it?',
      choices: [
        c('people', 'The people who build and run the app', 'friends'),
        c('ai', 'The AI itself', 'robot'),
        c('nobody', 'Nobody, it is just maths', 'numbers'),
      ],
      correct: ['people'],
      explain: 'People choose the data, build the tool and decide how it is used, so people are responsible.',
    },
  },
];

/** Placement item id prefixes per age range (see the header). 3–4 has no placement check. */
export const PLACEMENT_PREFIX: Record<AgeRange, string[]> = {
  '3-4': [],
  '5-6': ['place-s1-', 'place-s2-'],
  '7-8': ['place-78-'],
  '9-10': ['place-910-'],
  '11-12': ['place-1112-'],
  '13-15': ['place-1315-'],
};

/** The placement items offered for one age range, in authored order. */
export const placementItemsFor = (age: AgeRange): PlacementItem[] =>
  placementItems.filter((p) => PLACEMENT_PREFIX[age].some((pre) => p.id.startsWith(pre)));
