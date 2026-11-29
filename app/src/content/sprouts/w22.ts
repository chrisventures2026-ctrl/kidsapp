/** Sprouts week 22 · Section project: Teach Pip fairly · Strands D+M · no new word (reviews "Bias").
 *  Big idea: fix an unfair basket and tell the story of it. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w22', {
  word: {
    title: 'Remember: bias',
    host: 'logic',
    intro: 'Remember this word? Bias!',
    activity: { type: 'wordCard', word: 'Bias', picture: 'green-apple', sentence: 'Missing examples can make unfair mistakes.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Duck’s unfair basket',
    host: 'duck',
    intro: 'Watch the story of my apple basket.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'basket', say: 'I made an apple basket to teach Pip.' },
        { picture: 'red-apple', say: 'But I only put in red apples.' },
        { picture: 'green-apple', say: 'Then Pip saw a green apple and was not sure. My basket was unfair.' },
        { picture: 'check', say: 'I added green apples. Now the basket is fair, and Pip learned more.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Fix Pip’s basket',
    host: 'pip',
    intro: 'My basket has only red apples. Help me make it fair!',
    activity: {
      type: 'teachPip',
      prompt: 'Teach Pip, test, then add the missing apples.',
      mode: 'bias',
      explain: 'Adding the missing green apples made Pip’s training fair.',
    },
    celebrate: 'You made Pip’s training fair!',
  },
  fix: {
    title: 'Sort it again',
    host: 'pip',
    intro: 'Oops, a red ball got into my apple basket. Help me sort again.',
    activity: {
      type: 'sort',
      prompt: 'Is it really an apple?',
      items: [
        { ...c('red-ball', 'Red ball'), basket: 'not-apple' },
        { ...c('green-apple', 'Green apple'), basket: 'apple' },
        { ...c('tomato', 'Tomato'), basket: 'not-apple' },
        { ...c('red-apple', 'Red apple'), basket: 'apple' },
        { ...c('green-apple-2', 'Another green apple', 'green-apple'), basket: 'apple' },
        { ...c('lemon', 'Lemon'), basket: 'not-apple' },
      ],
      baskets: [c('apple', 'Apples', 'basket'), c('not-apple', 'Not apples', 'box')],
      feature: 'really an apple, in any colour',
    },
    celebrate: 'You fixed the basket!',
  },
  project: {
    title: 'Tell the story',
    host: 'duck',
    intro: 'Tell the story of the fair basket. Put the pictures in order!',
    activity: {
      type: 'sequence',
      prompt: 'What happened first, next, and last?',
      cards: [
        c('add', 'We add green apples', 'basket'),
        c('red', 'Pip sees red apples', 'red-apple'),
        c('learns', 'Pip knows green apples', 'check'),
        c('unsure', 'Pip is not sure', 'thinking'),
      ],
      correctOrder: ['red', 'unsure', 'add', 'learns'],
      explain: 'Pip saw only red apples, was not sure, we added green ones, and Pip learned. That is fair training.',
    },
    celebrate: 'You told the story of a fair basket! You fixed something unfair.',
  },
  unplugged: {
    title: 'Fair for everyone',
    host: 'logic',
    intro: 'Let’s talk about fair!',
    activity: {
      type: 'talkCard',
      activity: 'Draw the fair apple basket with red and green apples, then tell a grown-up its story.',
      picture: 'basket',
      question: 'What was missing? How did we make it fair?',
      tip: 'Ask: who or what might be left out? Thinking about what is missing is how people make computers fairer.',
    },
    celebrate: 'You talked together!',
  },
});
