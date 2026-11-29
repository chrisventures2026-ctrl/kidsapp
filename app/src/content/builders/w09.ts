/** Builders week 9 · Real or AI-made? · Strand M · Word: AI-made.
 *  Big idea: some pictures are made by computers; look for clues. Clue-spotting uses labelled picture
 *  descriptions of animals and objects only — never real people. */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w09', {
  word: {
    title: 'AI-made',
    host: 'bunny',
    intro: 'Here is a new word. AI-made!',
    activity: { type: 'wordCard', word: 'AI-made', picture: 'computer', sentence: 'AI-made means made by a computer program, not drawn by a person.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Two cat pictures',
    host: 'bunny',
    intro: 'Here are two cat pictures. Let’s look for clues together.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'crayons', say: 'A person drew this cat with crayons. You can see the crayon lines.' },
        { picture: 'computer', say: 'A computer program made this cat picture. It looks very smooth.' },
        { picture: 'magnifier', say: 'Look closely. This cat has two tails! Odd details can be a clue.' },
        { picture: 'thinking', say: 'Clues help, but not always. The best check is asking: who made this?' },
      ],
    },
    celebrate: 'You looked closely!',
  },
  try: {
    title: 'Spot the clues',
    host: 'bunny',
    intro: 'This dog picture is AI-made. Tap the clues that give it away.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the odd clues.',
      choices: [
        c('five-legs', 'Dog has five legs', 'dog'),
        c('green-tree', 'A green tree', 'tree'),
        c('melted-clock', 'Clock numbers look melted', 'clock'),
        c('blue-sky', 'A sunny blue sky', 'sun'),
      ],
      correct: ['five-legs', 'melted-clock'],
      explain: 'Extra legs and melted numbers are odd details. Computer pictures sometimes get small things like these mixed up.',
    },
    celebrate: 'You found the clues by looking carefully!',
  },
  fix: {
    title: 'Better clues',
    host: 'pip',
    intro: 'I said: “It looks nice, so it is real.” That is not a good clue. Help me find better ones!',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the better clues.',
      choices: [
        c('looks-nice', 'It looks very nice', 'star'),
        c('two-tails', 'Cat has two tails', 'cat'),
        c('wobbly-words', 'Letters on sign are jumbled', 'abc'),
      ],
      correct: ['two-tails', 'wobbly-words'],
      explain: 'People and computers can both make nice pictures. Odd details, like two tails or jumbled letters, are better clues.',
    },
    celebrate: 'You found better clues!',
  },
  project: {
    title: 'Clue detective',
    host: 'bunny',
    intro: 'You are a clue detective! Sort each picture card. Does it have an odd clue?',
    activity: {
      type: 'sort',
      prompt: 'Odd clue, or no clue found?',
      items: [
        { ...c('horse-ears', 'Horse with three ears', 'horse'), basket: 'clue' },
        { ...c('kite', 'Kite in the sky'), basket: 'none' },
        { ...c('jumbled-sign', 'Shop sign, jumbled letters', 'shop'), basket: 'clue' },
        { ...c('teddy', 'Teddy on a bed'), basket: 'none' },
        { ...c('floating-boat', 'Boat floating above water', 'boat'), basket: 'clue' },
        { ...c('cake', 'Cake with three candles'), basket: 'none' },
      ],
      baskets: [c('clue', 'Odd clue', 'magnifier'), c('none', 'No clue found', 'question')],
      feature: 'odd details that can be clues',
    },
    celebrate: 'You looked for clues like a detective!',
  },
  unplugged: {
    title: 'Who made it?',
    host: 'bunny',
    intro: 'Let’s look at pictures together!',
    activity: {
      type: 'talkCard',
      activity: 'Look at pictures in a book or on a box together. Look for who made them: an artist’s name or a note.',
      picture: 'books',
      question: 'How can we find out who made a picture?',
      tip: 'Some AI-made pictures look very real and have no odd clues. Asking where a picture came from is the best check.',
    },
    celebrate: 'You talked together!',
  },
});
