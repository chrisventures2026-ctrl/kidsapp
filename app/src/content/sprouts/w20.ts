/** Sprouts week 20 · 4-card story recipe · Strand L · Word: Prompt.
 *  Big idea: who + action + place + mood makes a story. */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w20', {
  word: {
    title: 'Prompt',
    host: 'logic',
    intro: 'Remember this word? Prompt!',
    activity: { type: 'wordCard', word: 'Prompt', picture: 'book', sentence: 'A prompt is like a recipe of cards that tells the computer what story you want.' },
    celebrate: 'You said the word again!',
  },
  watch: {
    title: 'Bunny’s story recipe',
    host: 'bunny',
    intro: 'Watch me make a story recipe with four cards!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'cat', say: 'Card one, who: Logic the cat.' },
        { picture: 'rocket', say: 'Card two, what happens: builds a rocket.' },
        { picture: 'space', say: 'Card three, where: in space.' },
        { picture: 'silly', say: 'Card four, the mood: silly! Four cards make one story.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Three cards',
    host: 'bunny',
    intro: 'Pick who, what happens, and where. Then listen!',
    activity: { type: 'storyCards', prompt: 'Pick who, what happens, and where.', slots: ['who', 'action', 'place'] },
    celebrate: 'You made a three-card story!',
  },
  fix: {
    title: 'A missing card',
    host: 'bunny',
    intro: 'Oops, my story has who, what and where. It has no feeling yet.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which card is missing from the recipe?',
      choices: [c('mood', 'A mood card', 'happy'), c('who', 'Another who card', 'robot'), c('place', 'Another place card', 'beach')],
      correct: ['mood'],
      explain: 'A mood card tells how the story feels. Who, action, place and mood make the recipe.',
    },
    celebrate: 'You fixed the recipe!',
  },
  project: {
    title: 'Four-card story',
    host: 'bunny',
    intro: 'Make your own story recipe. Pick all four cards!',
    activity: { type: 'storyCards', prompt: 'Pick who, what happens, where, and the mood.', slots: ['who', 'action', 'place', 'mood'] },
    celebrate: 'You made a four-card story! Your cards made the story.',
  },
  unplugged: {
    title: 'Family story recipe',
    host: 'bunny',
    intro: 'Let’s cook up a story together!',
    activity: {
      type: 'talkCard',
      activity: 'Each person picks one part: who, what happens, where, and the mood. Then tell the story together.',
      picture: 'book',
      question: 'Which card would you change to make it silly?',
      tip: 'Change one card at a time and hear how the story changes. Clear cards give the story you want.',
    },
    celebrate: 'You talked together!',
  },
});
