/** Sprouts week 14 · Repeat it! · Strand C · Word: Loop.
 *  Big idea: Repeat ×2/×3 saves steps (a LOOP of one arrow, shown as a Repeat block). */
import { cell, grid, rep, sixLessons, strip } from '../build.js';

export default sixLessons('sprouts-w14', {
  word: {
    title: 'Loop',
    host: 'logic',
    intro: 'Here is a new word. Loop!',
    activity: { type: 'wordCard', word: 'Loop', picture: 'repeat', sentence: 'A loop does the same step again and again.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Repeat three times',
    host: 'pip',
    intro: 'Right, repeat three times. Then down!',
    activity: {
      type: 'robotWatch',
      level: grid(4, 2, [0, 0], [3, 1]),
      program: strip(rep(3, 'RIGHT'), 'DOWN'),
      question: 'Right three times, then down. Where will Pip stop?',
      choices: [cell(3, 1), cell(1, 1), cell(3, 0)],
    },
    celebrate: 'You counted the repeats!',
  },
  try: {
    title: 'Use Repeat',
    host: 'pip',
    intro: 'You only get two blocks. Use Repeat to go far!',
    activity: {
      type: 'robotBuild',
      level: grid(4, 4, [0, 0], [3, 3]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 2,
      allowRepeat: true,
      hint: 'Tap right, then tap Repeat until it says three. Do the same with down.',
    },
    celebrate: 'You used a loop! Two blocks did six steps.',
  },
  fix: {
    title: 'Fix the loop',
    host: 'pip',
    intro: 'Oops, I went off the edge! One loop points the wrong way.',
    activity: {
      type: 'robotFix',
      level: grid(4, 3, [0, 0], [3, 2]),
      program: strip(rep(3, 'RIGHT'), rep(2, 'UP')),
      bugIndex: 1,
      palette: ['RIGHT', 'DOWN', 'UP'],
      hint: 'The second loop goes up. Which way is the star?',
    },
    celebrate: 'You fixed the loop!',
  },
  project: {
    title: 'Long path, few blocks',
    host: 'duck',
    intro: 'This path is long, but you have three blocks. Use loops!',
    activity: {
      type: 'robotBuild',
      level: grid(5, 4, [0, 0], [4, 3], [[4, 0], [4, 1], [4, 2]]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 3,
      allowRepeat: true,
      hint: 'Right three times. Down three times. Then one more right.',
    },
    celebrate: 'You saved steps with loops! You made a clever plan.',
  },
  unplugged: {
    title: 'Loop dance',
    host: 'bunny',
    intro: 'Let’s make a loop dance!',
    activity: {
      type: 'talkCard',
      activity: 'Make a dance: clap, repeat three times. Jump, repeat two times. Do it together!',
      picture: 'repeat',
      question: 'What else do we do again and again, like a loop?',
      tip: 'Saying “repeat three times” is shorter than “clap, clap, clap”. That is why code uses loops.',
    },
    celebrate: 'You talked together!',
  },
});
