/** Sprouts week 10 · Ask a grown-up · Strand M · Word: Safe.
 *  Big idea: when a screen asks something strange, ask a grown-up. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w10', {
  word: {
    title: 'Safe',
    host: 'logic',
    intro: 'Here is a new word. Safe!',
    activity: { type: 'wordCard', word: 'Safe', picture: 'heart', sentence: 'Asking a grown-up keeps us safe.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Bunny asks',
    host: 'bunny',
    intro: 'Watch what I do.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'tablet', say: 'A screen asks me: what is your name?' },
        { picture: 'hand', say: 'Hmm. That is a strange question. I stop.' },
        { picture: 'grown-up', say: 'I ask a grown-up.' },
        { picture: 'heart', say: 'Asking is always okay.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'What do you do?',
    host: 'bunny',
    intro: 'A screen asks for your name. What do you do?',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap what you do.',
      choices: [c('ask', 'Ask a grown-up', 'grown-up'), c('type', 'Type my name', 'tablet')],
      correct: ['ask'],
      explain: 'A grown-up helps with strange questions.',
    },
    celebrate: 'Good thinking! You chose to ask.',
  },
  fix: {
    title: 'Next time',
    host: 'pip',
    intro: 'Oops! A pop-up came, and I tapped it.',
    activity: {
      type: 'tapChoice',
      prompt: 'What should Pip do next time?',
      choices: [c('tap', 'Tap it again', 'point'), c('ask', 'Ask a grown-up', 'grown-up')],
      correct: ['ask'],
      explain: 'Next time, Pip stops and asks a grown-up.',
    },
    celebrate: 'You helped Pip make a plan!',
  },
  project: {
    title: 'Ask or okay?',
    host: 'bunny',
    intro: 'Let’s sort! Some things need a grown-up.',
    activity: {
      type: 'sort',
      prompt: 'Ask a grown-up, or okay to tap?',
      items: [
        { ...c('name', 'Asks your name', 'speech'), basket: 'ask' },
        { ...c('paint', 'Pick a colour'), basket: 'okay' },
        { ...c('house', 'Asks where you live'), basket: 'ask' },
        { ...c('puzzle', 'Play the puzzle'), basket: 'okay' },
      ],
      baskets: [c('ask', 'Ask a grown-up', 'grown-up'), c('okay', 'Okay to tap', 'thumbs-up')],
      feature: 'whether to ask a grown-up',
    },
    celebrate: 'You made safe choices! You thought it through.',
  },
  unplugged: {
    title: 'Our ask signal',
    host: 'bunny',
    intro: 'Let’s make a family signal!',
    activity: {
      type: 'talkCard',
      activity: 'Choose a family “ask me” signal together, like a thumbs up or a tap on the shoulder.',
      picture: 'thumbs-up',
      question: 'What would you do if a screen asked something strange?',
      tip: 'Praise asking. Say: you can always ask me, and you will never be in trouble for asking.',
    },
    celebrate: 'You talked together!',
  },
});
