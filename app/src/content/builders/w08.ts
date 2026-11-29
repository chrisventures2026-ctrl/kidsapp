/** Builders week 8 · Tricky test items · Strand D · Word: Edge case.
 *  Big idea: red ball, tomato, penguin — unusual examples are easy to get wrong. Optional 2-class model project. */
import { c, sixLessons } from '../build.js';

/** Features: [feathers, beak, fur, flies]. */
const ex = (id: string, label: string, classId: string, features: number[], picture: string = id) => ({ ...c(id, label, picture), classId, features });

export default sixLessons('builders-w08', {
  word: {
    title: 'Edge case',
    host: 'logic',
    intro: 'Here is a new word. Edge case!',
    activity: { type: 'wordCard', word: 'Edge case', picture: 'penguin', sentence: 'An edge case is an unusual example that is easy to get wrong.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Tricky things',
    host: 'duck',
    intro: 'Some test items are tricky. Let’s see why.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'bird', say: 'The computer found a pattern: birds have feathers and fly.' },
        { picture: 'penguin', say: 'A penguin is a bird, but it does not fly. Tricky! That is an edge case.' },
        { picture: 'red-ball', say: 'A red ball is red and round, like an apple. Tricky too!' },
        { picture: 'tomato', say: 'A tomato looks like an apple on every clue. Another edge case.' },
        { picture: 'check', say: 'Testing tricky items helps us find mistakes before they matter.' },
      ],
    },
    celebrate: 'You spotted the tricky ones!',
  },
  try: {
    title: 'Test tricky items',
    host: 'duck',
    intro: 'Teach Pip apples. Then test the tricky ones and watch the sure bar.',
    activity: {
      type: 'teachPip',
      prompt: 'Teach Pip, then test tricky items.',
      mode: 'edge',
      showPercent: true,
      explain: 'The red ball and the tomato look like apples, so Pip can be sure and still make a mistake. Tricky tests show us where.',
    },
    celebrate: 'You tested the tricky items!',
  },
  fix: {
    title: 'Find the mistakes',
    host: 'pip',
    intro: 'I said all of these are apples. Some are tricky. Can you find my mistakes?',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the things that are not apples.',
      choices: [c('red-apple', 'Red apple'), c('red-ball', 'Red ball'), c('green-apple', 'Green apple'), c('tomato', 'Tomato')],
      correct: ['red-ball', 'tomato'],
      explain: 'The red ball and the tomato are red and round like apples. They are edge cases.',
    },
    celebrate: 'You found both tricky ones!',
  },
  project: {
    title: 'Bird or not bird',
    host: 'duck',
    intro: 'Pick examples to teach Pip birds. Then test a penguin, a tricky bird!',
    activity: {
      type: 'trainModel',
      prompt: 'Teach Pip: bird or not a bird?',
      classes: [c('bird', 'Bird'), c('not-bird', 'Not a bird', 'cat')],
      pool: [
        ex('bird', 'Little bird', 'bird', [1, 1, 0, 1]),
        ex('duck', 'Duck', 'bird', [1, 1, 0, 1]),
        ex('owl', 'Owl', 'bird', [1, 1, 0, 1]),
        ex('hen', 'Hen', 'bird', [1, 1, 0, 0]),
        ex('chick', 'Chick', 'bird', [1, 1, 0, 0]),
        ex('cat', 'Cat', 'not-bird', [0, 0, 1, 0]),
        ex('dog', 'Dog', 'not-bird', [0, 0, 1, 0]),
        ex('fish', 'Fish', 'not-bird', [0, 0, 0, 0]),
        ex('bee', 'Bee', 'not-bird', [0, 0, 1, 1]),
        ex('butterfly', 'Butterfly', 'not-bird', [0, 0, 0, 1]),
      ],
      tests: [
        ex('penguin', 'Penguin', 'bird', [1, 1, 0, 0]),
        ex('ladybug', 'Ladybird', 'not-bird', [0, 0, 0, 1]),
        ex('test-owl', 'Another owl', 'bird', [1, 1, 0, 1], 'owl'),
      ],
      minPerClass: 3,
      explain: 'Penguins do not fly, but they have feathers and a beak. Examples like the hen, which hardly flies, help the computer find the right pattern.',
    },
    celebrate: 'You chose good examples and tested a tricky one!',
  },
  unplugged: {
    title: 'Tricky toys',
    host: 'bunny',
    intro: 'Let’s look for tricky things!',
    activity: {
      type: 'talkCard',
      activity: 'Find something at home that looks like something else: a toy apple, a ball like an orange, a cup like a hat.',
      picture: 'red-ball',
      question: 'What tricky thing could fool a computer? Why?',
      tip: 'Edge cases are unusual examples. Testing them is how builders find mistakes in a computer’s pattern.',
    },
    celebrate: 'You talked together!',
  },
});
