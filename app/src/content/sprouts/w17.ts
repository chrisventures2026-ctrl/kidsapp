/** Sprouts week 17 · Teach Pip two kinds · Strand D · Word: Training.
 *  Big idea: cat vs fish — more varied examples teach better. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w17', {
  word: {
    title: 'Training',
    host: 'logic',
    intro: 'Here is a new word. Training!',
    activity: { type: 'wordCard', word: 'Training', picture: 'fish', sentence: 'Training means showing a computer lots of examples.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'One cat is not enough',
    host: 'logic',
    intro: 'Watch what happens with only one example.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'cat', say: 'We show the computer one small cat.' },
        { picture: 'fish', say: 'And one fish. That is not much training.' },
        { picture: 'tiger', say: 'Here is a tiger. It is a big cat, but the computer is not sure.' },
        { picture: 'lion', say: 'Let’s show lots of different cats. Then it finds a better pattern.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Train Pip',
    host: 'pip',
    intro: 'Train me with lots of kinds of apples. Put each one in a basket!',
    activity: {
      type: 'teachPip',
      prompt: 'Train Pip: apple, or not an apple?',
      mode: 'apples',
      explain: 'You showed red and green apples. Different examples teach Pip better.',
    },
    celebrate: 'You trained Pip with lots of examples!',
  },
  fix: {
    title: 'Pip is not sure',
    host: 'pip',
    intro: 'Hmm, I only saw one fish. Now I am not sure about this new fish.',
    activity: {
      type: 'tapChoice',
      prompt: 'What helps Pip learn fish better?',
      choices: [c('many', 'Lots of different fish', 'fish'), c('same', 'The same cat again', 'cat'), c('none', 'No more examples', 'cross')],
      correct: ['many'],
      explain: 'Lots of different fish teach Pip what all fish look like.',
    },
    celebrate: 'You picked a good way to train!',
  },
  project: {
    title: 'Cats and fish',
    host: 'duck',
    intro: 'Let’s make training baskets. Cats go here, fish go there!',
    activity: {
      type: 'sort',
      prompt: 'Is it a cat or a fish?',
      items: [
        { ...c('cat', 'Small cat'), basket: 'cats' },
        { ...c('fish', 'Blue fish'), basket: 'fishes' },
        { ...c('tiger', 'Tiger, a big cat'), basket: 'cats' },
        { ...c('tropical-fish', 'Stripy fish'), basket: 'fishes' },
        { ...c('lion', 'Lion, a big cat'), basket: 'cats' },
        { ...c('shark', 'Shark, a big fish'), basket: 'fishes' },
      ],
      baskets: [c('cats', 'Cats', 'cat'), c('fishes', 'Fish', 'fish')],
      feature: 'cat or fish',
    },
    celebrate: 'You made varied training baskets! You looked closely at each one.',
  },
  unplugged: {
    title: 'Many kinds',
    host: 'logic',
    intro: 'Let’s find lots of kinds!',
    activity: {
      type: 'talkCard',
      activity: 'Look in a picture book or outside for different kinds of one thing, like dogs, birds or leaves.',
      picture: 'books',
      question: 'How are they different? How are they the same?',
      tip: 'Seeing many different examples is how children and computers learn what a group is.',
    },
    celebrate: 'You talked together!',
  },
});
