/** Labs week 34 · L3 Lab Pro · Capstone 3: fix and reflect · all strands · word "Iterate".
 *  Improve the project from feedback, test again, write what changed. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w34', {
  word: {
    title: 'Word: iterate',
    host: 'pip',
    intro: 'Almost nothing good is built in one go. To iterate is to improve something in rounds: change one thing, test again, and repeat. This week you run one full round on your capstone.',
    activity: {
      type: 'wordCard',
      word: 'Iterate',
      picture: 'repeat',
      sentence: 'We iterate: fix the biggest problem, test again, then pick the next one.',
    },
    celebrate: 'You added “iterate” to your Word Book.',
  },
  watch: {
    title: 'One round of fixes',
    host: 'pip',
    intro: 'Watch one round of improving my recycling helper, using last week’s notes.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'list', say: 'Three notes: shiny magazines went in plastic, the Start button was hard to find, and they wanted sounds.' },
        { picture: 'magnifier', say: 'I picked the most important first: wrong bins matter more than missing sounds.' },
        { picture: 'data', say: 'I added three glossy paper examples and trained again. One change at a time, so I know what helped.' },
        { picture: 'check', say: 'Then I tested again. Magazines now go to paper. Dry bread still gets mixed up.' },
        { picture: 'pencil', say: 'I wrote down what changed, what improved, and what is still not right. Sounds can wait.' },
      ],
    },
    celebrate: 'You saw a full iteration.',
  },
  try: {
    title: 'Order the loop',
    host: 'pip',
    intro: 'Put the steps of one iteration in order. Getting the order right keeps your fixes focused.',
    activity: {
      type: 'sequence',
      prompt: 'Put one round of improving in order.',
      cards: [
        c('retest', 'Test it again', 'check'),
        c('read', 'Read your test notes', 'list'),
        c('write', 'Write what changed', 'pencil'),
        c('pick', 'Pick the biggest problem', 'magnifier'),
        c('change', 'Change one thing', 'wrench'),
      ],
      correctOrder: ['read', 'pick', 'change', 'retest', 'write'],
      explain: 'Read, pick, change one thing, test again, write it down. Changing one thing at a time tells you which change helped.',
    },
    celebrate: 'You know the steps to iterate.',
  },
  fix: {
    title: 'Two bugs, no hints',
    host: 'pip',
    intro: 'A tester said my quiz said “100%” when they got one question wrong. There are two bugs, and this time no hints. Test with the data, read each line, and fix both.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      noHints: true,
      prompt: 'Three of four answers are right, so the output should be 75%. Fix both bugs.',
      starter: [
        'def percent(score, total):',
        '    return score * 100 // 3',
        '',
        'results = [True, False, True, True]',
        'score = 1',
        'for r in results:',
        '    if r == True:',
        '        score = score + 1',
        'print(f"{percent(score, len(results))}%")',
      ].join('\n'),
      checks: [
        { call: 'percent(3, 4)', expectOutput: '75' },
        { call: 'percent(5, 10)', expectOutput: '50' },
        { expectVar: { name: 'score', value: '3' } },
        { expectOutput: '75%' },
      ],
      hint: 'Check where the score starts, and what percent divides by.',
      explain: 'The score started at 1 instead of 0, and percent always divided by 3 instead of by total. Testing with someone found a problem that rereading the code had missed.',
    },
    celebrate: 'You found two bugs without hints.',
  },
  project: {
    title: 'Write what changed',
    host: 'pip',
    intro: 'Make your top changes from last week’s notes, test again, and write a short change log. Be honest about what is still not right: that is part of a good reflection.',
    activity: {
      type: 'writeUp',
      prompt: 'Your change log and reflection.',
      fields: [
        { id: 'problem', label: 'The biggest problem from testing', placeholder: 'e.g. The score was too high when an answer was wrong', minChars: 15 },
        { id: 'change', label: 'What you changed', placeholder: 'e.g. Started the score at 0 and divided by the real total', minChars: 15 },
        { id: 'retest', label: 'What happened when you tested again', placeholder: 'e.g. 3 of 4 right now shows 75%', minChars: 15 },
        { id: 'still', label: 'What is still not right', placeholder: 'e.g. Typing an empty answer still freezes it', minChars: 10 },
        { id: 'learned', label: 'One thing you learned about building things', placeholder: 'e.g. Testers find problems I never thought to look for', minChars: 15 },
      ],
      checklist: [
        'The change comes from real test notes',
        'You tested again after changing',
        'You named something still not right',
        'You changed one thing at a time',
      ],
      explain: 'This reflection goes into your Lab Log and your portfolio. It shows how you work, which matters as much as what you built.',
    },
    celebrate: 'You improved your project and reflected honestly.',
  },
  unplugged: {
    title: 'Show the new version',
    host: 'bunny',
    intro: 'Close the loop with your tester, in person.',
    activity: {
      type: 'talkCard',
      activity: 'Show the improved version to the same person who tested it last week. Give them the same task and watch again.',
      picture: 'repeat',
      question: 'Is it easier this time? What is the next thing you would change?',
      tip: 'Point out the change you made because of their feedback. People like knowing their feedback was used.',
    },
    celebrate: 'You closed the feedback loop.',
  },
});
