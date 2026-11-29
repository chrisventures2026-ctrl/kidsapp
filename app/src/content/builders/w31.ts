/** Builders week 31 · Is this chart fair? · Strand D · Word: Sample.
 *  Big idea: small samples and picture tricks; each trick has a fix (FR-35). */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w31', {
  word: {
    title: 'Sample',
    host: 'logic',
    intro: 'Here is a new word: sample. A sample is the group you collected data from.',
    activity: { type: 'wordCard', word: 'Sample', picture: 'chart', sentence: 'A sample is the group you collected data from.' },
    celebrate: 'You learned a data word!',
  },
  watch: {
    title: 'Only two people',
    host: 'logic',
    intro: 'Watch how a chart can tell a story that is not quite true.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'chart', say: 'A poster says: “Everyone loves broccoli!” The chart has one big bar.' },
        { picture: 'magnifier', say: 'Look closer. Only two people were asked.' },
        { picture: 'friends', say: 'Two people is a tiny sample. It cannot speak for everyone.' },
        { picture: 'check', say: 'The fix: ask many more people, then draw the chart again.' },
      ],
    },
    celebrate: 'You looked closely!',
  },
  try: {
    title: 'Spot the tiny sample',
    host: 'pip',
    intro: 'My chart says most children like rain best. Look at how many people were asked.',
    activity: {
      type: 'chartLab',
      mode: 'spotTrick',
      prompt: 'Find the trick in this chart.',
      title: 'Favourite weather',
      data: [
        { label: 'Rainy', value: 2, picture: 'rainy' },
        { label: 'Sunny', value: 1, picture: 'sunny' },
        { label: 'Snowy', value: 0, picture: 'snow' },
      ],
      trick: 'tinySample',
      question: 'What makes this chart unfair?',
      choices: [c('tiny', 'Only 3 people asked', 'friends'), c('colours', 'The colours', 'paint'), c('title', 'The title', 'label')],
      correct: ['tiny'],
      explain: 'Only 3 people answered. A bigger sample would give a fairer picture.',
    },
    celebrate: 'You spotted the trick!',
  },
  fix: {
    title: 'The giant picture',
    host: 'pip',
    intro: 'Oops, I drew one picture much bigger. Now it looks like it won. Find the trick.',
    activity: {
      type: 'chartLab',
      mode: 'spotTrick',
      prompt: 'Find the trick, then fix it.',
      title: 'Favourite snack',
      data: [
        { label: 'Cookie', value: 4, picture: 'cookie' },
        { label: 'Apple', value: 5, picture: 'red-apple' },
        { label: 'Cheese', value: 3, picture: 'cheese' },
      ],
      trick: 'pictureSize',
      question: 'Why does cookie look like the winner?',
      choices: [c('big', 'Its picture is bigger', 'cookie'), c('more', 'More people chose it', 'friends'), c('first', 'It comes first', 'list')],
      correct: ['big'],
      explain: 'The cookie picture was drawn bigger. Same-size pictures show apple really has the most votes.',
    },
    celebrate: 'You found the trick and fixed it!',
  },
  project: {
    title: 'Make it fair',
    host: 'duck',
    intro: 'We want to know the class’s favourite game. Which ideas make our chart fair?',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap every idea that makes it fairer.',
      choices: [
        c('many', 'Ask the whole class', 'friends'),
        c('same', 'Same-size pictures', 'square'),
        c('friends-only', 'Ask only best friends', 'heart'),
        c('same-q', 'Same question for everyone', 'question'),
      ],
      correct: ['many', 'same', 'same-q'],
      explain: 'A big sample, the same question and same-size pictures make a fair chart. Asking only friends leaves people out.',
    },
    celebrate: 'You planned a fair chart!',
  },
  unplugged: {
    title: 'Chart detectives',
    host: 'logic',
    intro: 'Let’s hunt for charts in real life!',
    activity: {
      type: 'talkCard',
      activity: 'Look for a chart or a “most people like…” claim on a box, a poster or in a newspaper with a grown-up.',
      picture: 'magnifier',
      question: 'How many people do you think were asked?',
      tip: 'Two good detective questions: “Who was asked?” and “How many?”',
    },
    celebrate: 'You talked together!',
  },
});
