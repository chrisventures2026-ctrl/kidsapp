/** Builders week 19 · Maze on paper · Strand C · Word: Plan.
 *  Big idea: solve the maze by hand and write the steps first, then build them. */
import { c, fwd, left, maze, right, sixLessons } from '../build.js';

export default sixLessons('builders-w19', {
  word: {
    title: 'Plan',
    host: 'logic',
    intro: 'Here is a new word: plan. A plan is deciding the steps before you start. Coders plan first, then build.',
    activity: { type: 'wordCard', word: 'Plan', picture: 'map', sentence: 'A plan is deciding the steps before you start.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Pip follows the plan',
    host: 'pip',
    intro: 'I wrote my plan first: step, turn right, step, step, turn left, step. Now I follow it. Where will I stop?',
    activity: {
      type: 'blockCode',
      mode: 'watch',
      prompt: 'Follow Pip’s plan. Where will Pip stop?',
      level: maze(['S.#', '#.#', '#.G']),
      program: [fwd(), right(), fwd(), fwd(), left(), fwd()],
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
      maxBlocks: 6,
      hint: 'Trace it with your finger: one step east, turn to face down, two steps, then turn to face east again.',
      choices: [{ x: 2, y: 2 }, { x: 1, y: 2 }, { x: 1, y: 1 }],
    },
    celebrate: 'You traced the plan with care!',
  },
  try: {
    title: 'Order the plan',
    host: 'pip',
    intro: 'I drew a treasure map, but my plan cards got mixed up. Put them back in order, first to last.',
    activity: {
      type: 'sequence',
      prompt: 'Walk to the tree, turn right, walk to the treasure.',
      cards: [c('turn', 'Turn right at tree', 'turn-right'), c('dig', 'Dig up the treasure', 'treasure'), c('walk', 'Walk to the tree', 'tree'), c('walk2', 'Walk to the X', 'flag')],
      correctOrder: ['walk', 'turn', 'walk2', 'dig'],
      explain: 'First walk to the tree, then turn right, then walk to the X, and last dig. Order matters in a plan.',
    },
    celebrate: 'You put the plan in order!',
  },
  fix: {
    title: 'A missing step',
    host: 'pip',
    intro: 'Oops, my plan misses a step. It says: step, step, then step, step. But the path bends to the right after two steps.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which step is missing in the middle?',
      choices: [c('right', 'Turn right', 'turn-right'), c('left', 'Turn left', 'turn-left'), c('step', 'One more step', 'arrow-up')],
      correct: ['right'],
      explain: 'The path bends right, so the plan needs Turn right in the middle. Checking a plan before you start saves bumps.',
    },
    celebrate: 'You fixed the plan before Pip started!',
  },
  project: {
    title: 'Plan, then build',
    host: 'duck',
    intro: 'Look at the whole maze first. Trace the path with your finger and say the steps. Then build them.',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Plan the path, then build it.',
      level: maze(['S..#', '#..#', '#.##', '#..G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT'],
      maxBlocks: 9,
      hint: 'One step, turn right, three steps down, turn left, two steps to the star.',
    },
    celebrate: 'You planned first and it worked! Great thinking.',
  },
  unplugged: {
    title: 'Draw a paper maze',
    host: 'bunny',
    intro: 'Let’s make a maze on paper!',
    activity: {
      type: 'talkCard',
      activity: 'Draw a small maze on squared paper with a start and a star. Write the plan with arrows, then a grown-up tests it with a finger.',
      picture: 'pencil',
      question: 'What do you plan before you do it, like packing a bag or building with blocks?',
      tip: 'Planning first means thinking through the steps before acting. Programmers do this all the time.',
    },
    celebrate: 'You talked together!',
  },
});
