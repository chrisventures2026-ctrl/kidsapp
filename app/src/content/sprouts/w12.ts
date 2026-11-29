/** Sprouts week 12 · Checkpoint week · all strands · no new word.
 *  Review games only (the 3-picture checkpoint itself lives in checkpoints.ts). */
import { arrows, c, cell, grid, sixLessons } from '../build.js';

export default sixLessons('sprouts-w12', {
  word: {
    title: 'Remember: robot',
    host: 'logic',
    intro: 'Remember our first word? Robot!',
    activity: { type: 'wordCard', word: 'Robot', picture: 'robot', sentence: 'A robot is a machine that follows steps.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Watch again',
    host: 'pip',
    intro: 'Here are my arrows. Where will I stop?',
    activity: {
      type: 'robotWatch',
      level: grid(3, 3, [0, 0], [1, 2]),
      program: arrows('DOWN', 'DOWN', 'RIGHT'),
      question: 'Where will Pip stop?',
      choices: [cell(1, 2), cell(0, 2), cell(2, 0)],
    },
    celebrate: 'You followed every step!',
  },
  try: {
    title: 'Sort again',
    host: 'duck',
    intro: 'Let’s sort again. Look at the colour!',
    activity: {
      type: 'sort',
      prompt: 'Is it red or yellow?',
      items: [
        { ...c('strawberry', 'Strawberry'), basket: 'red' },
        { ...c('banana', 'Banana'), basket: 'yellow' },
        { ...c('red-ball', 'Red ball'), basket: 'red' },
        { ...c('lemon', 'Lemon'), basket: 'yellow' },
      ],
      baskets: [c('red', 'Red basket'), c('yellow', 'Yellow basket')],
      feature: 'colour',
    },
    celebrate: 'You found the pattern again!',
  },
  fix: {
    title: 'Fix it again',
    host: 'pip',
    intro: 'Oops, I bumped a rock! One arrow is wrong.',
    activity: {
      type: 'robotFix',
      level: grid(3, 2, [0, 0], [2, 1], [[1, 1]]),
      program: arrows('RIGHT', 'DOWN', 'DOWN'),
      bugIndex: 1,
      palette: ['RIGHT', 'DOWN'],
      hint: 'Pip bumped the rock at step 2. Which arrow should change?',
    },
    celebrate: 'You found the bug and fixed it!',
  },
  project: {
    title: 'Grow a flower',
    host: 'duck',
    intro: 'Growing a flower has steps. What comes first?',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps in order: first, next, last.',
      cards: [c('water', 'Water the seed', 'water'), c('flower', 'A flower grows'), c('seed', 'Plant a seed')],
      correctOrder: ['seed', 'water', 'flower'],
      explain: 'First plant, next water, last the flower grows.',
    },
    celebrate: 'You put the steps in order!',
  },
  unplugged: {
    title: 'Word Book time',
    host: 'logic',
    intro: 'Let’s look at the Word Book together!',
    activity: {
      type: 'talkCard',
      activity: 'Look through the Word Book together and say each word out loud.',
      picture: 'word-book',
      question: 'Which word do you like best? What does it mean?',
      tip: 'Let your child explain in their own words. There is no test — just talk.',
    },
    celebrate: 'You talked together!',
  },
});
