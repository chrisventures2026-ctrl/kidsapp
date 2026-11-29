/** Builders week 7 · How sure is Pip? · Strand D · Word: Confidence.
 *  Big idea: the confidence % bar. Sure is not the same as right. */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w07', {
  word: {
    title: 'Confidence',
    host: 'logic',
    intro: 'Here is a new word. Confidence!',
    activity: { type: 'wordCard', word: 'Confidence', picture: 'chart', sentence: 'Confidence is how sure a computer is about its guess.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'The sure bar',
    host: 'duck',
    intro: 'Pip’s guesses come with a bar. Let’s see what the bar shows.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'red-apple', say: 'The computer found a pattern: red and round. The bar says 90% sure: apple.' },
        { picture: 'pear', say: 'This one is a bit like an apple. The bar says 50%. Pip is not very sure.' },
        { picture: 'chart', say: 'A full bar means very sure. A short bar means not very sure.' },
        { picture: 'magnifier', say: 'Even a full bar can be wrong. When it matters, we check!' },
      ],
    },
    celebrate: 'You read the sure bar!',
  },
  try: {
    title: 'Watch the bar',
    host: 'duck',
    intro: 'Teach Pip with examples. Then watch how sure the bar is for each test.',
    activity: {
      type: 'teachPip',
      prompt: 'Teach Pip, then watch the sure bar.',
      mode: 'edge',
      showPercent: true,
      explain: 'The bar shows how sure Pip is. Easy items get a full bar. Tricky items can fool it, even when the bar is high.',
    },
    celebrate: 'You watched the numbers carefully!',
  },
  fix: {
    title: 'Sure but not right',
    host: 'pip',
    intro: 'I was very sure about one of these. But I made a mistake!',
    activity: {
      type: 'tapChoice',
      prompt: 'Which guess is a mistake?',
      choices: [
        c('red-apple', 'Apple, 90% sure'),
        c('tomato', 'Apple, 95% sure'),
        c('banana', 'Banana, 80% sure'),
      ],
      correct: ['tomato'],
      explain: 'A tomato is red and round, so Pip was 95% sure it was an apple. Sure is not the same as right.',
    },
    celebrate: 'You checked, even when Pip was sure!',
  },
  project: {
    title: 'Sure or not sure?',
    host: 'duck',
    intro: 'Sort Pip’s guesses by the bar. Very sure, or not very sure?',
    activity: {
      type: 'sort',
      prompt: 'How sure is Pip?',
      items: [
        { ...c('apple-90', 'Apple, 90% sure', 'red-apple'), basket: 'very' },
        { ...c('pear-50', 'Apple? 50% sure', 'pear'), basket: 'not' },
        { ...c('banana-95', 'Banana, 95% sure', 'banana'), basket: 'very' },
        { ...c('ball-40', 'Apple? 40% sure', 'red-ball'), basket: 'not' },
        { ...c('cat-85', 'Cat, 85% sure', 'cat'), basket: 'very' },
        { ...c('fish-55', 'Bird? 55% sure', 'fish'), basket: 'not' },
      ],
      baskets: [c('very', 'Very sure', 'thumbs-up'), c('not', 'Not very sure', 'thinking')],
      feature: 'how full the sure bar is',
    },
    celebrate: 'You read every bar carefully!',
  },
  unplugged: {
    title: 'Mystery sock',
    host: 'bunny',
    intro: 'Let’s play a guessing game!',
    activity: {
      type: 'talkCard',
      activity: 'A grown-up hides a toy in a sock. Feel it and guess. Say how sure you are: a little, mostly, or very.',
      picture: 'sock',
      question: 'Were you right when you were very sure? Were you ever sure and still wrong?',
      tip: 'Computers show how sure they are with a number. Being sure is not the same as being right, so we still check.',
    },
    celebrate: 'You talked together!',
  },
});
