/** Sprouts week 19 · Sure is not right · Strand M · Word: Clue.
 *  Big idea: Pip is sure about the tomato and still wrong; what clue could help? */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w19', {
  word: {
    title: 'Clue',
    host: 'logic',
    intro: 'Here is a new word. Clue!',
    activity: { type: 'wordCard', word: 'Clue', picture: 'magnifier', sentence: 'A clue is something that helps you find the answer.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Pip is very sure',
    host: 'logic',
    intro: 'Watch Pip look at something red and round.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'tomato', say: 'Pip looks at this. It is red and round, with a stem.' },
        { picture: 'red-apple', say: 'Pip says: apple! Pip is very sure.' },
        { picture: 'tomato', say: 'But it is a tomato. Being sure is not the same as being right.' },
        { picture: 'magnifier', say: 'A new clue could help, like looking inside.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Is it an apple?',
    host: 'pip',
    intro: 'I am very sure about this one. Is it really an apple?',
    activity: {
      type: 'teachPip',
      prompt: 'Pip is sure this is an apple. Is it?',
      mode: 'tomato',
      explain: 'Pip was sure, but it is a tomato. Sure is not the same as right.',
    },
    celebrate: 'You checked, even when Pip was sure!',
  },
  fix: {
    title: 'Find a clue',
    host: 'pip',
    intro: 'Red and round fooled me. What clue could help?',
    activity: {
      type: 'tapChoice',
      prompt: 'Which clues tell a tomato from an apple? Tap two.',
      choices: [
        c('red', 'It is red', 'red'),
        c('inside', 'Look inside it', 'magnifier'),
        c('round', 'It is round', 'circle'),
        c('grows', 'Where does it grow?', 'tree'),
      ],
      correct: ['inside', 'grows'],
      explain: 'Apples and tomatoes are both red and round. Looking inside, or where it grows, are new clues.',
    },
    celebrate: 'You found clues that help!',
  },
  project: {
    title: 'Really an apple?',
    host: 'duck',
    intro: 'Pip is sure all of these are apples. Let’s check!',
    activity: {
      type: 'tapChoice',
      prompt: 'Which ones are really apples?',
      choices: [c('red-apple', 'Red apple'), c('tomato', 'Tomato'), c('green-apple', 'Green apple'), c('red-ball', 'Red ball')],
      correct: ['red-apple', 'green-apple'],
      explain: 'The tomato and the red ball look like apples, but they are not. Sure is not right.',
    },
    celebrate: 'You checked each one carefully!',
  },
  unplugged: {
    title: 'Clue game',
    host: 'logic',
    intro: 'Let’s play a clue game!',
    activity: {
      type: 'talkCard',
      activity: 'Hide a toy in a bag. Give one clue at a time while your child guesses what it is.',
      picture: 'magnifier',
      question: 'Can someone be very sure and still be wrong?',
      tip: 'Make one sure-but-wrong guess on purpose, then find a new clue together. Computers can be sure and wrong too.',
    },
    celebrate: 'You talked together!',
  },
});
