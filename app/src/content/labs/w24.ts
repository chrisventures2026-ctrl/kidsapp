/** Labs week 24 · Checkpoint week · all strands · no new word (reviews "Test").
 *  Review games only (the 6–8-question checkpoint lives in checkpoints.ts). */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w24', {
  word: {
    title: 'Remember: test',
    host: 'logic',
    intro: 'This is review week for Lab Maker. Start with a word you used a lot: test. Every lesson this week is a chance to test what you know.',
    activity: {
      type: 'wordCard',
      word: 'Test',
      picture: 'check',
      sentence: 'A test checks that something works the way you expect.',
    },
    celebrate: 'Word remembered.',
  },
  watch: {
    title: 'Review: events loop',
    host: 'pip',
    intro: 'This program mixes a list, a loop and events. Read it and predict the output. Take your time.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the code and predict what it prints.',
      starter:
        "events = ['coin', 'coin', 'bump', 'stop', 'coin']\ncoins = 0\nfor e in events:\n    if e == 'stop':\n        break\n    if e == 'coin':\n        coins = coins + 1\nprint(coins)",
      checks: [],
      question: 'What does this program print?',
      choices: [c('two', '2', 'numbers'), c('three', '3', 'numbers'), c('one', '1', 'numbers'), c('four', '4', 'numbers')],
      correct: ['two'],
      hint: 'break ends the loop. Which coins come before stop?',
      explain: 'Two coins come before stop, and break ends the loop there. The last coin is never reached.',
    },
    celebrate: 'You traced the loop to the end.',
  },
  try: {
    title: 'Review: which average?',
    host: 'pip',
    intro: 'A made-up survey asked how many minutes people waited for a bus. One wait was very long. Pick the fairer average.',
    activity: {
      type: 'chartLab',
      mode: 'meanMedian',
      prompt: 'Compare the mean and the median.',
      title: 'Minutes waiting for the bus (made-up)',
      data: [
        { label: 'Mon', value: 4 },
        { label: 'Tue', value: 6 },
        { label: 'Wed', value: 5 },
        { label: 'Thu', value: 7 },
        { label: 'Fri', value: 48 },
      ],
      question: 'Which average describes a usual wait better?',
      choices: [c('median', 'The median (6)', 'numbers'), c('mean', 'The mean (14)', 'numbers')],
      correct: ['median'],
      explain: 'Friday’s 48-minute wait pulls the mean up to 14. The median, 6, is closer to most days.',
    },
    celebrate: 'You chose the average that fits.',
  },
  fix: {
    title: 'Review: two bugs',
    host: 'duck',
    intro: 'total_points should add the points for every round and double them if there are more than 3 rounds. There are two bugs. Use the tests, no hints.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      noHints: true,
      prompt: 'Fix both bugs so all three tests pass.',
      starter:
        'def total_points(rounds):\n    total = 0\n    for r in rounds:\n        total = total + 1\n    if len(rounds) >= 3:\n        total = total * 2\n    return total\n\nprint(total_points([5, 2, 4, 1]))',
      checks: [
        { call: 'total_points([5, 2, 4, 1])', expectOutput: '24' },
        { call: 'total_points([5, 2, 4])', expectOutput: '11' },
        { call: 'total_points([10])', expectOutput: '10' },
      ],
      hint: 'Trace each test that does not match by hand.',
      explain: 'The loop added 1 instead of r, and “more than 3” means > 3, not >= 3. Testing exactly 3 rounds catches the second bug.',
    },
    celebrate: 'You used the tests to fix both bugs.',
  },
  project: {
    title: 'Review: check it',
    host: 'bunny',
    intro: 'One last check. The sandbox chatbot answered a question about the Moon and named a source. Check each sentence against the fact card.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the sentences the fact card does not support.',
      question: 'Tell me about the Moon and say where you found it.',
      answer: [
        { text: 'The Moon takes about 27 days to orbit the Earth.', madeUp: false },
        { text: 'It has no air to breathe.', madeUp: false },
        { text: 'The Moon is bigger than the Earth.', madeUp: true },
        { text: 'Source: “Moon Facts”, the town library’s space shelf.', madeUp: true },
      ],
      factCard: [
        'Space shelf catalogue: “Our Moon” (2020), “Planets Up Close” (2022).',
        'The Moon orbits the Earth in about 27 days.',
        'The Moon has almost no atmosphere.',
        'The Moon is about a quarter as wide as the Earth.',
      ],
      explain: 'The size claim is false, and “Moon Facts” is not in the catalogue. Check facts and sources, every time.',
    },
    celebrate: 'You checked the facts and the source.',
  },
  unplugged: {
    title: 'Lab Maker look back',
    host: 'logic',
    intro: 'Look back at Lab Maker with a grown-up.',
    activity: {
      type: 'talkCard',
      activity: 'Open your Lab Log with a grown-up. Show them your game, your data detective report and your argument about responsibility.',
      picture: 'book',
      question: 'Which lesson changed how you look at charts, code or AI answers?',
      tip: 'Looking back at your own work shows how far you have come. Your Lab Log keeps everything on this device.',
    },
    celebrate: 'You finished Lab Maker.',
  },
});
