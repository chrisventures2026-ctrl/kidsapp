/** Builders week 6 · Sandwich robot · Strand C · Word: Algorithm.
 *  Big idea: write exact steps; Pip follows them literally (the “manual steps alongside the AI” lesson). */
import { c, maze, sixLessons } from '../build.js';

export default sixLessons('builders-w06', {
  word: {
    title: 'Algorithm',
    host: 'logic',
    intro: 'Here is a new word. Algorithm!',
    activity: { type: 'wordCard', word: 'Algorithm', picture: 'sandwich', sentence: 'An algorithm is a list of exact steps that does a job.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Pip makes a sandwich',
    host: 'pip',
    intro: 'I follow steps exactly as they are said. Watch what happens!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'sandwich', say: 'The step says: “Make a sandwich.” Pip does not know how. It needs exact steps.' },
        { picture: 'strawberry', say: 'The next step says: “Put jam on the bread.” Pip puts the whole jar on the bread!' },
        { picture: 'thinking', say: 'Pip did just what the step said. The step was not exact enough.' },
        { picture: 'spoon', say: 'A better step: “Scoop jam with a spoon. Spread it on the bread.”' },
        { picture: 'check', say: 'Now Pip makes a sandwich. Exact steps make a good algorithm.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Sandwich steps',
    host: 'pip',
    intro: 'Put my sandwich steps in order. I will follow them exactly!',
    activity: {
      type: 'sequence',
      prompt: 'First, next, last: make a jam sandwich.',
      cards: [
        c('spoon', 'Scoop jam with spoon'),
        c('top', 'Put other slice on top', 'sandwich'),
        c('bread', 'Take two bread slices'),
        c('plate', 'Put it on a plate'),
        c('spread', 'Spread jam on one slice', 'strawberry'),
      ],
      correctOrder: ['bread', 'spoon', 'spread', 'top', 'plate'],
      explain: 'Bread first, then jam, then the top slice. Pip follows the steps in exactly this order.',
    },
    celebrate: 'You put the steps in order!',
  },
  fix: {
    title: 'Make it exact',
    host: 'pip',
    intro: 'Oops! I spread jam on the table. My step was not exact.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which step tells Pip exactly?',
      choices: [
        c('vague', 'Spread the jam', 'plate'),
        c('exact', 'Spread jam on the bread', 'bread'),
        c('somewhere', 'Put jam somewhere', 'strawberry'),
      ],
      correct: ['exact'],
      explain: '“On the bread” tells Pip exactly where. Pip follows steps just as they are said.',
    },
    celebrate: 'You made the step exact!',
  },
  project: {
    title: 'Sandwich delivery',
    host: 'duck',
    intro: 'Pip will carry the sandwich to a friend. Write exact steps. Pip follows every block just as it is!',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Deliver the sandwich to the star.',
      level: maze(['S..##', '##.##', '##..G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP'],
      maxBlocks: 10,
      hint: 'Step two. Turn right, step two. Turn left, step two.',
    },
    celebrate: 'You wrote exact steps, and Pip followed them!',
  },
  unplugged: {
    title: 'Robot grown-up',
    host: 'bunny',
    intro: 'Let’s make a real snack!',
    activity: {
      type: 'talkCard',
      activity: 'A grown-up is the robot. Tell them how to make a snack, step by step. They do exactly what you say, nothing more!',
      picture: 'bread',
      question: 'Which step needed more exact words?',
      tip: 'Computers follow steps literally, like a robot grown-up. Clear, exact steps are what make an algorithm work.',
    },
    celebrate: 'You talked together!',
  },
});
