/** Sprouts week 13 · Code with arrows · Strand C · Word: Code.
 *  Big idea: a list of arrows is a little program. Longer strips: 4–5 arrows. */
import { arrows, c, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w13', {
  word: {
    title: 'Code',
    host: 'logic',
    intro: 'Here is a new word. Code!',
    activity: { type: 'wordCard', word: 'Code', picture: 'arrow-right', sentence: 'Code is a list of steps a computer can follow.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Five arrows',
    host: 'pip',
    intro: 'My code has five arrows. Where will I stop?',
    activity: {
      type: 'robotWatch',
      level: grid(4, 3, [0, 0], [3, 2]),
      program: arrows('RIGHT', 'RIGHT', 'DOWN', 'DOWN', 'RIGHT'),
      question: 'Follow the code. Where will Pip stop?',
      choices: [cell(3, 2), cell(2, 2), cell(3, 1)],
    },
    celebrate: 'You read every arrow of the code!',
  },
  try: {
    title: 'Write the code',
    host: 'pip',
    intro: 'Write code to take me to the star. Count the squares first!',
    activity: {
      type: 'robotBuild',
      level: grid(4, 3, [0, 0], [3, 2], [[1, 1], [2, 1]]),
      palette: ['RIGHT', 'DOWN'],
      maxBlocks: 5,
      hint: 'Go right, right, right. Then down, down.',
    },
    celebrate: 'You wrote your first code! You counted carefully.',
  },
  fix: {
    title: 'Fix my code',
    host: 'pip',
    intro: 'Oops, I bumped a rock! One arrow in my code is wrong.',
    activity: {
      type: 'robotFix',
      level: grid(4, 3, [0, 0], [3, 2], [[1, 1]]),
      program: arrows('RIGHT', 'DOWN', 'RIGHT', 'DOWN', 'DOWN'),
      bugIndex: 1,
      palette: ['RIGHT', 'DOWN', 'LEFT'],
      hint: 'Pip bumped the rock at step 2. Which arrow should change?',
    },
    celebrate: 'You found the bug and fixed the code!',
  },
  project: {
    title: 'Code around rocks',
    host: 'duck',
    intro: 'Pip must go around the rocks. Plan the code, then press Go!',
    activity: {
      type: 'robotBuild',
      level: grid(4, 3, [0, 2], [3, 0], [[1, 1], [2, 2]]),
      palette: ['UP', 'RIGHT', 'DOWN'],
      maxBlocks: 5,
      hint: 'Go up, up first. Then right, right, right.',
    },
    celebrate: 'You planned a whole program! You tried, looked, and tried again.',
  },
  unplugged: {
    title: 'Be the robot',
    host: 'pip',
    intro: 'Let’s play robot at home!',
    activity: {
      type: 'talkCard',
      activity: 'Draw arrows on paper. Your grown-up reads your code, and you walk one step for each arrow.',
      picture: 'arrow-right',
      question: 'Can you write code to get to the door?',
      tip: 'Follow the arrows exactly, even if it goes the wrong way. Computers do just what the code says.',
    },
    celebrate: 'You talked together!',
  },
});
