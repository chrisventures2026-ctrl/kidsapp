/** Builders week 35 · Bridge week: peek at Labs · Strand C · Word: Edit.
 *  Big idea: change one line of Python and watch the blocks update (a Labs preview in Builders style).
 *  Robot codeLabs: reaching the star is the check (pylite convention: { call: 'reach_goal' }). */
import { c, maze, sixLessons } from '../build.js';

const GOAL = [{ call: 'reach_goal' }];

export default sixLessons('builders-w35', {
  word: {
    title: 'Edit',
    host: 'logic',
    intro: 'Here is a new word: edit. To edit means to change something that is already there. In Labs, you edit Python yourself.',
    activity: { type: 'wordCard', word: 'Edit', picture: 'pencil', sentence: 'To edit means to change something that is already there.' },
    celebrate: 'You learned a coding word!',
  },
  watch: {
    title: 'One number changes',
    host: 'pip',
    intro: 'Read my Python and look at the blocks beside it. What if one number changed?',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the code. Imagine 3 becomes 4.',
      starter: 'for i in range(3):\n    step()\nturn_left()\nstep()',
      checks: [],
      robot: maze(['.....', '...G.', 'S....']),
      question: 'If range(3) becomes range(4), what changes?',
      choices: [c('step', 'One more step', 'arrow-right'), c('turn', 'One more turn', 'turn-left'), c('nothing', 'Nothing changes', 'cross')],
      correct: ['step'],
      hint: 'The number in range() says how many times the loop runs.',
      explain: 'range(4) runs the loop 4 times, so Pip takes one more step before turning.',
    },
    celebrate: 'You read the code carefully!',
  },
  try: {
    title: 'Edit one number',
    host: 'pip',
    intro: 'I stop one cell too early. Change one number in the Python and watch the blocks update.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Change one number so Pip reaches the star.',
      starter: 'for i in range(2):\n    step()\nturn_right()\nstep()',
      checks: GOAL,
      robot: maze(['S...', '##.G']),
      hint: 'Pip needs 3 steps before turning. Change the number in range().',
      explain: 'range(3) makes 3 steps. The loop block changed too, because blocks and Python say the same thing.',
    },
    celebrate: 'You edited Python! The blocks followed.',
  },
  fix: {
    title: 'Fix the turn',
    host: 'pip',
    intro: 'Oops, I turned the wrong way and went off the grid. Edit one line to fix it.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'One line turns the wrong way. Fix it.',
      starter: 'step()\nstep()\nturn_left()\nstep()\nstep()',
      checks: GOAL,
      robot: maze(['S..', '#..', '#.G']),
      hint: 'The star is below Pip after two steps. Which turn faces down?',
      explain: 'turn_right() makes Pip face down, toward the star. One edit fixed the whole path.',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Edit the wall rule',
    host: 'duck',
    intro: 'This code has a rule: at a wall, turn. Pip turns the wrong way. Edit one line so Pip finds the star.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Change one line so Pip reaches the star.',
      starter: 'for i in range(5):\n    if wall_ahead():\n        turn_right()\n    else:\n        step()',
      checks: GOAL,
      robot: maze(['..G', '...', 'S..']),
      hint: 'At the edge, the star is up. Which turn faces up from there?',
      explain: 'turn_left() points Pip up at the edge. You changed a rule, and the IF block changed with it.',
    },
    celebrate: 'You edited a rule like a Labs engineer!',
  },
  unplugged: {
    title: 'Edit a recipe',
    host: 'logic',
    intro: 'Let’s edit a real recipe!',
    activity: {
      type: 'talkCard',
      activity: 'Write down how to make a sandwich, one step per line. Then edit one line, like adding cheese. Make it and see what changed!',
      picture: 'sandwich',
      question: 'What is one thing you would like to build in Labs?',
      tip: 'Editing one line and testing again is how real programmers work. Small changes, then check.',
    },
    celebrate: 'You talked together!',
  },
});
