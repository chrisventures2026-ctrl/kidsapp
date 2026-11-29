/** Sprouts week 9 · Pick a story card · Strand L · Word: Prompt.
 *  Big idea: picking cards changes the story. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w09', {
  word: {
    title: 'Prompt',
    host: 'logic',
    intro: 'Here is a new word. Prompt!',
    activity: { type: 'wordCard', word: 'Prompt', picture: 'book', sentence: 'A prompt tells the computer what you want.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Bunny picks cards',
    host: 'bunny',
    intro: 'Watch me pick story cards!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'robot', say: 'I pick a card: Pip!' },
        { picture: 'beach', say: 'I pick a place: the beach!' },
        { picture: 'book', say: 'The story is about Pip at the beach.' },
        { picture: 'forest', say: 'New card, new story. Now Pip is in the forest!' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Pick who',
    host: 'bunny',
    intro: 'Your turn! Pick who is in the story.',
    activity: { type: 'storyCards', prompt: 'Who is in the story?', slots: ['who'] },
    celebrate: 'You picked a card and made a story!',
  },
  fix: {
    title: 'The wrong card',
    host: 'bunny',
    intro: 'Oops! I wanted a beach story, but picked another card.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which card makes a beach story?',
      choices: [c('MAGIC_FOREST', 'The forest', 'forest'), c('SUNNY_BEACH', 'The beach', 'beach'), c('SPACE_STATION', 'Space', 'rocket')],
      correct: ['SUNNY_BEACH'],
      explain: 'The beach card makes a beach story. The card you pick changes the story.',
    },
    celebrate: 'You fixed the card!',
  },
  project: {
    title: 'Two-card story',
    host: 'bunny',
    intro: 'Pick two cards: who, and where. Then listen!',
    activity: { type: 'storyCards', prompt: 'Pick who, then pick where.', slots: ['who', 'place'] },
    celebrate: 'You made your own story!',
  },
  unplugged: {
    title: 'Story time',
    host: 'bunny',
    intro: 'Let’s tell a story together!',
    activity: {
      type: 'talkCard',
      activity: 'Tell a short story together. Take turns picking who is in it and where it happens.',
      picture: 'book',
      question: 'What happens if we change the place?',
      tip: 'Swap just one thing at a time and notice how the story changes. That is what a prompt does.',
    },
    celebrate: 'You talked together!',
  },
});
