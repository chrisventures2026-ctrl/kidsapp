/** Builders week 18 · Lemonade stand · Strand D · Word: Prediction.
 *  Big idea: a trend line predicts cups sold from temperature (engines/regression.ts; stored in °F). */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w18', {
  word: {
    title: 'Prediction',
    host: 'logic',
    intro: 'Here is a new word: prediction. A prediction is a careful guess about what will happen. Good predictions use data.',
    activity: { type: 'wordCard', word: 'Prediction', picture: 'lemon', sentence: 'A prediction is a careful guess about what will happen.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Hot days, more cups',
    host: 'duck',
    intro: 'I have a lemonade stand. Watch what I notice about hot days.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'lemon', say: 'Every day, Duck writes down the temperature and how many cups were sold.' },
        { picture: 'chart', say: 'Each day becomes a dot on a chart. Hotter days are further to the right.' },
        { picture: 'sun', say: 'The dots go up as the days get hotter. On hot days, more people want lemonade.' },
        { picture: 'pencil', say: 'A trend line goes through the middle of the dots. It shows the pattern in the data.' },
      ],
    },
    celebrate: 'You spotted the pattern!',
  },
  try: {
    title: 'Draw the trend',
    host: 'duck',
    intro: 'Put my lemonade days on the chart. Watch the line appear. Then predict the cups for an 85 degree day.',
    activity: {
      type: 'trendLine',
      prompt: 'Place the dots, then predict cups at 85°F.',
      points: [
        { tempF: 60, cups: 10 },
        { tempF: 70, cups: 32 },
        { tempF: 75, cups: 44 },
        { tempF: 80, cups: 58 },
        { tempF: 90, cups: 80 },
      ],
      predictAtF: 85,
      unit: 'F',
      explain: 'The line goes up as it gets hotter. At 85°F it predicts about 68 cups. It is a careful guess, not a promise.',
    },
    celebrate: 'You made a prediction from data!',
  },
  fix: {
    title: 'The odd day',
    host: 'duck',
    intro: 'Oops, I think I wrote one day down wrong. Most hot days sold lots of cups. Which day looks odd?',
    activity: {
      type: 'tapChoice',
      prompt: 'Which day does not fit the pattern?',
      choices: [
        c('d60', '60 degrees, 10 cups', 'cloud'),
        c('d75', '75 degrees, 44 cups', 'lemon'),
        c('d90', '90 degrees, 2 cups', 'sun'),
        c('d80', '80 degrees, 58 cups', 'cup'),
      ],
      correct: ['d90'],
      explain: 'The hottest day sold only 2 cups. Maybe Duck wrote it down wrong, or it rained. Check odd data before you use it.',
    },
    celebrate: 'You found the odd day! You checked the data.',
  },
  project: {
    title: 'Plan the lemons',
    host: 'duck',
    intro: 'Tomorrow will be 30 degrees Celsius. Use my lemonade data to predict how many cups to make.',
    activity: {
      type: 'trendLine',
      prompt: 'Place the dots. How many cups at 30°C?',
      points: [
        { tempF: 59, cups: 8 },
        { tempF: 64, cups: 18 },
        { tempF: 72, cups: 38 },
        { tempF: 77, cups: 50 },
        { tempF: 82, cups: 62 },
        { tempF: 91, cups: 82 },
      ],
      predictAtF: 86,
      unit: 'C',
      explain: 'At 30°C the line predicts about 71 cups. Duck can buy lemons for that many, plus a few extra just in case.',
    },
    celebrate: 'You used a prediction to make a plan!',
  },
  unplugged: {
    title: 'Predict and check',
    host: 'bunny',
    intro: 'Let’s make a prediction and check it!',
    activity: {
      type: 'talkCard',
      activity: 'Predict how many cars will pass your window in 2 minutes. Then count them together with a grown-up.',
      picture: 'car',
      question: 'Was your prediction close? What could help you guess better next time?',
      tip: 'Predictions use what we noticed before. They can be close but not exact, and more data usually helps.',
    },
    celebrate: 'You talked together!',
  },
});
