/** Labs week 25 · L3 Lab Pro · Plan a project · strand C · word "Requirement".
 *  Must / should / won't: decide what a project has to do before building it. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w25', {
  word: {
    title: 'Word: requirement',
    host: 'pip',
    intro: 'Lab Pro starts with planning. A requirement is something your project must do. Writing them down first saves a lot of rebuilding later.',
    activity: {
      type: 'wordCard',
      word: 'Requirement',
      picture: 'list',
      sentence: 'A requirement is something your project must do, like “the timer must beep when the break ends”.',
    },
    celebrate: 'You added a planning word to your Word Book.',
  },
  watch: {
    title: 'Pip plans a timer',
    host: 'pip',
    intro: 'Watch how I plan a study timer before writing any code. I sort every idea into must, should, or won’t.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'clock', say: 'The problem: I lose track of time when I revise. I want a study timer.' },
        { picture: 'check', say: 'Must: count down 25 minutes, then a 5-minute break. Without this it is not a timer.' },
        { picture: 'idea', say: 'Should: let me change the times. Nice to have, but version one works without it.' },
        { picture: 'cross', say: 'Won’t (for now): music, themes, sharing. Writing these down stops the project growing forever.' },
        { picture: 'list', say: 'Each must is testable. “Beeps after 25 minutes” is easy to check. “Is good” is not.' },
      ],
    },
    celebrate: 'You saw how a plan keeps a project small enough to finish.',
  },
  try: {
    title: 'Sort the quiz ideas',
    host: 'pip',
    intro: 'A classmate wants a revision quiz app and listed every idea at once. Sort each idea into must, should, or won’t for version one. There is room for debate, so think about what the quiz cannot work without.',
    activity: {
      type: 'sort',
      prompt: 'Sort each idea for version one of the quiz app.',
      feature: 'how much version one needs it',
      baskets: [c('must', 'Must have', 'check'), c('should', 'Should have', 'idea'), c('wont', 'Won’t do yet', 'cross')],
      items: [
        it('show-question', 'Show one question', 'question', 'must'),
        it('check-answer', 'Check the answer', 'check', 'must'),
        it('keep-score', 'Keep a score', 'numbers', 'must'),
        it('shuffle', 'Shuffle question order', 'repeat', 'should'),
        it('add-own', 'Add your own questions', 'pencil', 'should'),
        it('leaderboard', 'Online leaderboard', 'trophy', 'wont'),
        it('avatars', 'Custom avatars', 'paint', 'wont'),
        it('sound', 'Sound effects', 'music', 'wont'),
      ],
    },
    celebrate: 'You separated what the quiz needs from what would be nice.',
  },
  fix: {
    title: 'Fix the score',
    host: 'pip',
    intro: 'My quiz has one must: count every correct answer. Run it and compare the output with the requirement. One line breaks the must.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Requirement: the score counts every correct answer. Fix the code so it does.',
      starter: [
        'answers = ["b", "a", "c", "a"]',
        'key = ["b", "c", "c", "a"]',
        'score = 0',
        'for i in range(len(key)):',
        '    if answers[i] == key[i]:',
        '        score = 1',
        'print(f"Score: {score} out of {len(key)}")',
      ].join('\n'),
      checks: [{ expectVar: { name: 'score', value: '3' } }, { expectOutput: 'Score: 3 out of 4' }],
      hint: 'Look at the line inside the if. Does it add one, or reset the score to one?',
      explain: 'score = 1 sets the score to one every time. score = score + 1 adds one, so all three correct answers count.',
    },
    celebrate: 'You tested code against a requirement and fixed it.',
  },
  project: {
    title: 'Write your requirements',
    host: 'pip',
    intro: 'Pick a small project you would like to build: a quiz, a timer, a sorter, a tiny game. Write its requirements as must, should, and won’t. This plan is saved to your Lab Log and you will use it again in the capstone.',
    activity: {
      type: 'writeUp',
      prompt: 'Plan a small project. Keep version one small enough to finish.',
      fields: [
        { id: 'problem', label: 'What problem does it solve, and for whom?', placeholder: 'e.g. I forget to take breaks when I revise', minChars: 20 },
        { id: 'must', label: 'Must: what it cannot work without (2–4)', placeholder: 'e.g. Counts down 25 minutes; beeps at the end', minChars: 20 },
        { id: 'should', label: 'Should: nice to have if there is time', placeholder: 'e.g. Change the break length', minChars: 10 },
        { id: 'wont', label: 'Won’t: what you are leaving out for now', placeholder: 'e.g. Music, themes, sharing online', minChars: 10 },
        { id: 'test', label: 'How will you check each must works?', placeholder: 'e.g. Set it to 1 minute and listen for the beep', minChars: 15 },
      ],
      checklist: [
        'Every must is something you can test',
        'Version one is small enough to build in a week',
        'The won’t list is not empty',
        'Nothing in the plan needs anyone’s personal data',
      ],
      explain: 'Good requirements are short and testable. When you get stuck later, come back to this list and ask: does it do the musts yet?',
    },
    celebrate: 'You wrote a real project plan. That is how engineers start.',
  },
  unplugged: {
    title: 'Plan something real',
    host: 'logic',
    intro: 'Requirements are not only for code. Try them on something at home.',
    activity: {
      type: 'talkCard',
      activity: 'With someone at home, plan a real job together, like a meal, a room tidy, or a day out. Write a must, a should, and a won’t list on paper.',
      picture: 'list',
      question: 'When you plan something, how do you decide what really has to happen and what can wait?',
      tip: 'Let them argue for a “should” to become a “must”. Deciding together what matters most is the skill.',
    },
    celebrate: 'You used requirements in real life.',
  },
});
