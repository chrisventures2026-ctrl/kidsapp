/** Sprouts week 11 · Section project: Pip's apple path · Strands C+D · no new word (reviews "Step").
 *  Big idea: program Pip's arrows to the apple basket. */
import { arrows, c, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w11', {
  word: {
    title: 'Remember: step',
    host: 'logic',
    intro: 'Remember this word? Step!',
    activity: { type: 'wordCard', word: 'Step', picture: 'foot', sentence: 'One arrow, one step.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Pip goes to apples',
    host: 'pip',
    intro: 'I am going to the apples. Where will I stop?',
    activity: {
      type: 'robotWatch',
      level: grid(3, 2, [0, 0], [2, 1]),
      program: arrows('RIGHT', 'DOWN', 'RIGHT'),
      question: 'Where will Pip stop?',
      choices: [cell(2, 0), cell(1, 1), cell(2, 1)],
    },
    celebrate: 'You followed every step!',
  },
  try: {
    title: 'Fill the basket',
    host: 'duck',
    intro: 'First, fill the apple basket. Only apples go in!',
    activity: {
      type: 'sort',
      prompt: 'Is it an apple?',
      items: [
        { ...c('green-apple', 'Green apple'), basket: 'apple' },
        { ...c('red-ball', 'Red ball'), basket: 'not-apple' },
        { ...c('red-apple', 'Red apple'), basket: 'apple' },
        { ...c('lemon', 'Lemon'), basket: 'not-apple' },
      ],
      baskets: [c('apple', 'Apples', 'basket'), c('not-apple', 'Not apples', 'box')],
      feature: 'apple or not an apple',
    },
    celebrate: 'You filled the basket!',
  },
  fix: {
    title: 'Fix the path',
    host: 'pip',
    intro: 'Oops, I stopped before the basket! One arrow is wrong.',
    activity: {
      type: 'robotFix',
      level: grid(4, 2, [0, 0], [3, 1]),
      program: arrows('RIGHT', 'RIGHT', 'DOWN', 'LEFT'),
      bugIndex: 3,
      palette: ['RIGHT', 'DOWN', 'LEFT'],
      hint: 'Look at the last arrow. Which way is the basket?',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Pip’s apple path',
    host: 'pip',
    intro: 'Take me to the apple basket! Go around the rock.',
    activity: {
      type: 'robotBuild',
      level: grid(3, 3, [0, 0], [2, 2], [[1, 1]]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 4,
      hint: 'Go right, right first. Then down, down.',
    },
    celebrate: 'You made Pip’s apple path! You planned each step.',
  },
  unplugged: {
    title: 'Floor path',
    host: 'pip',
    intro: 'Let’s make a path on the floor!',
    activity: {
      type: 'talkCard',
      activity: 'Lay paper squares on the floor as a path to a fruit bowl. Walk it one step at a time.',
      picture: 'bowl',
      question: 'How many steps to the fruit? Which way do we turn?',
      tip: 'Count each step out loud and point the way, like Pip’s arrows.',
    },
    celebrate: 'You talked together!',
  },
});
