/** Labs week 33 · L3 Lab Pro · Capstone 2: test with someone · all strands · word "Feedback".
 *  Test the prototype with a friend or family member in person, offline. Notes never record who the tester is. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w33', {
  word: {
    title: 'Word: feedback',
    host: 'bunny',
    intro: 'You know your project too well to see its problems. Feedback is what people tell you, and show you, when they try it. Watching someone use your project is one of the fastest ways to improve it.',
    activity: {
      type: 'wordCard',
      word: 'Feedback',
      picture: 'speech',
      sentence: 'The feedback was clear: my tester did not know where to type the answer.',
    },
    celebrate: 'You added “feedback” to your Word Book.',
  },
  watch: {
    title: 'How Pip runs a test',
    host: 'bunny',
    intro: 'Here is how I tested my recycling helper with someone, in person.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'list', say: 'I gave one clear task: “Find out which bin a paper bag goes in.” Then I stopped talking.' },
        { picture: 'eye', say: 'I watched where they paused, what they tapped first, and what made them frown.' },
        { picture: 'hand', say: 'When they got stuck I did not jump in. Getting stuck is the most useful thing to see.' },
        { picture: 'speech', say: 'Afterwards I asked open questions: “What did you expect to happen there?”' },
        { picture: 'pencil', say: 'I wrote down what happened, not who it was. Notes are about the project, never the person.' },
      ],
    },
    celebrate: 'You learned how to watch a test fairly.',
  },
  try: {
    title: 'Pick good questions',
    host: 'bunny',
    intro: 'Some questions get honest feedback; others push people toward the answer you want. Tap the questions that are open and fair to ask after a test.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which questions are open and fair?',
      choices: [
        c('expect', 'What did you expect?', 'question'),
        c('easy', 'Wasn’t that easy?', 'cross'),
        c('stuck', 'Where did you get stuck?', 'magnifier'),
        c('liked', 'You liked it, right?', 'cross'),
        c('change', 'What would you change first?', 'idea'),
        c('smart', 'Clever idea, wasn’t it?', 'cross'),
      ],
      correct: ['expect', 'stuck', 'change'],
      explain: 'Open questions let the tester answer in their own words. Leading questions like “wasn’t that easy?” make people agree to be polite, so you learn less.',
    },
    celebrate: 'You chose questions that bring honest answers.',
  },
  fix: {
    title: 'Sort Pip’s notes',
    host: 'bunny',
    intro: 'Pip’s test notes are all in one pile. Sort them so they are useful next week: bugs to fix, ideas for later, and things that already work.',
    activity: {
      type: 'sort',
      prompt: 'What kind of note is each one?',
      feature: 'what the note tells you to do',
      baskets: [c('bug', 'Bug to fix', 'bug'), c('later', 'Idea for later', 'idea'), c('works', 'Works well', 'check')],
      items: [
        it('crash', 'Froze on an empty answer', 'bug', 'bug'),
        it('score', 'Score showed 4 of 3', 'numbers', 'bug'),
        it('button', 'Could not find Start', 'magnifier', 'bug'),
        it('sounds', 'Wanted sound effects', 'music', 'later'),
        it('levels', 'Asked for harder levels', 'trophy', 'later'),
        it('clear', 'Questions were easy to read', 'book', 'works'),
        it('fast', 'Finished a round quickly', 'clock', 'works'),
      ],
    },
    celebrate: 'Your notes are ready to act on.',
  },
  project: {
    title: 'Plan and record',
    host: 'bunny',
    intro: 'Write your test plan now, then run the test in person (see the next lesson). Come back afterwards to fill in what happened: replays are always open. Describe the tester only by role, like “an older cousin”, never by name.',
    activity: {
      type: 'writeUp',
      prompt: 'Your test plan, then your feedback notes.',
      fields: [
        { id: 'task', label: 'The task you will give your tester', placeholder: 'e.g. Play one round of the quiz and get a score', minChars: 15 },
        { id: 'questions', label: 'Two open questions you will ask afterwards', placeholder: 'e.g. What did you expect to happen? Where did you get stuck?', minChars: 20 },
        { id: 'tester', label: 'Tester’s role only, like “a parent” (no names)', placeholder: 'e.g. A family member who has not seen it' },
        { id: 'happened', label: 'After the test: what happened?', placeholder: 'e.g. They pressed the title instead of Start' },
        { id: 'said', label: 'After the test: what did they say?', placeholder: 'e.g. “I wasn’t sure if I got it right”' },
        { id: 'top3', label: 'After the test: your top three changes', placeholder: 'e.g. 1. Bigger Start button 2. Show right or not 3. Fix the score' },
      ],
      checklist: [
        'The task is clear without your help',
        'Your questions are open, not leading',
        'Notes describe what happened, not who it was',
        'Top three changes are picked',
      ],
      explain: 'The notes are saved to your Lab Log on this device. Next week you will use your top three changes.',
    },
    celebrate: 'You are ready to test with a real person.',
  },
  unplugged: {
    title: 'Test it in person',
    host: 'pip',
    intro: 'This is the real test. Do it face to face, offline.',
    activity: {
      type: 'talkCard',
      activity: 'Ask a friend or family member to try your capstone while you watch, in person. Give them the task, stay quiet, and write notes on paper. Nothing is shared online.',
      picture: 'friends',
      question: 'What did you expect to happen, and where did you get stuck?',
      tip: 'Thank your tester. If something did not work, that is the useful part: it is next week’s fix.',
    },
    celebrate: 'You tested your project with a real person.',
  },
});
