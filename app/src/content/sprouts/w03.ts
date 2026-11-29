/** Sprouts week 3 · Follow the arrow · Strand C · Word: Rule.
 *  Big idea: one arrow moves Pip one step. Tiny grids, at most 3 arrows. */
import { arrows, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w03', {
  word: {
    title: 'Rule',
    host: 'logic',
    intro: 'Here is a new word. Rule!',
    activity: { type: 'wordCard', word: 'Rule', picture: 'arrow-right', sentence: 'The rule is: one arrow, one step.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Watch Pip go',
    host: 'pip',
    intro: 'I have one arrow. Where will I stop?',
    activity: {
      type: 'robotWatch',
      level: grid(3, 1, [0, 0], [1, 0]),
      program: arrows('RIGHT'),
      question: 'Where will Pip stop?',
      choices: [cell(1, 0), cell(2, 0)],
    },
    celebrate: 'You watched carefully! One arrow, one step.',
  },
  try: {
    title: 'Two arrows',
    host: 'pip',
    intro: 'Help me reach the star. Tap an arrow, then tap Go.',
    activity: {
      type: 'robotBuild',
      level: grid(3, 1, [0, 0], [2, 0]),
      palette: ['RIGHT'],
      maxBlocks: 3,
      hint: 'Count the steps to the star. Tap the arrow two times.',
    },
    celebrate: 'You counted the steps!',
  },
  fix: {
    title: 'Fix the arrow',
    host: 'pip',
    intro: 'Oops, I went back! One arrow points the wrong way.',
    activity: {
      type: 'robotFix',
      level: grid(3, 1, [0, 0], [2, 0]),
      program: arrows('RIGHT', 'LEFT'),
      bugIndex: 1,
      palette: ['RIGHT', 'LEFT'],
      hint: 'The star is this way. Tap the arrow that points back.',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Path to the star',
    host: 'pip',
    intro: 'Make my path! Go right, then down.',
    activity: {
      type: 'robotBuild',
      level: grid(3, 2, [0, 0], [2, 1]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 3,
      hint: 'Right, right, then down. One arrow for each step.',
    },
    celebrate: 'You made a path! You tried step by step.',
  },
  unplugged: {
    title: 'Arrow game',
    host: 'pip',
    intro: 'Let’s play an arrow game!',
    activity: {
      type: 'talkCard',
      activity: 'Play “Robot steps”: a grown-up points one way, and you take one step that way.',
      picture: 'foot',
      question: 'If I point this way, where do you step?',
      tip: 'Point once for one step. One arrow, one step — just like Pip’s rule.',
    },
    celebrate: 'You talked together!',
  },
});
