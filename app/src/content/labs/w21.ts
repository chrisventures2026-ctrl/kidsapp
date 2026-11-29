/** Labs week 21 · Real or AI? A closer look · Strand M · Word: Synthetic.
 *  Big idea: clues in labelled, bundled AI-made images (FR-24). Never real people: animals, places and objects only. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w21', {
  word: {
    title: 'Synthetic',
    host: 'logic',
    intro: 'This week’s word is synthetic. A synthetic image is made by a computer to look real. Every AI-made picture this week is labelled, so you can learn its clues safely.',
    activity: {
      type: 'wordCard',
      word: 'Synthetic',
      picture: 'computer',
      sentence: 'A synthetic picture is made by a computer to look like a real photo.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'A clue tour',
    host: 'pip',
    intro: 'Here is a labelled AI-made picture of a cat on a sofa. Follow the tour of clues. Notice that each clue is small.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'ai-cat', say: 'This picture is labelled “AI-made”. At first glance it looks like a normal photo.' },
        { picture: 'ai-cat-paw', say: 'Clue one: count the toes. One paw has seven, which is more than a real cat front paw.' },
        { picture: 'ai-cat-sofa', say: 'Clue two: the fur blends into the sofa, with no clear edge.' },
        { picture: 'ai-cat-shadow', say: 'Clue three: the cat’s shadow falls one way and the lamp’s shadow the other.' },
        { picture: 'magnifying-glass', say: 'One clue is not proof. Several clues together, plus the label, tell you more.' },
      ],
    },
    celebrate: 'You looked closely at every clue.',
  },
  try: {
    title: 'Street scene clues',
    host: 'pip',
    intro: 'This labelled AI-made picture shows a busy street with shops. Some details are normal, and some are clues. Tap every clue.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap every clue that the street picture is AI-made.',
      choices: [
        c('sign', 'Shop sign with jumbled letters', 'ai-sign'),
        c('lamp', 'Lamp post melts into wall', 'ai-lamp'),
        c('cars', 'Cars parked on the road', 'ai-street'),
        c('window', 'Windows of different sizes', 'ai-window'),
        c('sky', 'A cloudy sky', 'ai-sky'),
      ],
      correct: ['sign', 'lamp'],
      explain: 'AI images often get writing and the edges where objects meet wrong. Parked cars, uneven windows and clouds appear in real photos too.',
    },
    celebrate: 'You told clues apart from normal details.',
  },
  fix: {
    title: 'Sharp is not real',
    host: 'duck',
    intro: 'Pip decided a picture of a fox in snow was real because it looks sharp and detailed. That is not a good reason. Pick the checks that tell you more.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the checks that really help.',
      choices: [
        c('label', 'Look for an AI label', 'tag'),
        c('source', 'Find who posted it first', 'magnifying-glass'),
        c('details', 'Check paws, edges and shadows', 'eye'),
        c('sharp', 'It looks sharp, so real', 'cross'),
        c('likes', 'Many people liked it', 'thumbs-up'),
      ],
      correct: ['label', 'source', 'details'],
      explain: 'AI-made images can be very sharp, and many likes prove nothing. Labels, the first source and small details are better evidence.',
    },
    celebrate: 'You chose real evidence over a feeling.',
  },
  project: {
    title: 'Clue or not?',
    host: 'bunny',
    intro: 'You are making a clue guide for younger children. Sort each detail: is it a useful clue, or something real photos have too?',
    activity: {
      type: 'sort',
      prompt: 'Sort each detail into the right basket.',
      items: [
        { ...c('toes', 'Extra toes on a paw', 'ai-cat-paw'), basket: 'clue' },
        { ...c('text', 'Writing that makes no sense', 'ai-sign'), basket: 'clue' },
        { ...c('shadow', 'Shadows pointing different ways', 'ai-cat-shadow'), basket: 'clue' },
        { ...c('blur', 'A blurry background', 'ai-sky'), basket: 'normal' },
        { ...c('bright', 'Bright, bold colours', 'ai-street'), basket: 'normal' },
        { ...c('dog', 'A dog wearing a scarf', 'dog'), basket: 'normal' },
      ],
      baskets: [c('clue', 'Useful clue', 'magnifying-glass'), c('normal', 'Real photos too', 'camera')],
      feature: 'whether the detail is a sign of an AI-made image',
    },
    celebrate: 'Your clue guide will help younger children.',
  },
  unplugged: {
    title: 'Why label it?',
    host: 'logic',
    intro: 'Talk about labels on AI-made pictures.',
    activity: {
      type: 'talkCard',
      activity: 'With a grown-up, talk about places you see pictures: books, adverts, games and websites. Which of them might use AI-made pictures?',
      picture: 'tag',
      question: 'Should AI-made pictures always carry a label? Who should add it?',
      tip: 'Labels help everyone decide what to trust. Making fake pictures of real people can hurt them, so we never do it.',
    },
    celebrate: 'You talked about fairness and honesty.',
  },
});
