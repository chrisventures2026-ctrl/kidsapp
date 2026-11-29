/** Builders week 27 · Train a model · Strand D · Word: Model.
 *  Big idea: two classes, guided collection; the model is built from examples (k-nearest, k = 3).
 *  Feature vectors: stripy lessons use [roundness, stripes, size]; land/sea uses [legs, fins, size]. All 0–10. */
import { c, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({ ...c(id, label, picture), classId, features });

export default sixLessons('builders-w27', {
  word: {
    title: 'Model',
    host: 'logic',
    intro: 'Here is a new word: model. A model is what a computer builds from its examples.',
    activity: { type: 'wordCard', word: 'Model', picture: 'brain', sentence: 'A model is what a computer builds from its examples.' },
    celebrate: 'You learned a data word!',
  },
  watch: {
    title: 'How models learn',
    host: 'pip',
    intro: 'Watch the four steps to train a model. Then you will do it yourself.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'basket', say: 'Step 1: pick two groups, like stripy animals and not-stripy animals.' },
        { picture: 'camera', say: 'Step 2: collect examples for each group. A drawing or a photo works.' },
        { picture: 'gear', say: 'Step 3: train. The computer finds a pattern in the examples, like how stripy each one is.' },
        { picture: 'magnifier', say: 'Step 4: test it with a new example it has never seen.' },
        { picture: 'check', say: 'The model compares the new one with the most similar examples. That is its guess.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Stripy or not?',
    host: 'pip',
    intro: 'Put at least 3 examples in each basket. Then train me and test me on new animals.',
    activity: {
      type: 'trainModel',
      prompt: 'Add 3 examples to each basket, then train and test.',
      classes: [c('stripy', 'Stripy', 'zebra'), c('plain', 'Not stripy', 'pig')],
      pool: [
        ex('tiger', 'Tiger', 'stripy', [3, 9, 7]),
        ex('zebra', 'Zebra', 'stripy', [2, 9, 8]),
        ex('bee', 'Bee', 'stripy', [5, 8, 1]),
        ex('tropical-fish', 'Stripy fish', 'stripy', [4, 7, 2]),
        ex('pig', 'Pig', 'plain', [7, 0, 6]),
        ex('frog', 'Frog', 'plain', [6, 1, 2]),
        ex('sheep', 'Sheep', 'plain', [7, 1, 6]),
        ex('penguin', 'Penguin', 'plain', [5, 1, 4]),
      ],
      tests: [
        ex('test-mouse', 'Mouse', 'plain', [6, 0, 1], 'mouse'),
        ex('test-zebra', 'New zebra', 'stripy', [2, 8, 9], 'zebra'),
        ex('test-ladybug', 'Ladybird', 'plain', [9, 0, 1], 'ladybug'),
      ],
      minPerClass: 3,
      explain: 'The model found a pattern in your examples: lots of stripes means stripy. It guesses from the 3 most similar examples.',
    },
    celebrate: 'You trained your first model!',
  },
  fix: {
    title: 'Wrong basket',
    host: 'pip',
    intro: 'Oops, one of my examples is in the wrong basket. A wrong label teaches a wrong pattern.',
    activity: {
      type: 'tapChoice',
      prompt: 'These are in the Stripy basket. Tap the one in the wrong basket.',
      choices: [c('tiger', 'Tiger'), c('zebra', 'Zebra'), c('pig', 'Pig'), c('bee', 'Bee')],
      correct: ['pig'],
      explain: 'A pig has no stripes. Moving it to Not stripy keeps the examples honest.',
    },
    celebrate: 'You checked the labels carefully!',
  },
  project: {
    title: 'Land or sea?',
    host: 'duck',
    intro: 'Let’s train a new model. Does an animal live on land or in the sea?',
    activity: {
      type: 'trainModel',
      prompt: 'Add 3 land and 3 sea animals. Train, then test.',
      classes: [c('land', 'Land', 'tree'), c('sea', 'Sea', 'sea')],
      pool: [
        ex('fish', 'Fish', 'sea', [0, 9, 2]),
        ex('whale', 'Whale', 'sea', [0, 8, 10]),
        ex('shark', 'Shark', 'sea', [0, 9, 8]),
        ex('tropical-fish', 'Small fish', 'sea', [0, 9, 1]),
        ex('dog', 'Dog', 'land', [4, 0, 4]),
        ex('cow', 'Cow', 'land', [4, 0, 8]),
        ex('rabbit', 'Rabbit', 'land', [4, 0, 2]),
        ex('horse', 'Horse', 'land', [4, 0, 9]),
      ],
      tests: [
        ex('test-whale', 'New whale', 'sea', [0, 9, 9], 'whale'),
        ex('test-cat', 'Cat', 'land', [4, 0, 3], 'cat'),
        ex('test-pig', 'Pig', 'land', [4, 0, 6], 'pig'),
      ],
      minPerClass: 3,
      explain: 'Legs and fins were the useful clues. The model looked for examples most like each new animal.',
    },
    celebrate: 'You built a model from your own examples!',
  },
  unplugged: {
    title: 'Be the model',
    host: 'logic',
    intro: 'Let’s be a model with real things!',
    activity: {
      type: 'talkCard',
      activity: 'Make two piles of things at home, like soft and hard. A grown-up hands you a new thing. Which pile is it most like?',
      picture: 'basket',
      question: 'How did you decide which pile the new thing goes in?',
      tip: 'Comparing a new thing with the most similar examples is just what the model does. It is a pattern, not thinking.',
    },
    celebrate: 'You talked together!',
  },
});
