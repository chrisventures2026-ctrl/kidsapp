/** Labs week 27 · L3 Lab Pro · Fairness audit · strands D+M · word "Fairness".
 *  Test a model on every group of examples and compare accuracy per group. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

type Ex = Choice & { classId: string; features: number[] };
/** features: [redness 0–1, roundness 0–1] */
const ex = (id: string, label: string, picture: string, classId: string, features: number[]): Ex => ({ ...c(id, label, picture), classId, features });

export default sixLessons('labs-w27', {
  word: {
    title: 'Word: fairness',
    host: 'logic',
    intro: 'A model can look accurate overall and still let one group down. Fairness means it works equally well for every group it is used on. To know, you have to test each group separately.',
    activity: {
      type: 'wordCard',
      word: 'Fairness',
      picture: 'friends',
      sentence: 'The audit checked fairness: the model was right 95% of the time for red apples but only 40% for green ones.',
    },
    celebrate: 'You added “fairness” to your Word Book.',
  },
  watch: {
    title: 'Accuracy by group',
    host: 'duck',
    intro: 'Pip’s apple-and-pear sorter scored 85% overall. That sounds fine, but here is the same test split by group. Build the chart and look closely.',
    activity: {
      type: 'chartLab',
      mode: 'build',
      prompt: 'Build the bar chart of accuracy for each group, then answer the question.',
      title: 'Accuracy by group (%)',
      data: [
        { label: 'Red apples', value: 95, picture: 'red-apple' },
        { label: 'Green apples', value: 40, picture: 'green-apple' },
        { label: 'Pears', value: 90, picture: 'pear' },
      ],
      question: 'Which group does the model let down?',
      choices: [c('red', 'Red apples', 'red-apple'), c('green', 'Green apples', 'green-apple'), c('pears', 'Pears', 'pear')],
      correct: ['green'],
      explain: 'The overall score hid a big gap. Most test photos were red apples, so the average looked good while green apples were often missed.',
    },
    celebrate: 'You looked past the average to every group.',
  },
  try: {
    title: 'Audit your sorter',
    host: 'logic',
    intro: 'Train an apple-or-pear model, then check the test results for each group: red apples, green apples, and pears. If one group lags behind, add better examples and train again. Aim for every group to do well, not just the total.',
    activity: {
      type: 'trainModel',
      prompt: 'Train apples and pears. Check each test group. Rebalance until every group does well.',
      classes: [c('apple', 'Apple', 'red-apple'), c('pear', 'Pear')],
      minPerClass: 3,
      balanceGoal: true,
      pool: [
        ex('red-1', 'Red apple', 'red-apple', 'apple', [0.9, 0.9]),
        ex('red-2', 'Shiny red apple', 'red-apple', 'apple', [0.95, 0.88]),
        ex('red-3', 'Dark red apple', 'red-apple', 'apple', [0.85, 0.92]),
        ex('red-4', 'Striped red apple', 'red-apple', 'apple', [0.8, 0.86]),
        ex('red-5', 'Small red apple', 'red-apple', 'apple', [0.9, 0.95]),
        ex('green-1', 'Green apple', 'green-apple', 'apple', [0.15, 0.85]),
        ex('green-2', 'Pale green apple', 'green-apple', 'apple', [0.2, 0.9]),
        ex('green-3', 'Bright green apple', 'green-apple', 'apple', [0.1, 0.82]),
        ex('pear-1', 'Green pear', 'pear', 'pear', [0.2, 0.4]),
        ex('pear-2', 'Yellow pear', 'pear', 'pear', [0.25, 0.35]),
        ex('pear-3', 'Long pear', 'pear', 'pear', [0.15, 0.3]),
        ex('pear-4', 'Round pear', 'pear', 'pear', [0.2, 0.55]),
        ex('pear-5', 'Red pear', 'pear', 'pear', [0.6, 0.4]),
      ],
      tests: [
        ex('t-red-1', 'Red apples: test 1', 'red-apple', 'apple', [0.88, 0.9]),
        ex('t-red-2', 'Red apples: test 2', 'red-apple', 'apple', [0.92, 0.87]),
        ex('t-green-1', 'Green apples: test 1', 'green-apple', 'apple', [0.18, 0.78]),
        ex('t-green-2', 'Green apples: test 2', 'green-apple', 'apple', [0.22, 0.8]),
        ex('t-pear-1', 'Pears: test 1', 'pear', 'pear', [0.2, 0.42]),
        ex('t-pear-2', 'Pears: test 2', 'pear', 'pear', [0.55, 0.38]),
      ],
      explain: 'With few green apples in training, green apples sit closer to pears than to any apple the model knows. Adding green-apple examples closes the gap for that group.',
    },
    celebrate: 'You audited every group and closed a gap.',
  },
  fix: {
    title: 'Check Pip’s audit',
    host: 'logic',
    intro: 'Pip ran a fairness audit on a school-bag sorter and wrote up the results below. Use the checklist to judge how good the audit is. Tick each item the audit really does.',
    activity: {
      type: 'rubric',
      prompt: 'Read Pip’s audit. Tick each checklist item it meets.',
      item: 'Pip’s audit of a model that sorts photos of bags into backpacks and handbags.',
      answers: [
        { id: 'overall', text: 'Overall accuracy: 88% on 50 test photos.' },
        { id: 'groups', text: 'By group: dark bags 93% (30 photos), light bags 80% (15 photos), patterned bags 60% (5 photos).' },
        { id: 'conclusion', text: 'Conclusion: the model is fair because 88% is high.' },
      ],
      checklist: [
        'Tests each group separately',
        'Says how many test photos each group had',
        'Notices the biggest gap between groups',
        'Conclusion matches the group results',
        'Suggests a fix, like more patterned examples',
      ],
      explain: 'Pip measured each group but then ignored the results. A 33-point gap, and only 5 patterned photos, means the audit should say “not fair yet” and plan more examples.',
    },
    celebrate: 'You judged an audit by its evidence.',
  },
  project: {
    title: 'Write your audit',
    host: 'logic',
    intro: 'Write a fairness audit for the sorter you trained in Try it. Report every group, not just the total. It is saved to your Lab Log next to your model card.',
    activity: {
      type: 'writeUp',
      prompt: 'Your fairness audit.',
      fields: [
        { id: 'groups', label: 'Which groups did you test?', placeholder: 'e.g. Red apples, green apples, pears', minChars: 10 },
        { id: 'before', label: 'Results per group before rebalancing', placeholder: 'e.g. Red apples 2 of 2, green apples 0 of 2', minChars: 15 },
        { id: 'change', label: 'What did you change in the training data?', placeholder: 'e.g. Added three green apples', minChars: 15 },
        { id: 'after', label: 'Results per group after', placeholder: 'e.g. Every group 2 of 2', minChars: 15 },
        { id: 'still', label: 'What is still untested or uncertain?', placeholder: 'e.g. Only two tests per group; yellow apples never tested', minChars: 15 },
      ],
      checklist: [
        'Every group has its own result',
        'Before and after are both recorded',
        'You named a group you could not test',
        'Small test sizes are mentioned honestly',
      ],
      explain: 'Two tests per group is a start, not proof. A good audit says what it found and how sure it can be.',
    },
    celebrate: 'You wrote a fairness audit with real evidence.',
  },
  unplugged: {
    title: 'Works for everyone?',
    host: 'duck',
    intro: 'Fairness questions show up in everyday technology. Talk one through.',
    activity: {
      type: 'talkCard',
      activity: 'Think of a technology that has to work for lots of different people, like a voice assistant, a hand dryer, a touch screen, or a game controller. List the groups of people it needs to work for.',
      picture: 'friends',
      question: 'Have you used something that seemed to work better for some people than for others?',
      tip: 'There is no single right answer. Ask how a company could test the device with each group before selling it.',
    },
    celebrate: 'You thought about fairness beyond the screen.',
  },
});
