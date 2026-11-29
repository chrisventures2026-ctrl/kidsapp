/** Labs week 13 · Lists and loops · Strand C · Word: List.
 *  Big idea: work through collections of values with a for loop. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w13', {
  word: {
    title: 'List',
    host: 'logic',
    intro: 'This week’s word is list. A list keeps many values in order, under one name. Loops let you visit each value in turn.',
    activity: {
      type: 'wordCard',
      word: 'List',
      picture: 'list',
      sentence: 'A list is an ordered collection of values, like scores = [4, 7, 2].',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'Read the loop',
    host: 'pip',
    intro: 'Here is a short program with a list and a loop. Read it line by line. Then predict what it prints.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the code. What does it print?',
      starter: 'coins = [3, 5, 2]\ntotal = 0\nfor n in coins:\n    total = total + n\nprint(total)',
      checks: [],
      question: 'What does this program print?',
      choices: [c('ten', '10', 'numbers'), c('three', '3', 'numbers'), c('two', '2', 'numbers'), c('list', '[3, 5, 2]', 'list')],
      correct: ['ten'],
      hint: 'Follow total: it starts at 0, then adds each value in the list.',
      explain: 'The loop visits 3, then 5, then 2. total goes 0 → 3 → 8 → 10, so it prints 10.',
    },
    celebrate: 'You traced the loop one value at a time.',
  },
  try: {
    title: 'Add every score',
    host: 'pip',
    intro: 'This loop should add up all the scores. Right now it only counts them. Change one line so total is the sum.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Change the loop so total is the sum of every score.',
      starter: 'scores = [4, 7, 2, 9]\ntotal = 0\nfor s in scores:\n    total = total + 1\nprint(total)',
      checks: [{ expectOutput: '22' }, { expectVar: { name: 'total', value: '22' } }],
      hint: 'Inside the loop, s is the current score. Add s instead of 1.',
      explain: 'total = total + s adds each score in turn: 4 + 7 + 2 + 9 = 22.',
    },
    celebrate: 'You made the loop use each value.',
  },
  fix: {
    title: 'The missing snack',
    host: 'duck',
    intro: 'I wanted to print every snack, but one is missing. Find the line that skips it. Run the code to test your fix.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix the code so it prints all three snacks.',
      starter: "snacks = ['apple', 'pear', 'plum']\nfor i in range(1, len(snacks)):\n    print(snacks[i])",
      checks: [{ expectOutput: 'apple\npear\nplum' }],
      hint: 'List positions start at 0. Where does range(1, ...) start counting?',
      explain: 'range(1, 3) gives 1 and 2, so position 0 (apple) was skipped. range(len(snacks)) starts at 0.',
    },
    celebrate: 'You found an off-by-one bug. Engineers meet those all the time.',
  },
  project: {
    title: 'Warm days list',
    host: 'bunny',
    intro: 'Build a new list from an old one. Keep only the warm days, then print the list and how many there are.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Change the rule so warm keeps every temperature above 14.',
      starter: 'temps = [12, 18, 9, 21, 15]\nwarm = []\nfor t in temps:\n    if t < 10:\n        warm = warm + [t]\nprint(warm)\nprint(len(warm))',
      checks: [{ expectOutput: '[18, 21, 15]\n3' }, { expectVar: { name: 'warm', value: '[18, 21, 15]' } }],
      hint: 'The if line decides what goes into warm. Which comparison means “above 14”?',
      explain: 'The loop checks each temperature. Only 18, 21 and 15 are above 14, so warm has 3 values.',
    },
    celebrate: 'You built a list with a loop and a rule.',
  },
  unplugged: {
    title: 'Loops at home',
    host: 'logic',
    intro: 'Lists and loops are everywhere, not just in code.',
    activity: {
      type: 'talkCard',
      activity: 'Find a real list at home, like a shopping list or a recipe. Do the same step for every item on it, the way a loop would.',
      picture: 'list',
      question: 'What job at home repeats the same step for every item?',
      tip: 'A loop is “for each item, do this”. Spotting that pattern helps you write shorter code.',
    },
    celebrate: 'You found loops in real life.',
  },
});
