/** Labs week 12 · Checkpoint week · All strands · Review only (no new ideas).
 *  Reviews L1: Python (loops, functions, debugging), models (accuracy, balance), chatbots (tokens, temperature, context). */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w12', {
  word: {
    title: 'Review',
    host: 'pip',
    intro: 'This is a review week. There is nothing new to learn, only ideas from this section to practise.',
    activity: {
      type: 'wordCard',
      word: 'Review',
      picture: 'books',
      sentence: 'To review is to go back over what you have learned so you remember it and can use it again.',
    },
    celebrate: 'You started your review week.',
  },
  watch: {
    title: 'Functions and loops',
    host: 'pip',
    intro: 'This program uses a function with a parameter and a loop. Read it carefully and predict the output before you run it.',
    activity: {
      type: 'codeLab',
      mode: 'read',
      prompt: 'Read the program and predict its output.',
      starter: 'def add_up(n):\n    total = 0\n    for i in range(1, n + 1):\n        total = total + i\n    return total\n\nprint(add_up(4))',
      checks: [],
      question: 'What does the program print?',
      choices: [c('six', '6', 'numbers'), c('ten', '10', 'numbers'), c('fifteen', '15', 'numbers')],
      correct: ['ten'],
      hint: 'With n = 4, range(1, n + 1) gives 1, 2, 3 and 4.',
      explain: 'add_up(4) adds 1 + 2 + 3 + 4, which is 10. The + 1 makes the range include n itself.',
    },
    celebrate: 'You read a function and a loop together.',
  },
  try: {
    title: 'Read the results',
    host: 'logic',
    intro: 'A model was tested on 10 held-back examples. It sorted 8 correctly. Both mistakes were cats it called dogs.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap every statement that is true about this model.',
      choices: [
        c('acc-80', 'Its accuracy is 80%', 'check'),
        c('cats-mixed', 'It mixes up cats and dogs', 'cat'),
        c('acc-8', 'Its accuracy is 8%', 'numbers'),
        c('no-problem', 'It has no problems', 'thumbs-up'),
      ],
      correct: ['acc-80', 'cats-mixed'],
      explain: '8 out of 10 is 80%. The confusion matrix would show both mistakes in the cat row, dog column, which points to a cat versus dog problem, perhaps too few cat examples.',
    },
    celebrate: 'You read accuracy and mistakes together.',
  },
  fix: {
    title: 'Two bugs',
    host: 'pip',
    intro: 'This function should return the biggest number in a list. There are two bugs. Use Step to watch biggest change, then fix both.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix both bugs so biggest(numbers) returns the largest value.',
      starter:
        'def biggest(numbers):\n    biggest_so_far = numbers[0]\n    for n in numbers:\n        if n < biggest_so_far:\n            biggest_so_far = n\n    return numbers[0]',
      checks: [
        { call: 'print(biggest([3, 9, 4]))', expectOutput: '9' },
        { call: 'print(biggest([7, 2, 5]))', expectOutput: '7' },
        { call: 'print(biggest([1, 2, 8]))', expectOutput: '8' },
      ],
      hint: 'Check the comparison in the if. Then check which variable the function returns.',
      explain: 'The if should keep a number when it is bigger, so it needs n > biggest_so_far. The function must also return biggest_so_far, not the first item.',
    },
    celebrate: 'You found two bugs by checking one thing at a time.',
  },
  project: {
    title: 'How a chatbot answers',
    host: 'bunny',
    intro: 'Put the steps a chatbot follows in order, from your prompt to the answer. Use what you learned about tokens, scores and temperature.',
    activity: {
      type: 'sequence',
      prompt: 'Put the chatbot’s steps in order, first to last.',
      cards: [
        c('pick', 'Pick using the temperature', 'fire'),
        c('prompt', 'You write a prompt', 'pencil'),
        c('score', 'Score possible next words', 'chart'),
        c('tokens', 'Split text into tokens', 'abc'),
      ],
      correctOrder: ['prompt', 'tokens', 'score', 'pick'],
      explain: 'The prompt is split into tokens, every possible next word gets a score, and temperature decides how the next word is picked. This repeats one token at a time.',
    },
    celebrate: 'You connected every part of the chatbot lab.',
  },
  unplugged: {
    title: 'Teach one idea',
    host: 'logic',
    intro: 'Explaining an idea is one of the best ways to review it.',
    activity: {
      type: 'talkCard',
      activity: 'Choose one idea from this section, like a confusion matrix, tokens or temperature. Explain it to someone at home using an everyday example.',
      picture: 'idea',
      question: 'Which part was hardest to explain, and what example helped most?',
      tip: 'If you can explain it simply, you understand it. The parts that are hard to explain are worth reviewing again.',
    },
    celebrate: 'You taught someone what you learned.',
  },
});
