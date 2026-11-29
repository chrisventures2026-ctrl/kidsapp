/** Sprouts week 16 · Count the weather · Strand D · Word: Data.
 *  Big idea: count and chart; find the most common (engines/stats.ts). */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w16', {
  word: {
    title: 'Data',
    host: 'logic',
    intro: 'Here is a new word. Data!',
    activity: { type: 'wordCard', word: 'Data', picture: 'chart', sentence: 'Data is things we count or notice and keep.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Duck counts weather',
    host: 'duck',
    intro: 'Watch me count the weather!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'sunny', say: 'Monday was sunny. I put one sun on my chart.' },
        { picture: 'rainy', say: 'Tuesday was rainy. One rain cloud.' },
        { picture: 'sunny', say: 'Wednesday was sunny again. Now there are two suns.' },
        { picture: 'chart', say: 'The tallest line has the most. Counting gives us data!' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Count five days',
    host: 'duck',
    intro: 'Tap each day’s weather onto the chart. Then find the most!',
    activity: {
      type: 'weatherCount',
      prompt: 'Tap each day. Which weather happened most?',
      days: ['SUNNY', 'RAINY', 'SUNNY', 'CLOUDY', 'SUNNY'],
      explain: 'Sunny came three times. That is the most common weather.',
    },
    celebrate: 'You counted the data!',
  },
  fix: {
    title: 'Count again',
    host: 'duck',
    intro: 'Oops, I said rainy was the most. Let’s look at my chart again.',
    activity: {
      type: 'tapChoice',
      prompt: 'Sun, sun, sun, rain. Which happened most?',
      choices: [c('sunny', 'Sunny'), c('rainy', 'Rainy'), c('cloudy', 'Cloudy')],
      correct: ['sunny'],
      explain: 'Three suns and one rain. Sunny is the most. Counting carefully fixes mistakes.',
    },
    celebrate: 'You counted carefully!',
  },
  project: {
    title: 'A week of weather',
    host: 'duck',
    intro: 'Here is a whole week of weather. Make the chart!',
    activity: {
      type: 'weatherCount',
      prompt: 'Tap all seven days. Which weather happened most?',
      days: ['RAINY', 'CLOUDY', 'RAINY', 'SUNNY', 'RAINY', 'CLOUDY', 'RAINY'],
      explain: 'Rainy came four times. It was a rainy week!',
    },
    celebrate: 'You made a weather chart! You looked at every day.',
  },
  unplugged: {
    title: 'Weather chart',
    host: 'duck',
    intro: 'Let’s count the real weather!',
    activity: {
      type: 'talkCard',
      activity: 'Each morning this week, look outside together and draw a sun, cloud or rain on paper.',
      picture: 'chart',
      question: 'At the end of the week, which weather did we see most?',
      tip: 'Line the pictures up in rows so the longest row is easy to see. That is a picture chart.',
    },
    celebrate: 'You talked together!',
  },
});
