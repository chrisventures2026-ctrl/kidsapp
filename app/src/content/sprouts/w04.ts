/** Sprouts week 4 · First, next, last · Strand C · Word: Step.
 *  Big idea: steps happen in order; fix the wrong step. 3 arrows. */
import { arrows, c, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w04', {
  word: {
    title: 'Step',
    host: 'logic',
    intro: 'Here is a new word. Step!',
    activity: { type: 'wordCard', word: 'Step', picture: 'foot', sentence: 'Pip takes one step at a time.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Three arrows',
    host: 'pip',
    intro: 'I have three arrows. Where will I stop?',
    activity: {
      type: 'robotWatch',
      level: grid(3, 2, [0, 0], [2, 1]),
      program: arrows('RIGHT', 'RIGHT', 'DOWN'),
      question: 'Where will Pip stop?',
      choices: [cell(2, 0), cell(2, 1), cell(1, 1)],
    },
    celebrate: 'You followed every step!',
  },
  try: {
    title: 'Brushing teeth',
    host: 'pip',
    intro: 'Brushing teeth has steps. What comes first?',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps in order: first, next, last.',
      cards: [c('brush', 'Brush your teeth', 'toothbrush'), c('rinse', 'Rinse with water', 'cup'), c('paste', 'Put on toothpaste', 'toothpaste')],
      correctOrder: ['paste', 'brush', 'rinse'],
      explain: 'First toothpaste, next brush, last rinse. Steps go in order.',
    },
    celebrate: 'You put the steps in order!',
  },
  fix: {
    title: 'Fix the step',
    host: 'pip',
    intro: 'Oops, I bumped the edge! One arrow is wrong.',
    activity: {
      type: 'robotFix',
      level: grid(3, 2, [0, 0], [2, 1]),
      program: arrows('RIGHT', 'UP', 'DOWN'),
      bugIndex: 1,
      palette: ['RIGHT', 'UP', 'DOWN'],
      hint: 'Pip bumped the edge at step 2. Which arrow should change?',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Path to the garden',
    host: 'pip',
    intro: 'Let’s go to my garden! Make a 3-step path.',
    activity: {
      type: 'robotBuild',
      level: grid(3, 3, [0, 0], [1, 2], [[0, 1]]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 3,
      hint: 'Go right first. Then down, down.',
    },
    celebrate: 'You made a path to the garden! You planned each step.',
  },
  unplugged: {
    title: 'Draw the steps',
    host: 'pip',
    intro: 'Let’s draw on paper!',
    activity: {
      type: 'talkCard',
      activity: 'Draw three pictures of brushing your teeth: first, next, last.',
      picture: 'brush-teeth',
      question: 'What do you do first, next, and last?',
      tip: 'Say “first, next, last” while you point. Steps in order are how Pip follows a program.',
    },
    celebrate: 'You talked together!',
  },
});
