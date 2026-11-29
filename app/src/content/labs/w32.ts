/** Labs week 32 · L3 Lab Pro · Capstone 1: build · all strands · word "Prototype".
 *  Choose a path (code or model), plan it, then build a first version. The worked example is a recycling helper:
 *  a model guesses the material, and Python decides what to tell the user. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

type Ex = Choice & { classId: string; features: number[] };
/** features: [shininess 0–1, softness/organic 0–1] */
const ex = (id: string, label: string, picture: string, classId: string, features: number[]): Ex => ({ ...c(id, label, picture), classId, features });

export default sixLessons('labs-w32', {
  word: {
    title: 'Word: prototype',
    host: 'pip',
    intro: 'The capstone starts now: three weeks to build, test and improve one project of your own. A prototype is a first working version. It only needs to do the musts, roughly, so you can test it with someone.',
    activity: {
      type: 'wordCard',
      word: 'Prototype',
      picture: 'build',
      sentence: 'The prototype only scored the quiz and showed the result, but that was enough to test with a friend.',
    },
    celebrate: 'You added “prototype” to your Word Book.',
  },
  watch: {
    title: 'Two capstone paths',
    host: 'pip',
    intro: 'You pick the path for your capstone. Here is what each one looks like, using my recycling helper as the example.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'computer', say: 'Code path: a Python project, like a quiz, a timer, a sorter with rules, or a small game.' },
        { picture: 'brain', say: 'Model path: train a model, then write a model card and run a fairness audit on it.' },
        { picture: 'box', say: 'My example mixes both: a model guesses paper, plastic or food, and my code says which bin.' },
        { picture: 'list', say: 'Either way, start from your requirements. Build the musts first and leave the shoulds for later.' },
        { picture: 'repeat', say: 'Next week you test it with someone in person. The week after, you fix what you learn.' },
      ],
    },
    celebrate: 'You know the capstone plan.',
  },
  try: {
    title: 'Plan your capstone',
    host: 'pip',
    intro: 'Write your capstone plan. You can build on your week 25 requirements and week 30 privacy plan. Keep version one small: a working rough version beats a polished half.',
    activity: {
      type: 'writeUp',
      prompt: 'Your capstone plan.',
      fields: [
        { id: 'path', label: 'Your path: code, model, or both? Why?', placeholder: 'e.g. Code: I want to build a quiz for revising', minChars: 15 },
        { id: 'idea', label: 'What it does, in one or two sentences', placeholder: 'e.g. Asks 5 revision questions and shows a score', minChars: 20 },
        { id: 'musts', label: 'Musts for the prototype (2–4)', placeholder: 'e.g. Shows each question; checks the answer; shows the score', minChars: 20 },
        { id: 'data', label: 'Data it needs (and nothing more)', placeholder: 'e.g. Questions and answers; no names', minChars: 10 },
        { id: 'test', label: 'How will someone test it next week?', placeholder: 'e.g. A family member plays one round while I watch', minChars: 15 },
      ],
      checklist: [
        'The prototype can be built in this week',
        'Every must is testable',
        'It needs no personal data',
        'You know how the test will work',
      ],
      explain: 'This plan is saved to your Lab Log. You will check against it after testing and again at graduation.',
    },
    celebrate: 'You planned your capstone like an engineer.',
  },
  fix: {
    title: 'Fix the helper code',
    host: 'pip',
    intro: 'Here is the code half of my recycling helper. When the model is not sure, the helper should ask a person instead of guessing. One comparison is the wrong way round, so the helper trusts weak guesses and doubts strong ones.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Below 60% confidence, the helper should ask a person. Fix the code.',
      starter: [
        'BINS = {"paper": "blue bin", "plastic": "yellow bin", "food": "green bin"}',
        '',
        'def advice(guess, confidence):',
        '    if confidence > 60:',
        '        return "Not sure - ask a person"',
        '    return BINS[guess]',
        '',
        'print(advice("paper", 90))',
        'print(advice("food", 40))',
      ].join('\n'),
      checks: [
        { call: 'advice("paper", 90)', expectOutput: 'blue bin' },
        { call: 'advice("food", 40)', expectOutput: 'Not sure - ask a person' },
        { expectOutput: 'blue bin\nNot sure - ask a person' },
      ],
      hint: 'Read the if line out loud: “if confidence is more than 60, say not sure”. Is that what we want?',
      explain: 'Now strong guesses go straight to a bin and weak ones go to a person. Deciding what happens when a model is unsure is a design choice, and a responsible one.',
    },
    celebrate: 'You made the helper safer when the model is unsure.',
  },
  project: {
    title: 'Build the prototype',
    host: 'logic',
    intro: 'On the model path, this is your build: train the material sorter with at least three examples per class and test it. On the code path, train it anyway as a quick warm-up, then build your own code in your project space. Note the test results for your model card.',
    activity: {
      type: 'trainModel',
      prompt: 'Train paper, plastic and food. Test it and note which items it mixes up.',
      classes: [c('paper', 'Paper'), c('plastic', 'Plastic', 'cup'), c('food', 'Food', 'banana')],
      minPerClass: 3,
      showMatrix: true,
      pool: [
        ex('paper-1', 'Sheet of paper', 'paper', 'paper', [0.1, 0.25]),
        ex('paper-2', 'Cardboard box', 'box', 'paper', [0.15, 0.2]),
        ex('paper-3', 'Old book', 'book', 'paper', [0.12, 0.3]),
        ex('paper-4', 'Paper bag', 'bag', 'paper', [0.08, 0.28]),
        ex('plastic-1', 'Plastic cup', 'cup', 'plastic', [0.85, 0.1]),
        ex('plastic-2', 'Plastic tube', 'toothpaste', 'plastic', [0.8, 0.15]),
        ex('plastic-3', 'Plastic spoon', 'spoon', 'plastic', [0.9, 0.05]),
        ex('plastic-4', 'Plastic plate', 'plate', 'plastic', [0.75, 0.12]),
        ex('food-1', 'Banana peel', 'banana', 'food', [0.3, 0.9]),
        ex('food-2', 'Apple core', 'red-apple', 'food', [0.4, 0.85]),
        ex('food-3', 'Bread crust', 'bread', 'food', [0.15, 0.75]),
        ex('food-4', 'Carrot ends', 'carrot', 'food', [0.35, 0.8]),
      ],
      tests: [
        ex('t-paper-1', 'Test: paper sheet', 'paper', 'paper', [0.1, 0.27]),
        ex('t-paper-2', 'Test: glossy magazine', 'book', 'paper', [0.55, 0.25]),
        ex('t-plastic-1', 'Test: plastic cup', 'cup', 'plastic', [0.82, 0.1]),
        ex('t-plastic-2', 'Test: soft plastic bag', 'bag', 'plastic', [0.6, 0.4]),
        ex('t-food-1', 'Test: apple core', 'red-apple', 'food', [0.38, 0.86]),
        ex('t-food-2', 'Test: dry bread', 'bread', 'food', [0.12, 0.55]),
      ],
      explain: 'Glossy paper and dry bread sit between the classes, so they are the hard cases. That is exactly what next week’s tester might find.',
    },
    celebrate: 'You built a first version. Rough is fine: it is a prototype.',
  },
  unplugged: {
    title: 'Sketch it on paper',
    host: 'duck',
    intro: 'Before more screen time, sketch your prototype by hand.',
    activity: {
      type: 'talkCard',
      activity: 'Draw your capstone on paper: each screen or step as a box, with arrows between them. Show the sketch to someone at home and walk them through it.',
      picture: 'pencil',
      question: 'Looking at my sketch, what would you try first, and what is confusing?',
      tip: 'Paper sketches are quick to change. Ask questions about the steps rather than giving the answer.',
    },
    celebrate: 'You explained your idea out loud.',
  },
});
