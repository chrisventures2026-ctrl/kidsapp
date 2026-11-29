/** Builders week 2 · Bugs are normal (warm-up) · Strand C · Word: Debug.
 *  Big idea: finding and fixing mistakes is the job. */
import { fwd, left, loop, maze, right, sixLessons } from '../build.js';

export default sixLessons('builders-w02', {
  word: {
    title: 'Debug',
    host: 'logic',
    intro: 'Here is a new word. Debug!',
    activity: { type: 'wordCard', word: 'Debug', picture: 'bug', sentence: 'To debug is to find a mistake in a program and fix it.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Pip finds a bug',
    host: 'pip',
    intro: 'Watch me find a bug. Bugs happen to every builder!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'robot', say: 'Here is my program. Step, step, turn, step. Go!' },
        { picture: 'bug', say: 'Oops! I bumped the edge. There is a bug in my program.' },
        { picture: 'magnifier', say: 'Let’s look at each block, one at a time. The turn is the bug!' },
        { picture: 'wrench', say: 'I swap the turn for a step. Now I run it again.' },
        { picture: 'star', say: 'I reached the star! Finding bugs is part of the job.' },
      ],
    },
    celebrate: 'You watched how debugging works!',
  },
  try: {
    title: 'Squash the bug',
    host: 'pip',
    intro: 'My program has a bug. Can you help me debug it?',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Find the bug and fix it.',
      level: maze(['S...G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT'],
      program: [fwd(), fwd(), left(), fwd(), fwd()],
      bugPaths: [2],
      maxBlocks: 5,
      hint: 'Press Go and watch where Pip bumps. The third block turns. Swap it for a Step.',
    },
    celebrate: 'You found the bug by watching carefully!',
  },
  fix: {
    title: 'Count the repeats',
    host: 'pip',
    intro: 'I stopped too soon. My Repeat number is not right.',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Change the Repeat number.',
      level: maze(['S....G']),
      palette: ['STEP_FORWARD', 'LOOP'],
      program: [loop(3, fwd())],
      bugPaths: [0],
      maxBlocks: 2,
      hint: 'Count the squares to the star. Pip needs 5 steps, not 3.',
    },
    celebrate: 'You counted and fixed it!',
  },
  project: {
    title: 'Two bugs to find',
    host: 'duck',
    intro: 'This program has two bugs. Fix one, then run it again. Then find the next one!',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Fix both bugs.',
      level: maze(['S.....G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
      program: [fwd(), left(), fwd(), right(), fwd(), fwd()],
      bugPaths: [1, 3],
      maxBlocks: 6,
      hint: 'The star is straight ahead. Pip does not need any turns.',
    },
    celebrate: 'You kept going and fixed two bugs!',
  },
  unplugged: {
    title: 'Treasure map bugs',
    host: 'bunny',
    intro: 'Let’s hunt for bugs at home!',
    activity: {
      type: 'talkCard',
      activity: 'Hide a toy. Tell a grown-up the steps to find it. If they miss it, find the bug in your steps together.',
      picture: 'treasure',
      question: 'What do you do when something you made does not work the first time?',
      tip: 'Mistakes are normal. Builders look at one step at a time, change one thing, and try again.',
    },
    celebrate: 'You talked together!',
  },
});
