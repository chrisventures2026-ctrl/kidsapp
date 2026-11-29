/** Sprouts week 15 · Brushing-teeth robot · Strand C · Word: Algorithm.
 *  Big idea: everyday jobs are step lists (real-life framing first, then the robot). */
import { c, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w15', {
  word: {
    title: 'Algorithm',
    host: 'logic',
    intro: 'Here is a big new word. Algorithm!',
    activity: { type: 'wordCard', word: 'Algorithm', picture: 'toothbrush', sentence: 'An algorithm is a list of steps to do a job.' },
    celebrate: 'You said a big new word!',
  },
  watch: {
    title: 'Robot brushes teeth',
    host: 'logic',
    intro: 'Watch the robot brush its teeth. It does just what the steps say.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'toothbrush', say: 'Step one: get the toothbrush.' },
        { picture: 'tooth', say: 'Step two: brush. Oh no, the steps forgot the toothpaste!' },
        { picture: 'toothpaste', say: 'We add a step: put on toothpaste. Now the list is better.' },
        { picture: 'cup', say: 'Last step: rinse. The robot follows the list in order.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Teeth steps',
    host: 'pip',
    intro: 'Help me make the brushing algorithm. Put the four steps in order!',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps in order: first to last.',
      cards: [
        c('brush', 'Brush your teeth', 'tooth'),
        c('rinse', 'Rinse with water', 'cup'),
        c('get', 'Get your toothbrush', 'toothbrush'),
        c('paste', 'Put on toothpaste', 'toothpaste'),
      ],
      correctOrder: ['get', 'paste', 'brush', 'rinse'],
      explain: 'Get the brush, add paste, brush, then rinse. That list is an algorithm.',
    },
    celebrate: 'You made an algorithm!',
  },
  fix: {
    title: 'A missing step',
    host: 'pip',
    intro: 'Oops, my steps say: get the brush, brush, rinse. Something is missing!',
    activity: {
      type: 'tapChoice',
      prompt: 'Which step did the robot miss?',
      choices: [c('paste', 'Put on toothpaste', 'toothpaste'), c('hat', 'Put on a hat', 'hat'), c('cookie', 'Eat a cookie', 'cookie')],
      correct: ['paste'],
      explain: 'The toothpaste step was missing. Every step matters in an algorithm.',
    },
    celebrate: 'You found the missing step!',
  },
  project: {
    title: 'Walk to the sink',
    host: 'pip',
    intro: 'Before brushing, I walk to the sink. Make my step list!',
    activity: {
      type: 'robotBuild',
      level: grid(4, 3, [0, 2], [3, 0], [[1, 0], [1, 1], [2, 1]]),
      palette: ['UP', 'RIGHT', 'DOWN'],
      maxBlocks: 5,
      hint: 'Go right three times. Then up, up.',
    },
    celebrate: 'Your algorithm took Pip to the sink! You planned each step.',
  },
  unplugged: {
    title: 'Brushing robot',
    host: 'logic',
    intro: 'Let’s play brushing robot!',
    activity: {
      type: 'talkCard',
      activity: 'At tooth time, tell your grown-up each step. They do only what you say, like a robot.',
      picture: 'brush-teeth',
      question: 'What other jobs have steps, like getting dressed?',
      tip: 'If a step is left out, act it out the silly way. Finding the missing step is debugging.',
    },
    celebrate: 'You talked together!',
  },
});
