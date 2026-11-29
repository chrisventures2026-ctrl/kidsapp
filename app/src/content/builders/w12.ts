/** Builders week 12 · Checkpoint week · All strands.
 *  Review only: turns, loops, IF, sure bars and tricky items, prompts. (The 5-question checkpoint lives in checkpoints.ts.) */
import { c, fwd, ifWall, left, loop, maze, right, sixLessons } from '../build.js';

export default sixLessons('builders-w12', {
  word: {
    title: 'Remember: debug',
    host: 'logic',
    intro: 'Remember this word? Debug!',
    activity: { type: 'wordCard', word: 'Debug', picture: 'bug', sentence: 'To debug is to find a mistake in a program and fix it.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Watch again',
    host: 'pip',
    intro: 'Here is a program with loops and a turn. Where will I stop?',
    activity: {
      type: 'blockCode',
      mode: 'watch',
      prompt: 'Where will Pip stop?',
      level: maze(['S..', '##.', '##G']),
      palette: ['STEP_FORWARD', 'TURN_RIGHT', 'LOOP'],
      program: [loop(2, fwd()), right(), loop(2, fwd())],
      maxBlocks: 5,
      hint: 'Two steps. Turn to face down. Two more steps.',
      choices: [{ x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }],
    },
    celebrate: 'You followed every block!',
  },
  try: {
    title: 'Stairs again',
    host: 'pip',
    intro: 'Build a path to the star. You can use turns and loops.',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Help Pip up the stairs.',
      level: maze(['S.#', '#..', '##G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP'],
      maxBlocks: 8,
      hint: 'Step, turn right, step, turn left. Then do it again.',
    },
    celebrate: 'You used what you learned!',
  },
  fix: {
    title: 'Fix the IF again',
    host: 'pip',
    intro: 'My IF turns the wrong way at the wall. Can you debug it?',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Fix the turn inside the IF.',
      level: maze(['S..#', '##.#', '##G#']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
      program: [loop(5, ifWall(left(), fwd()))],
      bugPaths: [0],
      maxBlocks: 4,
      hint: 'The star is down. At the wall, Pip must turn right.',
    },
    celebrate: 'You debugged it calmly!',
  },
  project: {
    title: 'Help Pip learn',
    host: 'duck',
    intro: 'You know a lot about how computers learn now. Tap the things that help.',
    activity: {
      type: 'tapChoice',
      prompt: 'What helps Pip make fewer mistakes?',
      choices: [
        c('more-examples', 'Show many kinds of examples', 'basket'),
        c('tricky-tests', 'Test tricky items', 'penguin'),
        c('louder', 'Say it louder', 'speaker'),
        c('clear-prompt', 'Give clear instructions', 'speech'),
      ],
      correct: ['more-examples', 'tricky-tests', 'clear-prompt'],
      explain: 'Many kinds of examples, tricky tests and clear instructions all help. Saying it louder does not change the pattern.',
    },
    celebrate: 'You remembered so many ideas!',
  },
  unplugged: {
    title: 'Show the workshop',
    host: 'bunny',
    intro: 'Let’s share what you built!',
    activity: {
      type: 'talkCard',
      activity: 'Show a grown-up Pip’s Workshop. Teach them one thing: a loop, an IF rule, or a tricky test item.',
      picture: 'toolbox',
      question: 'What was the hardest thing you learned? How did you keep trying?',
      tip: 'Explaining an idea to someone else is a great way to remember it. Ask your child to show you, not tell you.',
    },
    celebrate: 'You talked together!',
  },
});
