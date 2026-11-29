/** Labs week 26 · L3 Lab Pro · Model cards · strand D · word "Model card".
 *  Train a fruit sorter, read its confusion matrix, then write down what it can and can't do. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

type Ex = Choice & { classId: string; features: number[] };
/** features: [yellowness 0–1, length 0–1] */
const ex = (id: string, label: string, picture: string, classId: string, features: number[]): Ex => ({ ...c(id, label, picture), classId, features });

export default sixLessons('labs-w26', {
  word: {
    title: 'Word: model card',
    host: 'logic',
    intro: 'Every model has limits. A model card is a short, honest note that says what a model was trained on, what it does well, and where it slips. People who use your model read it before they trust it.',
    activity: {
      type: 'wordCard',
      word: 'Model card',
      picture: 'tag',
      sentence: 'The model card said: “Sorts apples, bananas and lemons from photos. Often mixes up short bananas and lemons.”',
    },
    celebrate: 'You added “model card” to your Word Book.',
  },
  watch: {
    title: 'Logic reads a matrix',
    host: 'logic',
    intro: 'I trained a fruit sorter and tested it on photos it never saw. Watch how I turn the results into a model card.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'banana', say: 'Trained on 12 photos: 4 apples, 4 bananas, 4 lemons. Tested on 6 new ones.' },
        { picture: 'chart', say: 'The confusion matrix shows each true class in a row and each guess in a column.' },
        { picture: 'check', say: 'Apples land on the diagonal every time. That row is strong.' },
        { picture: 'lemon', say: 'One short banana was guessed as a lemon. The two share colour, and the model only knows colour and length.' },
        { picture: 'tag', say: 'So my card says: good with apples, mixes short bananas and lemons, never tested on other fruit.' },
      ],
    },
    celebrate: 'You saw how test results become honest notes.',
  },
  try: {
    title: 'Train and read',
    host: 'logic',
    intro: 'Train a three-class fruit sorter with at least three examples of each fruit. Then test it and study the confusion matrix. Look for the cells off the diagonal: those are what your model card must mention.',
    activity: {
      type: 'trainModel',
      prompt: 'Train apples, bananas and lemons, then test. Which fruits does the model mix up?',
      classes: [c('apple', 'Apple', 'red-apple'), c('banana', 'Banana'), c('lemon', 'Lemon')],
      minPerClass: 3,
      showMatrix: true,
      pool: [
        ex('apple-1', 'Red apple', 'red-apple', 'apple', [0.1, 0.3]),
        ex('apple-2', 'Green apple', 'green-apple', 'apple', [0.3, 0.3]),
        ex('apple-3', 'Dark red apple', 'red-apple', 'apple', [0.05, 0.28]),
        ex('apple-4', 'Pale green apple', 'green-apple', 'apple', [0.35, 0.32]),
        ex('banana-1', 'Long banana', 'banana', 'banana', [0.9, 0.95]),
        ex('banana-2', 'Curved banana', 'banana', 'banana', [0.85, 0.9]),
        ex('banana-3', 'Ripe banana', 'banana', 'banana', [0.95, 0.85]),
        ex('banana-4', 'Green-tipped banana', 'banana', 'banana', [0.75, 0.9]),
        ex('lemon-1', 'Round lemon', 'lemon', 'lemon', [0.95, 0.4]),
        ex('lemon-2', 'Pointy lemon', 'lemon', 'lemon', [0.9, 0.5]),
        ex('lemon-3', 'Small lemon', 'lemon', 'lemon', [0.92, 0.38]),
        ex('lemon-4', 'Big lemon', 'lemon', 'lemon', [0.88, 0.48]),
      ],
      tests: [
        ex('t-apple-1', 'Test: red apple', 'red-apple', 'apple', [0.12, 0.3]),
        ex('t-apple-2', 'Test: yellowish apple', 'green-apple', 'apple', [0.6, 0.35]),
        ex('t-banana-1', 'Test: long banana', 'banana', 'banana', [0.88, 0.92]),
        ex('t-banana-2', 'Test: short banana', 'banana', 'banana', [0.9, 0.58]),
        ex('t-lemon-1', 'Test: lemon', 'lemon', 'lemon', [0.93, 0.42]),
        ex('t-lemon-2', 'Test: long lemon', 'lemon', 'lemon', [0.9, 0.55]),
      ],
      explain: 'The model only knows colour and length, so fruits that share both get mixed up. That is a limit to write down, not something to hide.',
    },
    celebrate: 'You trained a model and read its matrix carefully.',
  },
  fix: {
    title: 'Fix Pip’s card',
    host: 'logic',
    intro: 'Pip wrote a model card for the same sorter, and some lines claim more than the tests showed. Tap every line that overclaims.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which lines on Pip’s card claim more than the tests showed?',
      choices: [
        c('all-fruit', 'Works on any fruit', 'cross'),
        c('trained', 'Trained on 12 photos', 'data'),
        c('mixes', 'Mixes short bananas, lemons', 'banana'),
        c('never', 'Never makes mistakes', 'cross'),
        c('tested', 'Tested on 6 new photos', 'check'),
        c('any-light', 'Works in any lighting', 'lamp'),
      ],
      correct: ['all-fruit', 'never', 'any-light'],
      explain: 'The model was only tested on three fruits, in one kind of light, and it did make a mistake. A card can only claim what was tested.',
    },
    celebrate: 'You kept the model card honest.',
  },
  project: {
    title: 'Write a model card',
    host: 'logic',
    intro: 'Write the model card for the sorter you trained in Try it. Use your own test results, not a guess. It goes into your Lab Log.',
    activity: {
      type: 'writeUp',
      prompt: 'Your model card. Be specific and honest about the limits.',
      fields: [
        { id: 'purpose', label: 'What does the model sort?', placeholder: 'e.g. Photos of apples, bananas and lemons', minChars: 15 },
        { id: 'data', label: 'What was it trained on? How many of each?', placeholder: 'e.g. 4 apples, 3 bananas, 4 lemons', minChars: 15 },
        { id: 'good', label: 'What does it get right in your tests?', placeholder: 'e.g. Every apple test was correct', minChars: 15 },
        { id: 'limits', label: 'What does it get wrong, and why might that be?', placeholder: 'e.g. A short banana looked like a lemon', minChars: 20 },
        { id: 'not-for', label: 'What should nobody use it for?', placeholder: 'e.g. Fruit it never saw, or checking if fruit is safe to eat', minChars: 15 },
      ],
      checklist: [
        'Numbers come from your own test results',
        'At least one real limit is written down',
        'It says what the model was never tested on',
        'No claim says “always” or “never makes mistakes”',
      ],
      explain: 'A model card lets someone decide whether your model fits their job. The limits section is the most useful part.',
    },
    celebrate: 'You wrote a clear, honest model card.',
  },
  unplugged: {
    title: 'Real-world labels',
    host: 'duck',
    intro: 'Real products have cards and labels too. Go looking for one.',
    activity: {
      type: 'talkCard',
      activity: 'Find the instructions or label for something at home, like a gadget, a game box, or a tool. Look for what it says it can’t do or shouldn’t be used for.',
      picture: 'tag',
      question: 'Has a tool or app ever worked worse than you expected? What should its label have warned you about?',
      tip: 'Talk about why makers might leave limits off a label, and why honest limits build trust.',
    },
    celebrate: 'You spotted limits in the real world.',
  },
});
