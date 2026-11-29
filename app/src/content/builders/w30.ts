/** Builders week 30 · Survey and chart · Strand D · Word: Survey.
 *  Big idea: collect, then draw bar and picture charts from a tally table (FR-35). */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w30', {
  word: {
    title: 'Survey',
    host: 'logic',
    intro: 'Here is a new word: survey. A survey is asking many people the same question.',
    activity: { type: 'wordCard', word: 'Survey', picture: 'list', sentence: 'A survey is asking many people the same question.' },
    celebrate: 'You learned a data word!',
  },
  watch: {
    title: 'Pip’s fruit survey',
    host: 'pip',
    intro: 'Watch me run a survey in the Workshop. Then we turn the answers into a chart.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'question', say: 'First, pick one question: “What is your favourite fruit?”' },
        { picture: 'friends', say: 'Next, ask lots of friends the same question.' },
        { picture: 'list', say: 'Make a tally mark for every answer. Apple 5, banana 3, grapes 4.' },
        { picture: 'chart', say: 'Last, draw a bar for each fruit. The tallest bar is the favourite.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Draw a bar chart',
    host: 'pip',
    intro: 'Here are the answers to my fruit survey. Draw one bar for each fruit.',
    activity: {
      type: 'chartLab',
      mode: 'build',
      prompt: 'Make each bar match the tally.',
      title: 'Favourite fruit',
      data: [
        { label: 'Apple', value: 5, picture: 'red-apple' },
        { label: 'Banana', value: 3, picture: 'banana' },
        { label: 'Grapes', value: 4, picture: 'grapes' },
        { label: 'Orange', value: 2, picture: 'orange' },
      ],
      question: 'Which fruit is the favourite?',
      choices: [c('apple', 'Apple', 'red-apple'), c('banana', 'Banana'), c('grapes', 'Grapes'), c('orange', 'Orange')],
      correct: ['apple'],
      explain: 'Apple has the tallest bar, so most friends picked apple.',
    },
    celebrate: 'Your chart matches the tally!',
  },
  fix: {
    title: 'Survey steps',
    host: 'pip',
    intro: 'Oops, I mixed up my survey steps. Put them back in order.',
    activity: {
      type: 'sequence',
      prompt: 'Put the survey steps in order.',
      cards: [
        c('chart', 'Draw the chart'),
        c('question', 'Pick one question'),
        c('list', 'Tally the answers'),
        c('friends', 'Ask many people'),
      ],
      correctOrder: ['question', 'friends', 'list', 'chart'],
      explain: 'Question first, then ask, then tally, then draw. Each step needs the one before it.',
    },
    celebrate: 'You put the steps in order!',
  },
  project: {
    title: 'A picture chart',
    host: 'duck',
    intro: 'Our class asked: what is your favourite pet? Make a picture chart, one picture for each vote.',
    activity: {
      type: 'chartLab',
      mode: 'build',
      prompt: 'Add one picture for each vote.',
      title: 'Favourite pet',
      data: [
        { label: 'Dog', value: 6, picture: 'dog' },
        { label: 'Cat', value: 4, picture: 'cat' },
        { label: 'Fish', value: 2, picture: 'fish' },
        { label: 'Rabbit', value: 3, picture: 'rabbit' },
      ],
      question: 'Which pet got the fewest votes?',
      choices: [c('dog', 'Dog'), c('cat', 'Cat'), c('fish', 'Fish'), c('rabbit', 'Rabbit')],
      correct: ['fish'],
      explain: 'Fish has the shortest row, with 2 votes. Each picture is one vote.',
    },
    celebrate: 'You made a picture chart!',
  },
  unplugged: {
    title: 'Family survey',
    host: 'logic',
    intro: 'Let’s run a real survey!',
    activity: {
      type: 'talkCard',
      activity: 'Ask your family one question, like “What is your favourite season?” Make tally marks on paper, then draw a bar chart.',
      picture: 'chart',
      question: 'What would change if we asked people in another town?',
      tip: 'Keep the question the same for everyone. Ask only about favourites, nothing private.',
    },
    celebrate: 'You talked together!',
  },
});
