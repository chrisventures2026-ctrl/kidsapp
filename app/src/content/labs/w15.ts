/** Labs week 15 · Three bugs, no hints · Strand C · Word: Test.
 *  Big idea: tests are small checks that show which cases work; fix 2–3 bugs without hints (FR-08). */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w15', {
  word: {
    title: 'Test',
    host: 'logic',
    intro: 'This week’s word is test. A test runs your code with a known input and checks the answer. Good tests point straight at a bug.',
    activity: {
      type: 'wordCard',
      word: 'Test',
      picture: 'check',
      sentence: 'A test checks that code gives the answer you expect, like biggest([3, 8]) gives 8.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'Which test catches it?',
    host: 'pip',
    intro: 'This function should return the biggest number in a list. It runs on two tests. One of them shows a bug.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the function and both tests.',
      starter:
        'def biggest(nums):\n    best = 0\n    for n in nums:\n        if n > best:\n            best = n\n    return best\n\nprint(biggest([3, 8, 5]))\nprint(biggest([-4, -2, -9]))',
      checks: [],
      question: 'Which test shows the bug?',
      choices: [c('t1', 'biggest([3, 8, 5])', 'check'), c('t2', 'biggest([-4, -2, -9])', 'bug'), c('none', 'Neither test', 'thinking')],
      correct: ['t2'],
      hint: 'What does best start as? Is any negative number bigger than that?',
      explain: 'best starts at 0, so with only negative numbers it returns 0 instead of −2. Starting from nums[0] fixes it. Tests with unusual inputs find bugs.',
    },
    celebrate: 'You found the test that matters.',
  },
  try: {
    title: 'Two bugs, tests ready',
    host: 'pip',
    intro: 'count_over should count the numbers above a limit. Three tests are ready. There are two bugs, and a hint if you ask.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix both bugs until all three tests pass.',
      starter:
        'def count_over(nums, limit):\n    count = 0\n    for n in nums:\n        if n >= limit:\n            count = 1\n    return count\n\nprint(count_over([5, 10, 15, 20], 10))',
      checks: [
        { call: 'count_over([5, 10, 15, 20], 10)', expectOutput: '2' },
        { call: 'count_over([1, 2], 5)', expectOutput: '0' },
        { call: 'count_over([7, 8, 9], 6)', expectOutput: '3' },
      ],
      hint: 'Is 10 “above” 10? And does count = 1 add one, or set it to one?',
      explain: 'Above means >, not >=. count = count + 1 adds one each time instead of resetting to 1.',
    },
    celebrate: 'Both bugs fixed, and the tests prove it.',
  },
  fix: {
    title: 'Three bugs, no hints',
    host: 'duck',
    intro: 'shop_total adds up prices and takes off a discount when the total is over 20. It has three bugs. No hints this time: use the tests as your guide.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      noHints: true,
      prompt: 'Fix all three bugs so every test passes.',
      starter:
        'def shop_total(prices, discount):\n    total = 0\n    for i in range(1, len(prices)):\n        total = total + prices[i]\n    if total < 20:\n        total = total - discount\n    return discount\n\nprint(shop_total([5, 10, 10], 3))',
      checks: [
        { call: 'shop_total([5, 10, 10], 3)', expectOutput: '22' },
        { call: 'shop_total([4, 6], 3)', expectOutput: '10' },
        { call: 'shop_total([20], 5)', expectOutput: '20' },
        { call: 'shop_total([25], 5)', expectOutput: '20' },
      ],
      hint: 'Read each test that does not match, then trace the code with that input.',
      explain: 'The loop skipped the first price, the discount rule used < instead of >, and the function returned discount instead of total.',
    },
    celebrate: 'Three bugs, no hints. You used the tests like an engineer.',
  },
  project: {
    title: 'Badge level tests',
    host: 'bunny',
    intro: '100 points or more earns gold. 50 or more earns silver, and anything less earns bronze. The tests show what should happen. Fix the two bugs.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      noHints: true,
      prompt: 'Make level_for pass all four tests.',
      starter:
        "def level_for(points):\n    if points >= 50:\n        return 'silver'\n    elif points > 100:\n        return 'gold'\n    else:\n        return 'bronze'\n\nprint(level_for(120))",
      checks: [
        { call: 'level_for(120)', expectOutput: 'gold' },
        { call: 'level_for(100)', expectOutput: 'gold' },
        { call: 'level_for(50)', expectOutput: 'silver' },
        { call: 'level_for(10)', expectOutput: 'bronze' },
      ],
      hint: 'Try each test by hand. Which branch runs first for 120?',
      explain: 'The silver check came first, so gold was never reached. Gold also needs >= 100, so exactly 100 counts. Edge tests like 100 and 50 catch that.',
    },
    celebrate: 'You fixed the order and the edge case.',
  },
  unplugged: {
    title: 'Test a paper plane',
    host: 'logic',
    intro: 'Engineers test real things too.',
    activity: {
      type: 'talkCard',
      activity: 'Fold a paper plane. Before you throw it, write down what you expect. Test it three ways: a soft throw, a hard throw and a throw upward.',
      picture: 'check',
      question: 'Which test told you the most, and what would you change next?',
      tip: 'Say what you expect before each test. A surprise result is a clue, not a mistake.',
    },
    celebrate: 'You tested like an engineer.',
  },
});
