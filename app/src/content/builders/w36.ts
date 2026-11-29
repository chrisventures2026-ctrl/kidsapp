/** Builders week 36 · Builders graduation · all strands · no new word (reviews "Python").
 *  Project in three parts: build a maze program Pip solves (try), train Pip to sort the treasure fairly (fix),
 *  and explain one way the sorting could be unfair (project write-up). The final checkpoint is the B3 set in
 *  checkpoints.ts; the ceremony is owned by screens.
 *  Treasure features: [shiny, gold, size], 0–10. With one gem, a new gem's nearest examples are shiny junk
 *  (scissors, glasses), so it is sorted as junk until more gems are added. */
import { c, fwd, left, loop, maze, right, sixLessons } from '../build.js';

const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({ ...c(id, label, picture), classId, features });

export default sixLessons('builders-w36', {
  word: {
    title: 'Remember: Python',
    host: 'logic',
    intro: 'Remember this word? Python! You will write a lot more of it in Labs.',
    activity: { type: 'wordCard', word: 'Python', picture: 'computer', sentence: 'Python is a language people use to write code.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Look how far!',
    host: 'pip',
    intro: 'Look at everything we built in the Workshop!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'blocks', say: 'You coded with turns, loops and IF blocks, and solved mazes.' },
        { picture: 'computer', say: 'You read Python, with variables and functions.' },
        { picture: 'brain', say: 'You trained models and balanced their examples.' },
        { picture: 'chart', say: 'You made charts and spotted unfair ones.' },
        { picture: 'key', say: 'You learned what is fair and what is private.' },
        { picture: 'toolbox', say: 'Now one last project in three parts. Then Labs is next!' },
      ],
    },
    celebrate: 'You remembered so much!',
  },
  try: {
    title: 'Part 1: the maze',
    host: 'pip',
    intro: 'Graduation project, part one! Build a program that gets me through this maze. Loops will save blocks.',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Get Pip through the maze to the star.',
      level: maze(['S...', '###.', '....', '.###', '...G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
      maxBlocks: 14,
      codeView: true,
      hint: 'Repeat 3 steps, turn right, repeat 2, turn right, repeat 3, turn left, repeat 2, turn left, repeat 3.',
    },
    celebrate: 'You built a maze program!',
  },
  fix: {
    title: 'Part 2: sort treasure',
    host: 'pip',
    intro: 'Part two! Train me to sort treasure from junk. Test a gem, then balance the examples.',
    activity: {
      type: 'trainModel',
      prompt: 'Train, test the gem, then balance the treasure.',
      classes: [c('treasure', 'Treasure', 'treasure'), c('junk', 'Junk', 'box')],
      pool: [
        ex('crown', 'Gold crown', 'treasure', [9, 9, 5]),
        ex('trophy', 'Gold cup', 'treasure', [8, 9, 6]),
        ex('key', 'Gold key', 'treasure', [7, 8, 2]),
        ex('gem-1', 'Blue gem', 'treasure', [10, 1, 2], 'diamond'),
        ex('gem-2', 'Small gem', 'treasure', [9, 2, 1], 'diamond'),
        ex('gem-3', 'Big gem', 'treasure', [10, 2, 3], 'diamond'),
        ex('sock', 'Old sock', 'junk', [0, 1, 3]),
        ex('shoe', 'Old shoe', 'junk', [1, 1, 4]),
        ex('box', 'Empty box', 'junk', [1, 2, 6]),
        ex('scissors', 'Rusty scissors', 'junk', [7, 1, 3]),
        ex('glasses', 'Broken glasses', 'junk', [6, 1, 2]),
        ex('duck', 'Rubber duck', 'junk', [3, 8, 3]),
      ],
      tests: [
        ex('test-gem', 'New gem', 'treasure', [10, 1, 2], 'diamond'),
        ex('test-crown', 'New crown', 'treasure', [9, 9, 6], 'crown'),
        ex('test-sock', 'Another sock', 'junk', [0, 1, 4], 'sock'),
      ],
      minPerClass: 3,
      balanceGoal: true,
      explain: 'With mostly gold treasure, gems looked like shiny junk. Adding gems balanced the examples, so every kind of treasure was sorted fairly.',
    },
    celebrate: 'You trained Pip and made the sorting fairer!',
  },
  project: {
    title: 'Part 3: explain it',
    host: 'logic',
    intro: 'Last part! Tell the story of your project. Explain one way the treasure sorting could be unfair.',
    activity: {
      type: 'writeUp',
      prompt: 'Write about your Builders project.',
      fields: [
        { id: 'maze', label: 'How Pip solved the maze', placeholder: 'I used loops to…', minChars: 10 },
        { id: 'train', label: 'How I trained Pip', placeholder: 'I gave Pip examples of…', minChars: 10 },
        { id: 'unfair', label: 'How it could be unfair', placeholder: 'If some kinds of treasure were missing…', minChars: 15 },
      ],
      checklist: ['I explained my maze code', 'I said what examples I used', 'I explained one unfair result', 'I said how to fix it'],
      explain: 'Engineers explain their work. A model can be unfair when some kinds of examples are missing, and balancing them helps.',
    },
    celebrate: 'You finished Builders! Labs is next.',
  },
  unplugged: {
    title: 'Show and tell',
    host: 'logic',
    intro: 'Let’s show a grown-up everything!',
    activity: {
      type: 'talkCard',
      activity: 'Show your grown-up Pip’s Workshop and your Word Book. Explain your maze program and how you made the treasure sorting fairer.',
      picture: 'toolbox',
      question: 'What was the hardest bug you fixed, and how did you find it?',
      tip: 'Celebrate the effort and the strategies, not a score. Ask them to teach you one idea from Builders.',
    },
    celebrate: 'You talked together!',
  },
});
