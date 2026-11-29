/** Labs week 23 · Section project: Data detective report · Strands D+M · no new word (reviews "Axis").
 *  Big idea: find and fix a misleading chart, then explain the fix in a short report. Data made up. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w23', {
  word: {
    title: 'Remember: axis',
    host: 'logic',
    intro: 'This week you are a data detective. Your main tool is a word you already know: axis. Where the axis starts, and what range it covers, can change the whole story.',
    activity: {
      type: 'wordCard',
      word: 'Axis',
      picture: 'chart',
      sentence: 'Check the axis first: where it starts and what range it shows.',
    },
    celebrate: 'Word remembered. Detective kit ready.',
  },
  watch: {
    title: 'Case file one',
    host: 'pip',
    intro: 'A made-up phone game advert says “Twice as many players love our game!”. The pictures are different sizes. Look at the real numbers.',
    activity: {
      type: 'chartLab',
      mode: 'spotTrick',
      prompt: 'Compare the numbers with the size of the pictures.',
      title: 'Players who rated the game 5 stars',
      data: [
        { label: 'Other game', value: 40, picture: 'star' },
        { label: 'Our game', value: 48, picture: 'star' },
      ],
      trick: 'pictureSize',
      question: 'Is “twice as many” true?',
      choices: [c('no', 'No, 48 is not 80', 'cross'), c('yes', 'Yes, the star is bigger', 'star')],
      correct: ['no'],
      explain: '48 is only a little more than 40. Growing a picture in width and height makes it look far bigger than the real difference.',
    },
    celebrate: 'You checked the numbers, not the pictures.',
  },
  try: {
    title: 'The main case',
    host: 'pip',
    intro: 'Here is your main case. A made-up school club poster says the new lunch menu made everyone much happier. Find every trick on this chart.',
    activity: {
      type: 'chartLab',
      mode: 'spotTrick',
      prompt: 'Tap every trick you can find in this chart.',
      title: 'Happy with lunch: old vs new menu (5 asked)',
      data: [
        { label: 'Old menu', value: 3 },
        { label: 'New menu', value: 4 },
      ],
      trick: 'cutAxis',
      axisFrom: 2,
      question: 'Which tricks does this chart use?',
      choices: [
        c('axis', 'The axis starts at 2', 'chart'),
        c('tiny', 'Only 5 people asked', 'numbers'),
        c('pics', 'Pictures of different sizes', 'star'),
      ],
      correct: ['axis', 'tiny'],
      explain: 'Two tricks: the axis starts at 2, so a change from 3 to 4 looks like doubling, and only 5 people were asked. There are no pictures here.',
    },
    celebrate: 'You found both tricks.',
  },
  fix: {
    title: 'Half a fix',
    host: 'duck',
    intro: 'I tried to fix a sales chart by starting the axis at 0. But it still tells a story that is too good. Find the trick I missed.',
    activity: {
      type: 'chartLab',
      mode: 'spotTrick',
      prompt: 'The axis starts at 0 now. What trick is left?',
      title: 'Scarf sales: November to January only',
      data: [
        { label: 'Nov', value: 60 },
        { label: 'Dec', value: 85 },
        { label: 'Jan', value: 90 },
      ],
      trick: 'cherryPick',
      question: 'What still needs fixing?',
      choices: [c('range', 'Show the whole year', 'chart'), c('axis', 'Start the axis at 0', 'chart'), c('bars', 'Make the bars thinner', 'thinking')],
      correct: ['range'],
      explain: 'Scarves sell best in winter. Showing only November to January hides the rest of the year. A fair chart shows the full range.',
    },
    celebrate: 'You checked the fix, not just the chart.',
  },
  project: {
    title: 'Detective report',
    host: 'bunny',
    intro: 'Write your report on the main case: the lunch menu chart. Explain each trick, why it misleads, and how you would fix it. Keep it short and clear.',
    activity: {
      type: 'writeUp',
      prompt: 'Write a data detective report on the lunch menu chart. Do not include any names or personal details.',
      fields: [
        { id: 'tricks', label: 'Tricks I found', placeholder: 'The axis starts at … and only … people were asked.', minChars: 30 },
        { id: 'why', label: 'Why it misleads', placeholder: 'It makes the change look … because …', minChars: 30 },
        { id: 'fix', label: 'My fix', placeholder: 'I would start the axis at … and ask …', minChars: 30 },
        { id: 'claim', label: 'A fair headline', placeholder: 'A fair title for this chart would be …', minChars: 10 },
      ],
      checklist: ['Names each trick', 'Explains how it misleads', 'Gives a fix for each trick', 'Writes a fair headline'],
      explain: 'Your report is saved in your Lab Log on this device. A good detective report lets someone else check your reasoning.',
    },
    celebrate: 'You finished your data detective report.',
  },
  unplugged: {
    title: 'Present your case',
    host: 'logic',
    intro: 'Detectives explain their findings.',
    activity: {
      type: 'talkCard',
      activity: 'Draw the lunch menu chart twice on paper: once with the trick, once fixed. Show both to a grown-up and explain the difference in under a minute.',
      picture: 'magnifying-glass',
      question: 'Which version did they believe at first? Did your explanation change their mind?',
      tip: 'Showing the tricked chart next to the fair one is often the clearest way to explain a trick.',
    },
    celebrate: 'You presented your findings.',
  },
});
