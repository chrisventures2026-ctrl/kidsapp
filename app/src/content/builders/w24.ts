/** Builders week 24 · Checkpoint week · All strands.
 *  Review only: code (debugging, code view, the wall rule), AI language (checking answers) and data (spinner).
 *  The 5-question checkpoint itself lives in src/content/checkpoints.ts. */
import { fwd, left, loop, maze, right, sixLessons } from '../build.js';

export default sixLessons('builders-w24', {
  word: {
    title: 'Strategy again',
    host: 'logic',
    intro: 'Let’s remember a word from this section: strategy. A strategy is a plan that works again and again.',
    activity: { type: 'wordCard', word: 'Strategy', picture: 'idea', sentence: 'A strategy is a plan that works again and again.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Read and predict',
    host: 'pip',
    intro: 'Here is a program with a loop and the code beside it. Where will I stop?',
    activity: {
      type: 'blockCode',
      mode: 'watch',
      prompt: 'Read the code. Where will Pip stop?',
      level: maze(['S..#', '#.##', '#..G', '####']),
      program: [fwd(), right(), loop(2, fwd()), left(), loop(2, fwd())],
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP'],
      maxBlocks: 7,
      codeView: true,
      hint: 'for _ in range(2) means do it 2 times. Count each step on the maze.',
      choices: [{ x: 3, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 2 }, { x: 1, y: 1 }],
    },
    celebrate: 'You read the code and the maze together!',
  },
  try: {
    title: 'Spin review',
    host: 'pip',
    intro: 'Remember the weather spinner? Make your guess, then spin 30 times and look at the tally.',
    activity: {
      type: 'spinner',
      prompt: 'Guess the most likely weather, then spin.',
      counts: { SUNNY: 3, RAINY: 1, CLOUDY: 6 },
      spins: 30,
      explain: 'Cloudy has the biggest part, so it is most likely. More spins make the tally look more like the spinner.',
    },
    celebrate: 'You guessed, then tested!',
  },
  fix: {
    title: 'Debug review',
    host: 'pip',
    intro: 'One more maze bot to debug. It has two bugs. Take your time and test after each fix.',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Find and fix the two bugs.',
      level: maze(['S...', '#.##', '#.##', '#..G']),
      program: [fwd(), left(), loop(3, fwd()), left(), loop(1, fwd())],
      bugPaths: [1, 4],
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
      maxBlocks: 7,
      codeView: true,
      hint: 'Run it and watch where Pip stops. Check the first turn, then count the squares on the bottom row.',
    },
    celebrate: 'You debugged it! You kept testing.',
  },
  project: {
    title: 'Check it review',
    host: 'duck',
    intro: 'A chatbot wrote about penguins for my poster. Check it with the fact card before we use it.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the sentences that are made up.',
      question: 'Tell me about penguins.',
      answer: [
        { text: 'Penguins are birds.', madeUp: false },
        { text: 'Penguins fly south every winter.', madeUp: true },
        { text: 'Penguins are good swimmers.', madeUp: false },
        { text: 'All penguins live at the North Pole.', madeUp: true },
      ],
      factCard: [
        'Penguins are birds, but they cannot fly.',
        'Penguins use their wings to swim fast.',
        'Most penguins live in the south of the world. No penguins live at the North Pole in the wild.',
      ],
      explain: 'Penguins cannot fly, and they do not live at the North Pole. Checking keeps the poster true.',
    },
    celebrate: 'You checked every sentence! Careful work.',
  },
  unplugged: {
    title: 'Show what you learned',
    host: 'bunny',
    intro: 'Let’s show a grown-up what you can do!',
    activity: {
      type: 'talkCard',
      activity: 'Draw a little maze and write the wall rule beside it: if a wall is ahead, turn right, if not, step. Test it together with a finger.',
      picture: 'map',
      question: 'What was your favourite thing you learned in Maker Builders?',
      tip: 'This is a review week. Ask your child to teach you one idea, like debugging, checking an answer or a spinner. Teaching helps them remember.',
    },
    celebrate: 'You talked together!',
  },
});
