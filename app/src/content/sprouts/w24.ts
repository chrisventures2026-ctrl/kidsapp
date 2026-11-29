/** Sprouts week 24 · Sprouts graduation · all strands · no new word (reviews "Code").
 *  Project: teach Pip apples fairly, then program Pip's path to the basket.
 *  The final checkpoint is the S2 set in checkpoints.ts; the ceremony is owned by screens. */
import { cell, grid, rep, sixLessons, strip } from '../build.js';

export default sixLessons('sprouts-w24', {
  word: {
    title: 'Remember: code',
    host: 'logic',
    intro: 'Remember this word? Code!',
    activity: { type: 'wordCard', word: 'Code', picture: 'arrow-right', sentence: 'Code is steps a computer can follow.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Look how far!',
    host: 'pip',
    intro: 'Look at everything we did together!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'arrow-right', say: 'You wrote code with arrows.' },
        { picture: 'repeat', say: 'You used loops to save steps.' },
        { picture: 'green-apple', say: 'You taught Pip fairly, with every kind of apple.' },
        { picture: 'book', say: 'You made stories with cards.' },
        { picture: 'backpack', say: 'Now one last project. Then Pip gets ready for Builders!' },
      ],
    },
    celebrate: 'You remembered so much!',
  },
  try: {
    title: 'Teach Pip fairly',
    host: 'pip',
    intro: 'Graduation project, part one! Teach me apples, and make it fair.',
    activity: {
      type: 'teachPip',
      prompt: 'Teach Pip, test, then add what is missing.',
      mode: 'bias',
      explain: 'You gave Pip every kind of apple. Fair examples help Pip learn.',
    },
    celebrate: 'You taught Pip fairly!',
  },
  fix: {
    title: 'Fix the basket path',
    host: 'pip',
    intro: 'Oops, I went off the edge! One loop in my path is wrong.',
    activity: {
      type: 'robotFix',
      level: grid(5, 3, [0, 0], [4, 2], [[1, 1], [2, 1], [3, 1]]),
      program: strip(rep(3, 'RIGHT'), 'RIGHT', rep(2, 'UP')),
      bugIndex: 2,
      palette: ['RIGHT', 'DOWN', 'UP'],
      hint: 'Look at the last loop. Is the basket up or down?',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Path to the basket',
    host: 'pip',
    intro: 'Graduation project, part two! Program my path to the apple basket.',
    activity: {
      type: 'robotBuild',
      level: grid(5, 4, [0, 0], [4, 3], [[1, 1], [2, 1], [1, 2], [2, 2]]),
      palette: ['RIGHT', 'DOWN', 'LEFT', 'UP'],
      maxBlocks: 3,
      allowRepeat: true,
      hint: 'Right three times. Down three times. Then one more right.',
    },
    celebrate: 'You programmed Pip’s path to the basket! You are ready for Builders.',
  },
  unplugged: {
    title: 'Show and tell',
    host: 'logic',
    intro: 'Let’s show a grown-up everything!',
    activity: {
      type: 'talkCard',
      activity: 'Show your grown-up your garden and your Word Book. Pick three words and explain them.',
      picture: 'word-book',
      question: 'What was your favourite thing to teach Pip?',
      tip: 'Celebrate the effort, not a score. Ask how they fixed a bug or made Pip’s basket fair.',
    },
    celebrate: 'You talked together!',
  },
});
