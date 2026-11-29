/** Sprouts week 18 · Red apples only · Strand D · Word: Bias.
 *  Big idea: the apple bias lab (DESIGN §2.4) — missing examples cause mistakes. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w18', {
  word: {
    title: 'Bias',
    host: 'logic',
    intro: 'Here is a new word. Bias!',
    activity: { type: 'wordCard', word: 'Bias', picture: 'green-apple', sentence: 'Bias is when missing examples make unfair mistakes.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Only red apples',
    host: 'logic',
    intro: 'Watch what happens when examples are missing.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-apple', say: 'Pip only sees red apples. Red, red, red.' },
        { picture: 'green-apple', say: 'Here is a green apple. The computer is not sure!' },
        { picture: 'thinking', say: 'Hmm, Pip only saw red apples. Let’s show it some green ones!' },
        { picture: 'check', say: 'Now Pip knows green apples are apples too.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'The apple lab',
    host: 'pip',
    intro: 'Teach me with red apples. Then let’s test a green one!',
    activity: {
      type: 'teachPip',
      prompt: 'Teach Pip with red apples, then test a green apple.',
      mode: 'bias',
      explain: 'Pip only saw red apples, so it was not sure. Green examples fixed the mistake.',
    },
    celebrate: 'You fixed Pip’s mistake with new examples!',
  },
  fix: {
    title: 'Every kind of apple',
    host: 'pip',
    intro: 'Oops, my examples are all red. Help me find every kind of apple.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap every apple Pip should see.',
      choices: [c('red-apple', 'Red apple'), c('banana', 'Banana'), c('green-apple', 'Green apple'), c('lemon', 'Lemon')],
      correct: ['red-apple', 'green-apple'],
      explain: 'Red and green apples are both apples. Show Pip every kind.',
    },
    celebrate: 'You found every kind!',
  },
  project: {
    title: 'A fair basket',
    host: 'duck',
    intro: 'Let’s make a fair basket. Every kind of apple goes in!',
    activity: {
      type: 'sort',
      prompt: 'Is it an apple? Any colour counts!',
      items: [
        { ...c('red-apple', 'Red apple'), basket: 'apple' },
        { ...c('leaf', 'Green leaf'), basket: 'not-apple' },
        { ...c('green-apple', 'Green apple'), basket: 'apple' },
        { ...c('red-ball', 'Red ball'), basket: 'not-apple' },
        { ...c('green-apple-2', 'Another green apple', 'green-apple'), basket: 'apple' },
        { ...c('banana', 'Banana'), basket: 'not-apple' },
      ],
      baskets: [c('apple', 'Apples', 'basket'), c('not-apple', 'Not apples', 'box')],
      feature: 'apple or not, in any colour',
    },
    celebrate: 'You made a fair basket! Every kind of apple is in it.',
  },
  unplugged: {
    title: 'Apple colours',
    host: 'logic',
    intro: 'Let’s look for apple colours!',
    activity: {
      type: 'talkCard',
      activity: 'At the shop or in a book, find apples of different colours: red, green and yellow.',
      picture: 'green-apple',
      question: 'If you only ever saw red apples, would you know a green one?',
      tip: 'When examples are missing, people and computers make unfair mistakes. Showing every kind is fairer.',
    },
    celebrate: 'You talked together!',
  },
});
