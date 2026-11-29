/** Builders week 28 · The unfair model · Strand D · Word: Bias.
 *  Big idea: unbalanced classes make an unfair model; rebalance it. Features [red, green, round], 0–10.
 *  With only one green apple, a new green apple's 3 nearest examples are mostly not-apples (lemon, leaf):
 *  adding green apples fixes it. */
import { c, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({ ...c(id, label, picture), classId, features });

const APPLES = [c('apple', 'Apple', 'red-apple'), c('not-apple', 'Not apple', 'box')];

export default sixLessons('builders-w28', {
  word: {
    title: 'Bias',
    host: 'logic',
    intro: 'Remember bias from Sprouts? Now we look closer. Bias is when unbalanced examples make unfair results.',
    activity: { type: 'wordCard', word: 'Bias', picture: 'green-apple', sentence: 'Bias is when unbalanced examples make unfair results.' },
    celebrate: 'You learned a data word!',
  },
  watch: {
    title: 'Too many red',
    host: 'logic',
    intro: 'Watch what happens when one kind of example is missing.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-apple', say: 'Pip’s apple basket has six red apples and only one green apple.' },
        { picture: 'green-apple', say: 'A new green apple arrives. Its most similar examples are a lemon and a leaf.' },
        { picture: 'thinking', say: 'The model says: not an apple. That is unfair to green apples.' },
        { picture: 'basket', say: 'Let’s add more green apples, so both kinds are balanced.' },
        { picture: 'check', say: 'Now the green apple is sorted as an apple. Balanced examples, fairer model.' },
      ],
    },
    celebrate: 'You spotted the missing examples!',
  },
  try: {
    title: 'Balance the basket',
    host: 'pip',
    intro: 'Train me with these apples and test me. Then balance the basket and test again.',
    activity: {
      type: 'trainModel',
      prompt: 'Train, test, then balance the apple kinds.',
      classes: APPLES,
      pool: [
        ex('red-1', 'Red apple', 'apple', [9, 1, 8], 'red-apple'),
        ex('red-2', 'Red apple', 'apple', [8, 2, 8], 'red-apple'),
        ex('red-3', 'Red apple', 'apple', [9, 2, 7], 'red-apple'),
        ex('red-4', 'Red apple', 'apple', [8, 1, 9], 'red-apple'),
        ex('green-1', 'Green apple', 'apple', [1, 9, 8], 'green-apple'),
        ex('green-2', 'Green apple', 'apple', [2, 8, 8], 'green-apple'),
        ex('green-3', 'Green apple', 'apple', [1, 8, 9], 'green-apple'),
        ex('red-ball', 'Red ball', 'not-apple', [9, 0, 10]),
        ex('lemon', 'Lemon', 'not-apple', [1, 4, 7]),
        ex('leaf', 'Leaf', 'not-apple', [0, 9, 2]),
        ex('banana', 'Banana', 'not-apple', [1, 3, 1]),
      ],
      tests: [
        ex('test-green', 'New green apple', 'apple', [1, 9, 8], 'green-apple'),
        ex('test-red', 'New red apple', 'apple', [9, 1, 8], 'red-apple'),
        ex('test-leaf', 'New leaf', 'not-apple', [0, 8, 1], 'leaf'),
      ],
      minPerClass: 3,
      balanceGoal: true,
      explain: 'With only red apples, green apples were sorted unfairly. Balanced examples gave every kind a fair chance.',
    },
    celebrate: 'You balanced the examples and made it fairer!',
  },
  fix: {
    title: 'Which is missing?',
    host: 'pip',
    intro: 'My fruit model keeps missing yellow bananas. Look at my examples. What should we add?',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip’s bananas: 5 green, 0 yellow. Add what?',
      choices: [c('more-green', 'More green bananas', 'banana'), c('yellow', 'Yellow bananas', 'banana'), c('apples', 'More apples', 'red-apple')],
      correct: ['yellow'],
      explain: 'Yellow bananas were missing. Adding them balances the examples, so the model can learn both kinds.',
    },
    celebrate: 'You found what was missing!',
  },
  project: {
    title: 'A fair pet sorter',
    host: 'duck',
    intro: 'Build a fair model that sorts cats and dogs. Pick a balanced set of examples.',
    activity: {
      type: 'trainModel',
      prompt: 'Pick balanced examples of every kind. Then test.',
      classes: [c('cat', 'Cat'), c('dog', 'Dog')],
      pool: [
        ex('cat-small', 'Small cat', 'cat', [3, 2, 2], 'cat'),
        ex('cat-big', 'Big cat', 'cat', [3, 2, 5], 'cat'),
        ex('cat-fluffy', 'Fluffy cat', 'cat', [3, 6, 3], 'cat'),
        ex('dog-small', 'Small dog', 'dog', [8, 3, 2], 'dog'),
        ex('dog-big', 'Big dog', 'dog', [8, 3, 8], 'dog'),
        ex('dog-fluffy', 'Fluffy dog', 'dog', [8, 7, 5], 'dog'),
        ex('puppy', 'Puppy', 'dog', [7, 4, 1], 'puppy'),
      ],
      tests: [
        ex('test-small-dog', 'Tiny dog', 'dog', [7, 3, 1], 'dog'),
        ex('test-fluffy-cat', 'Fluffy cat', 'cat', [3, 7, 3], 'cat'),
        ex('test-big-cat', 'Large cat', 'cat', [4, 2, 6], 'cat'),
      ],
      minPerClass: 3,
      balanceGoal: true,
      explain: 'Features here are [snout length, fluffiness, size]. Small, big and fluffy of each kind kept the model fair to all of them.',
    },
    celebrate: 'You made a fairer model on purpose!',
  },
  unplugged: {
    title: 'Who is missing?',
    host: 'logic',
    intro: 'Let’s look for missing examples in real life!',
    activity: {
      type: 'talkCard',
      activity: 'Look at a picture book or a toy box. Count the different kinds of characters. Is any kind missing or rare?',
      picture: 'books',
      question: 'Why does it matter if some kinds are missing from examples?',
      tip: 'Models learn from the examples people give them. Missing kinds lead to unfair results, so balance matters.',
    },
    celebrate: 'You talked together!',
  },
});
