/** Builders week 22 · Maze solver 3: Pip’s helper · Strand C + M · Word: Compare.
 *  Big idea: compare your program with Pip’s automatic path finder (BFS shortest path), and spot when the
 *  helper picks a worse route because it only counts steps. */
import { c, maze, sixLessons } from '../build.js';

export default sixLessons('builders-w22', {
  word: {
    title: 'Compare',
    host: 'logic',
    intro: 'Here is a new word: compare. To compare is to look at two things and see how they differ.',
    activity: { type: 'wordCard', word: 'Compare', picture: 'magnifier', sentence: 'To compare is to look at two things to see how they differ.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Meet Pip’s helper',
    host: 'pip',
    intro: 'I have a helper program that finds paths for me. Watch how it works, and what it does not know.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'map', say: 'The helper is a computer program. It tries every path through the maze, one square at a time.' },
        { picture: 'numbers', say: 'It counts the steps on each path and picks the one with the fewest steps.' },
        { picture: 'water', say: 'But the helper only counts steps. It does not know there is a big puddle on the short path.' },
        { picture: 'thinking', say: 'So we compare its path with ours, and we decide which one is really better.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'You and the helper',
    host: 'pip',
    intro: 'Build your own path to the star. Then the helper shows its path. Compare the number of steps.',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Reach the star, then compare with the helper.',
      level: maze(['S...', '.##.', '.#..', '...G']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP'],
      maxBlocks: 10,
      compareHelper: true,
      hint: 'Try the top row: three steps, turn right, three steps down.',
    },
    celebrate: 'You compared two paths! You counted carefully.',
  },
  fix: {
    title: 'The puddle path',
    host: 'pip',
    intro: 'Oops, the helper picked the shortest path, but it goes through a deep puddle. Pip’s wheels do not like water.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which path is better for Pip?',
      choices: [c('short', 'Short path through puddle', 'water'), c('dry', 'Two steps longer, dry', 'sun')],
      correct: ['dry'],
      explain: 'The helper only counted steps. It did not know about the puddle. People check what a helper does not know.',
    },
    celebrate: 'You spotted what the helper missed!',
  },
  project: {
    title: 'Beat the long way',
    host: 'duck',
    intro: 'This maze has a long way round and a short cut. Find a path, then compare it with the helper. Can you match its steps?',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Solve the maze, then compare with the helper.',
      level: maze(['S....', '.###.', '...#.', '##.#.', 'G....']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP'],
      maxBlocks: 12,
      compareHelper: true,
      hint: 'Short cut: turn right, 2 steps, turn left, 2 steps, turn right, 2 steps, turn right, 2 steps.',
    },
    celebrate: 'You compared your path with the helper! You thought it through.',
  },
  unplugged: {
    title: 'Shortest or best?',
    host: 'bunny',
    intro: 'Let’s compare two ways to walk!',
    activity: {
      type: 'talkCard',
      activity: 'Plan two ways to walk to a nearby place with a grown-up: the shortest way and the nicest or safest way.',
      picture: 'map',
      question: 'Is the shortest way always the best way? What else matters?',
      tip: 'Computer helpers are good at what they are told to count, like steps. People still decide what really matters, like safety.',
    },
    celebrate: 'You talked together!',
  },
});
