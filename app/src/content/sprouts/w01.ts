/** Sprouts week 1 · Meet Pip (warm-up) · Strand M · Word: Robot.
 *  Big idea: a robot is a machine people built; it follows steps. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w01', {
  word: {
    title: 'Robot',
    host: 'logic',
    intro: 'Here is a new word. Robot!',
    activity: { type: 'wordCard', word: 'Robot', picture: 'robot', sentence: 'Pip is a robot. People built Pip.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Meet Pip',
    host: 'pip',
    intro: 'Hello, I am Pip! Watch and listen.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'pip', say: 'Hi! I am Pip. I am a robot.' },
        { picture: 'gear', say: 'People built me. I am a machine.' },
        { picture: 'list', say: 'I follow steps, one at a time.' },
        { picture: 'wave', say: 'Let’s learn together!' },
      ],
    },
    celebrate: 'You watched and listened!',
  },
  try: {
    title: 'Find the robot',
    host: 'pip',
    intro: 'Look at the pictures. Which one is a robot?',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the robot.',
      choices: [c('teddy', 'Teddy'), c('robot', 'Robot'), c('cat', 'Cat')],
      correct: ['robot'],
      explain: 'That is a robot. People built it.',
    },
    celebrate: 'You looked carefully!',
  },
  fix: {
    title: 'Pip mixed up',
    host: 'pip',
    intro: 'Oops! I said a flower is a machine.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the machine.',
      choices: [c('flower', 'Flower'), c('dog', 'Dog'), c('car', 'Car')],
      correct: ['car'],
      explain: 'A car is a machine. People built it. A flower grows.',
    },
    celebrate: 'You helped Pip fix it!',
  },
  project: {
    title: 'Machines and living things',
    host: 'pip',
    intro: 'Let’s sort! Machines go in one basket.',
    activity: {
      type: 'sort',
      prompt: 'Is it a machine, or is it alive?',
      items: [
        { ...c('robot', 'Robot'), basket: 'machine' },
        { ...c('cat', 'Cat'), basket: 'living' },
        { ...c('car', 'Car'), basket: 'machine' },
        { ...c('tree', 'Tree'), basket: 'living' },
      ],
      baskets: [c('machine', 'Machine', 'gear'), c('living', 'Living thing', 'sprout')],
      feature: 'machine or living thing',
    },
    celebrate: 'You sorted them all! You took your time.',
  },
  unplugged: {
    title: 'Find a machine',
    host: 'pip',
    intro: 'Let’s look for machines at home!',
    activity: {
      type: 'talkCard',
      activity: 'Walk around your home together and find one machine, like a lamp or a clock.',
      picture: 'lamp',
      question: 'What machine did we find? What does it do?',
      tip: 'Point to its button or switch. Machines do the steps people built them to do.',
    },
    celebrate: 'You talked together!',
  },
});
