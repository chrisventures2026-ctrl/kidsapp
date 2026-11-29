/** Sprouts week 23 · Bridge week: peek at Builders · Strand C · Word: If.
 *  Big idea: "If it rains, take an umbrella" — a first IF. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w23', {
  word: {
    title: 'If',
    host: 'logic',
    intro: 'Here is a small, strong word. If!',
    activity: { type: 'wordCard', word: 'If', picture: 'umbrella', sentence: 'If it rains, take an umbrella.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Pip looks outside',
    host: 'pip',
    intro: 'Watch me use an if rule. I look outside first!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'eyes', say: 'First, Pip looks outside.' },
        { picture: 'rainy', say: 'It is raining! The rule says: if it rains…' },
        { picture: 'umbrella', say: '…take an umbrella. So Pip takes an umbrella.' },
        { picture: 'sunny', say: 'If it is sunny, Pip takes a sun hat instead. The if rule helps Pip choose.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'It is raining',
    host: 'pip',
    intro: 'The rule is: if it rains, take an umbrella. Look, it is raining!',
    activity: {
      type: 'tapChoice',
      prompt: 'It is raining. What does Pip take?',
      choices: [c('umbrella', 'Umbrella'), c('hat', 'Sun hat'), c('ball', 'Ball')],
      correct: ['umbrella'],
      explain: 'If it rains, take an umbrella. Pip followed the if rule.',
    },
    celebrate: 'You followed the if rule!',
  },
  fix: {
    title: 'Oops, sunny day',
    host: 'pip',
    intro: 'Oops, it is sunny, but I took my umbrella. Which rule should I use?',
    activity: {
      type: 'tapChoice',
      prompt: 'It is sunny. What should Pip take?',
      choices: [c('umbrella', 'Umbrella'), c('hat', 'Sun hat'), c('boots', 'Snow coat', 'coat')],
      correct: ['hat'],
      explain: 'If it is sunny, take a sun hat. If it rains, take an umbrella.',
    },
    celebrate: 'You fixed Pip’s choice!',
  },
  project: {
    title: 'If rules basket',
    host: 'duck',
    intro: 'Use the if rules! Rainy days get an umbrella, sunny days get a hat.',
    activity: {
      type: 'sort',
      prompt: 'What does the if rule say to take?',
      items: [
        { ...c('day-rain', 'Rainy day', 'rainy'), basket: 'umbrella' },
        { ...c('day-sun', 'Sunny day', 'sunny'), basket: 'hat' },
        { ...c('day-storm', 'Stormy day', 'storm'), basket: 'umbrella' },
        { ...c('day-hot', 'Hot sunny day', 'sun'), basket: 'hat' },
      ],
      baskets: [c('umbrella', 'Take an umbrella'), c('hat', 'Take a sun hat')],
      feature: 'the weather and the if rule',
    },
    celebrate: 'You used if rules! In Builders, Pip uses if rules too.',
  },
  unplugged: {
    title: 'If game',
    host: 'logic',
    intro: 'Let’s play the if game!',
    activity: {
      type: 'talkCard',
      activity: 'Make if rules and act them out: “If I clap, you jump.” “If I say ‘sleep’, you lie down.”',
      picture: 'umbrella',
      question: 'What if rules do we use at home, like “if it is cold, wear a coat”?',
      tip: 'An if rule says when to do something. Builders use if rules to help Pip choose what to do.',
    },
    celebrate: 'You talked together!',
  },
});
