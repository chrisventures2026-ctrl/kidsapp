/** Sprouts week 7 · Teach Pip apples · Strand D · Word: Example.
 *  Big idea: Pip learns from the examples we show it. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w07', {
  word: {
    title: 'Example',
    host: 'logic',
    intro: 'Here is a new word. Example!',
    activity: { type: 'wordCard', word: 'Example', picture: 'red-apple', sentence: 'This apple is an example of an apple.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Showing examples',
    host: 'logic',
    intro: 'Watch how we teach the computer.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-apple', say: 'Here is an apple. It is an example.' },
        { picture: 'green-apple', say: 'Here is another apple. Apples can be green too.' },
        { picture: 'banana', say: 'This is not an apple. It goes in the other basket.' },
        { picture: 'computer', say: 'The computer looks at the examples and finds a pattern.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Teach Pip apples',
    host: 'pip',
    intro: 'Show me apples! Put each one in a basket.',
    activity: {
      type: 'teachPip',
      prompt: 'Show Pip: apple, or not an apple?',
      mode: 'apples',
      explain: 'You showed Pip examples. The computer found a pattern in them.',
    },
    celebrate: 'You taught Pip with examples!',
  },
  fix: {
    title: 'A mixed-up example',
    host: 'pip',
    intro: 'Oops! Someone showed me a banana and said apple.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which one is a good apple example?',
      choices: [c('banana', 'Banana'), c('green-apple', 'Green apple'), c('ball', 'Ball')],
      correct: ['green-apple'],
      explain: 'A green apple is an apple. Good examples help Pip learn.',
    },
    celebrate: 'You picked a good example!',
  },
  project: {
    title: 'Pip’s apple basket',
    host: 'duck',
    intro: 'Let’s fill the apple basket. Only apples go in!',
    activity: {
      type: 'sort',
      prompt: 'Is it an apple?',
      items: [
        { ...c('red-apple', 'Red apple'), basket: 'apple' },
        { ...c('orange', 'Orange'), basket: 'not-apple' },
        { ...c('green-apple', 'Green apple'), basket: 'apple' },
        { ...c('banana', 'Banana'), basket: 'not-apple' },
      ],
      baskets: [c('apple', 'Apples', 'basket'), c('not-apple', 'Not apples', 'box')],
      feature: 'apple or not an apple',
    },
    celebrate: 'You made a basket of examples!',
  },
  unplugged: {
    title: 'Fruit clues',
    host: 'logic',
    intro: 'Let’s look at real fruit!',
    activity: {
      type: 'talkCard',
      activity: 'Look at fruit in the kitchen. Find two that are different, like an apple and a banana.',
      picture: 'green-apple',
      question: 'How do you know it is an apple?',
      tip: 'Name the clues together: shape, colour, stem. Examples teach people and computers.',
    },
    celebrate: 'You talked together!',
  },
});
