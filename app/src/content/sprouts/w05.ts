/** Sprouts week 5 · Same or different? · Strand D · Word: Pattern.
 *  Big idea: sort things by colour into two baskets. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w05', {
  word: {
    title: 'Pattern',
    host: 'logic',
    intro: 'Here is a new word. Pattern!',
    activity: { type: 'wordCard', word: 'Pattern', picture: 'pattern', sentence: 'Red goes with red. That is a pattern.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Duck sorts colours',
    host: 'duck',
    intro: 'Watch me sort. I look at the colour.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-apple', say: 'This apple is red. It goes in the red basket.' },
        { picture: 'leaf', say: 'This leaf is green. It goes in the green basket.' },
        { picture: 'red-ball', say: 'This ball is red. Red basket!' },
        { picture: 'basket', say: 'Same colour, same basket. That is a pattern.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Red or green',
    host: 'duck',
    intro: 'Your turn! Look at the colour.',
    activity: {
      type: 'sort',
      prompt: 'Is it red or green?',
      items: [
        { ...c('red-apple', 'Red apple'), basket: 'red' },
        { ...c('leaf', 'Green leaf'), basket: 'green' },
        { ...c('strawberry', 'Strawberry'), basket: 'red' },
        { ...c('frog', 'Green frog'), basket: 'green' },
      ],
      baskets: [c('red', 'Red basket'), c('green', 'Green basket')],
      feature: 'colour',
    },
    celebrate: 'You found the pattern! You looked at each colour.',
  },
  fix: {
    title: 'One is different',
    host: 'pip',
    intro: 'Oops! I put one thing in the wrong basket.',
    activity: {
      type: 'tapChoice',
      prompt: 'This is the red basket. Which one is not red?',
      choices: [c('red-apple', 'Red apple'), c('frog', 'Green frog'), c('red-ball', 'Red ball')],
      correct: ['frog'],
      explain: 'The frog is green. It goes in the green basket.',
    },
    celebrate: 'You spotted the different one!',
  },
  project: {
    title: 'Yellow or blue',
    host: 'duck',
    intro: 'New colours! Make two baskets.',
    activity: {
      type: 'sort',
      prompt: 'Is it yellow or blue?',
      items: [
        { ...c('banana', 'Banana'), basket: 'yellow' },
        { ...c('whale', 'Blue whale'), basket: 'blue' },
        { ...c('sun', 'Sun'), basket: 'yellow' },
        { ...c('blue-ball', 'Blue ball'), basket: 'blue' },
      ],
      baskets: [c('yellow', 'Yellow basket'), c('blue', 'Blue basket')],
      feature: 'colour',
    },
    celebrate: 'You sorted by colour! You kept going.',
  },
  unplugged: {
    title: 'Sort the socks',
    host: 'duck',
    intro: 'Let’s sort at home!',
    activity: {
      type: 'talkCard',
      activity: 'Sort socks or toys into two piles by colour.',
      picture: 'sock',
      question: 'How are these the same? How are they different?',
      tip: 'Let your child choose the colour rule. Then check each pile together.',
    },
    celebrate: 'You talked together!',
  },
});
