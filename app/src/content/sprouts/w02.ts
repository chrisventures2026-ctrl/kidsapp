/** Sprouts week 2 · Pip's senses (warm-up) · Strand D · Word: Sensor.
 *  Big idea: Pip "sees" with a camera, much like our eyes. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w02', {
  word: {
    title: 'Sensor',
    host: 'logic',
    intro: 'Here is a new word. Sensor!',
    activity: { type: 'wordCard', word: 'Sensor', picture: 'camera', sentence: 'A sensor helps Pip notice things.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Pip’s senses',
    host: 'pip',
    intro: 'Watch! This is how I notice things.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'camera', say: 'This is my camera. It is a sensor.' },
        { picture: 'eyes', say: 'You see with your eyes.' },
        { picture: 'sing', say: 'I hear with a microphone.' },
        { picture: 'ear', say: 'You hear with your ears.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'How Pip sees',
    host: 'pip',
    intro: 'I need to see. What do I use?',
    activity: {
      type: 'tapChoice',
      prompt: 'What does Pip use to see?',
      choices: [c('ear', 'Ear'), c('camera', 'Camera'), c('nose', 'Nose')],
      correct: ['camera'],
      explain: 'Pip sees with a camera, a bit like your eyes.',
    },
    celebrate: 'You looked carefully!',
  },
  fix: {
    title: 'Pip mixed up',
    host: 'pip',
    intro: 'Oops! I tried to hear with my camera.',
    activity: {
      type: 'tapChoice',
      prompt: 'What helps Pip hear?',
      choices: [c('camera', 'Camera'), c('microphone', 'Microphone', 'sing'), c('glasses', 'Glasses')],
      correct: ['microphone'],
      explain: 'A microphone is Pip’s sensor for sounds.',
    },
    celebrate: 'You helped Pip fix it!',
  },
  project: {
    title: 'Seeing or hearing',
    host: 'duck',
    intro: 'Let’s sort! Seeing things go in one basket.',
    activity: {
      type: 'sort',
      prompt: 'Is it for seeing or hearing?',
      items: [
        { ...c('eye', 'Eye'), basket: 'see' },
        { ...c('ear', 'Ear'), basket: 'hear' },
        { ...c('camera', 'Camera'), basket: 'see' },
        { ...c('microphone', 'Microphone', 'sing'), basket: 'hear' },
      ],
      baskets: [c('see', 'Seeing', 'look'), c('hear', 'Hearing', 'sound')],
      feature: 'seeing or hearing',
    },
    celebrate: 'You sorted them all! You kept trying.',
  },
  unplugged: {
    title: 'Quiet listening',
    host: 'pip',
    intro: 'Let’s use our ears!',
    activity: {
      type: 'talkCard',
      activity: 'Sit together, close your eyes for a moment, and listen to the sounds around you.',
      picture: 'ear',
      question: 'What did your ears notice? What do your eyes see now?',
      tip: 'Name one sound and one thing you see. Pip’s camera and microphone work a little like eyes and ears.',
    },
    celebrate: 'You talked together!',
  },
});
