/** Sprouts week 8 · Pip can be wrong · Strand M · Word: Guess.
 *  Big idea: the tomato fools Pip; computers can be wrong. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w08', {
  word: {
    title: 'Guess',
    host: 'logic',
    intro: 'Here is a new word. Guess!',
    activity: { type: 'wordCard', word: 'Guess', picture: 'question', sentence: 'A guess can be right or wrong.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'The tomato',
    host: 'pip',
    intro: 'Watch what happens with this tomato.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'tomato', say: 'Here is a tomato.' },
        { picture: 'red-apple', say: 'It is red and round, like an apple.' },
        { picture: 'computer', say: 'The computer guesses: apple!' },
        { picture: 'tomato', say: 'Oops. It is a tomato. Computers can be wrong.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Test the tomato',
    host: 'pip',
    intro: 'Show me examples. Then see my guess.',
    activity: {
      type: 'teachPip',
      prompt: 'Show Pip some apples. Then test the tomato.',
      mode: 'tomato',
      explain: 'The tomato is red and round, like the apples. The computer can be wrong.',
    },
    celebrate: 'You tested Pip’s guess!',
  },
  fix: {
    title: 'Find the real apple',
    host: 'pip',
    intro: 'I said this tomato is an apple. Hmm.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which one is the real apple?',
      choices: [c('tomato', 'Tomato'), c('red-apple', 'Red apple')],
      correct: ['red-apple'],
      explain: 'Red and round is not enough. We look closely to check.',
    },
    celebrate: 'You checked carefully!',
  },
  project: {
    title: 'Check Pip’s guesses',
    host: 'pip',
    intro: 'I said “apple” for all of these. Let’s check!',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the ones that are not apples.',
      choices: [c('red-apple', 'Red apple'), c('tomato', 'Tomato'), c('red-ball', 'Red ball')],
      correct: ['tomato', 'red-ball'],
      explain: 'Pip can be wrong. We can check, and help Pip learn.',
    },
    celebrate: 'You checked every guess!',
  },
  unplugged: {
    title: 'Guess the fruit',
    host: 'pip',
    intro: 'Let’s play a guessing game!',
    activity: {
      type: 'talkCard',
      activity: 'Hide a fruit in a bag. Feel it without looking, and guess what it is.',
      picture: 'bag',
      question: 'Was your guess right? How did you check?',
      tip: 'Say it is okay to be wrong. People and computers both check their guesses.',
    },
    celebrate: 'You talked together!',
  },
});
