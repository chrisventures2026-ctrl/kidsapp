/** Builders week 17 · Spin and guess · Strand D · Word: Probability.
 *  Big idea: guess, then spin; tallies settle over many spins (engines/stats.ts spin/spinTally). */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w17', {
  word: {
    title: 'Probability',
    host: 'logic',
    intro: 'Here is a new word: probability. Probability is how likely something is to happen. Some things are very likely, and some are not.',
    activity: { type: 'wordCard', word: 'Probability', picture: 'question', sentence: 'Probability is how likely something is to happen.' },
    celebrate: 'You learned a big new word!',
  },
  watch: {
    title: 'The weather spinner',
    host: 'pip',
    intro: 'Watch my weather spinner. Big parts come up more often than small parts.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'sun', say: 'This spinner has a big sunny part. It covers most of the wheel.' },
        { picture: 'rain', say: 'The rainy part is smaller. The cloudy part is the smallest.' },
        { picture: 'question', say: 'One spin can land anywhere. It might land on cloudy!' },
        { picture: 'chart', say: 'But after lots of spins, sunny comes up the most. The tally matches the sizes.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Guess, then spin',
    host: 'pip',
    intro: 'Look at the spinner. Guess which weather will come up most. Then spin 10 times and count.',
    activity: {
      type: 'spinner',
      prompt: 'Guess which comes up most, then spin.',
      counts: { SUNNY: 6, RAINY: 3, CLOUDY: 1 },
      spins: 10,
      explain: 'Sunny has the biggest part, so it is most likely. With only 10 spins, the tally can still surprise you.',
    },
    celebrate: 'You made a guess and tested it!',
  },
  fix: {
    title: 'One spin is not enough',
    host: 'pip',
    intro: 'Oops, I spun once and got rainy. So I said rainy is the most likely. Was that a good plan?',
    activity: {
      type: 'tapChoice',
      prompt: 'How can Pip find out what is most likely?',
      choices: [c('many', 'Spin many times', 'repeat'), c('once', 'Trust one spin', 'rain'), c('stop', 'Stop spinning', 'stop')],
      correct: ['many'],
      explain: 'One spin can land anywhere. Spinning many times and counting shows what is most likely.',
    },
    celebrate: 'You fixed Pip’s plan! More tries tell us more.',
  },
  project: {
    title: '100 spins',
    host: 'duck',
    intro: 'This spinner has a big rainy part. Make your guess, then spin 100 times. Watch the tally settle down.',
    activity: {
      type: 'spinner',
      prompt: 'Guess the most common weather. Then spin 100 times.',
      counts: { SUNNY: 2, RAINY: 5, CLOUDY: 3 },
      spins: 100,
      explain: 'After 100 spins, rainy comes up about half the time. That matches the spinner, because rainy is half of the wheel.',
    },
    celebrate: 'You saw the tally settle! You were patient and counted.',
  },
  unplugged: {
    title: 'Coin flip tally',
    host: 'bunny',
    intro: 'Let’s flip a coin and keep a tally!',
    activity: {
      type: 'talkCard',
      activity: 'Flip a coin 20 times with a grown-up. Make a tally mark for heads or tails each time.',
      picture: 'chart',
      question: 'Did heads and tails come up about the same? Would 100 flips be closer?',
      tip: 'A few tries can be lopsided by chance. Many tries usually come close to how likely each one really is.',
    },
    celebrate: 'You talked together!',
  },
});
