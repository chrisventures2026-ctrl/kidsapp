/** Sprouts week 6 · Sort by shape · Strand D · Word: Sort.
 *  Big idea: sort the same things a different way. */
import { c, sixLessons } from '../build.js';

const SHAPES = [
  { ...c('red-circle', 'Red circle'), shape: 'round', colour: 'red' },
  { ...c('green-square', 'Green square'), shape: 'square', colour: 'green' },
  { ...c('green-circle', 'Green circle'), shape: 'round', colour: 'green' },
  { ...c('red-square', 'Red square'), shape: 'square', colour: 'red' },
] as const;

export default sixLessons('sprouts-w06', {
  word: {
    title: 'Sort',
    host: 'logic',
    intro: 'Here is a new word. Sort!',
    activity: { type: 'wordCard', word: 'Sort', picture: 'basket', sentence: 'We sort things into groups.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'A new way',
    host: 'duck',
    intro: 'Watch! I can sort the same things a new way.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-circle', say: 'Last time we looked at colour.' },
        { picture: 'circle', say: 'Now let’s look at shape.' },
        { picture: 'green-circle', say: 'Round things go together.' },
        { picture: 'square', say: 'Square things go together.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Round or square',
    host: 'duck',
    intro: 'Your turn! Look at the shape.',
    activity: {
      type: 'sort',
      prompt: 'Is it round or square?',
      items: SHAPES.map(({ id, picture, label, shape }) => ({ id, picture, label, basket: shape })),
      baskets: [c('round', 'Round', 'circle'), c('square', 'Square')],
      feature: 'shape',
    },
    celebrate: 'You sorted by shape! You looked closely.',
  },
  fix: {
    title: 'Not round',
    host: 'pip',
    intro: 'Oops! I put a square with the round things.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which one is not round?',
      choices: [c('red-circle', 'Red circle'), c('green-square', 'Green square'), c('green-circle', 'Green circle')],
      correct: ['green-square'],
      explain: 'The square has corners. It goes with the squares.',
    },
    celebrate: 'You spotted the different one!',
  },
  project: {
    title: 'Sort by colour',
    host: 'duck',
    intro: 'Same shapes, new rule! Now sort by colour.',
    activity: {
      type: 'sort',
      prompt: 'Is it red or green?',
      items: SHAPES.map(({ id, picture, label, colour }) => ({ id, picture, label, basket: colour })),
      baskets: [c('red', 'Red basket'), c('green', 'Green basket')],
      feature: 'colour',
    },
    celebrate: 'You sorted two ways! You tried a new rule.',
  },
  unplugged: {
    title: 'Sort the spoons',
    host: 'duck',
    intro: 'Let’s sort at home!',
    activity: {
      type: 'talkCard',
      activity: 'Sort spoons and forks, or toys, by shape. Then sort them again by colour.',
      picture: 'spoon',
      question: 'Can we sort these another way?',
      tip: 'There is more than one right way to sort. Ask: what rule did you use?',
    },
    celebrate: 'You talked together!',
  },
});
