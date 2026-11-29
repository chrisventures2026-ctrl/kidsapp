/** Labs week 36 · Labs graduation · all strands · no new word (reviews "Iterate").
 *  Present the capstone: writeUp presentation + rubric self-check. The final checkpoint is the L3 set in
 *  checkpoints.ts; the graduation moment and certificate (blank name line, parent lock) are owned by screens. */
import { sixLessons } from '../build.js';

export default sixLessons('labs-w36', {
  word: {
    title: 'Remember: iterate',
    host: 'pip',
    intro: 'Graduation week. One word sums up the whole of Labs: iterate. Build, test, find the problem, fix it, and go again.',
    activity: {
      type: 'wordCard',
      word: 'Iterate',
      picture: 'repeat',
      sentence: 'Every project in Labs got better because we iterate: test, fix, and test again.',
    },
    celebrate: 'You remembered the word that ties Labs together.',
  },
  watch: {
    title: 'Look how far',
    host: 'pip',
    intro: 'Here is the path you took through Labs.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'computer', say: 'Lab Starter: you edited Python, trained three-class models, and met tokens and temperature.' },
        { picture: 'chart', say: 'Lab Maker: lists, games and tests, charts that mislead, and answers that are fluent but made up.' },
        { picture: 'tag', say: 'Lab Pro: requirements, model cards, fairness audits, evaluation, privacy, jobs and rules.' },
        { picture: 'build', say: 'Then your capstone: you built it, tested it with a real person, and fixed what you found.' },
        { picture: 'trophy', say: 'Now: present your capstone, check it, then the final checkpoint.' },
      ],
    },
    celebrate: 'You have come a long way.',
  },
  try: {
    title: 'Draft your presentation',
    host: 'pip',
    intro: 'Write a short presentation of your capstone, about two minutes when spoken. Use your plan, test notes and change log from the Lab Log. Tell it as a story: problem, build, test, fix.',
    activity: {
      type: 'writeUp',
      prompt: 'Your capstone presentation.',
      fields: [
        { id: 'problem', label: 'The problem your project solves', placeholder: 'e.g. Revising alone is boring and I lose track', minChars: 20 },
        { id: 'built', label: 'What you built and how it works', placeholder: 'e.g. A quiz in Python that scores answers and shows a percent', minChars: 25 },
        { id: 'tested', label: 'How you tested it, and what you found', placeholder: 'e.g. A family member tried it; the score was too high', minChars: 25 },
        { id: 'changed', label: 'What you changed because of testing', placeholder: 'e.g. Fixed two bugs and made the Start button bigger', minChars: 20 },
        { id: 'limits', label: 'Its limits, and one responsible choice you made', placeholder: 'e.g. Only 10 questions; it collects no personal data', minChars: 20 },
      ],
      checklist: [
        'Tells the story in order',
        'Includes a real test result',
        'Is honest about limits',
        'Contains no personal data',
      ],
      explain: 'This presentation is saved to your Lab Log and portfolio. Next, you will check it against the graduation checklist.',
    },
    celebrate: 'You drafted your capstone presentation.',
  },
  fix: {
    title: 'Check your presentation',
    host: 'logic',
    intro: 'Open your presentation from Try it next to this checklist. Tick each item your presentation really meets. Anything unticked is your last fix before presenting.',
    activity: {
      type: 'rubric',
      prompt: 'Self-check: tick each item your presentation meets.',
      item: 'Your capstone presentation from Try it (open it in your Lab Log).',
      answers: [{ id: 'mine', text: 'Your presentation draft' }],
      checklist: [
        'Explains the problem in one or two sentences',
        'Shows the project working, or describes it clearly',
        'Uses at least one real result from testing',
        'Says what changed after feedback',
        'Names at least one limit honestly',
        'Mentions privacy or fairness where it applies',
        'Is about two minutes when spoken',
      ],
      explain: 'A self-check is not a score. It shows you where to improve, which is the same habit you used all through Labs.',
    },
    celebrate: 'You checked your own work with care.',
  },
  project: {
    title: 'Final presentation notes',
    host: 'bunny',
    intro: 'Fix anything your self-check found, then turn the presentation into speaking notes. Short notes are easier to present from than a full script.',
    activity: {
      type: 'writeUp',
      prompt: 'Speaking notes for presenting your capstone.',
      fields: [
        { id: 'opening', label: 'Your first sentence', placeholder: 'e.g. I built a quiz because revising alone was boring', minChars: 15 },
        { id: 'demo', label: 'What you will show, step by step', placeholder: 'e.g. 1. Start a round 2. Answer one wrong 3. Show the score', minChars: 20 },
        { id: 'lesson', label: 'The most important thing you learned', placeholder: 'e.g. Testing with someone found bugs I never saw', minChars: 15 },
        { id: 'advice', label: 'One tip for someone starting Labs', placeholder: 'e.g. Bugs are normal: test early and fix one thing at a time', minChars: 15 },
      ],
      checklist: [
        'Self-check fixes are done',
        'Notes fit on one page',
        'You practised once out loud',
      ],
      explain: 'You are ready to present. After that come the final checkpoint and your Labs certificate.',
    },
    celebrate: 'You finished your Labs capstone. That took real persistence.',
  },
  unplugged: {
    title: 'Present it in person',
    host: 'pip',
    intro: 'Your last Labs lesson is a real presentation. Do it face to face.',
    activity: {
      type: 'talkCard',
      activity: 'Present your capstone to family or friends in person, using your speaking notes. Show it working, then take questions.',
      picture: 'trophy',
      question: 'What part of my project would you like to know more about?',
      tip: 'Celebrate the effort and the fixes, not just the result. A grown-up can print the Labs certificate from the parent area and write the name by hand.',
    },
    celebrate: 'You presented your capstone. Congratulations on finishing Labs.',
  },
});
