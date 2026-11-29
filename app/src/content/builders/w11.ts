/** Builders week 11 · Section project: Pip’s safe road · Strands C+D · no new word (reviews “Condition”).
 *  Big idea: sense, think, act — one sensor plus one IF rule. */
import { c, fwd, ifWall, left, loop, maze, sixLessons } from '../build.js';

export default sixLessons('builders-w11', {
  word: {
    title: 'Remember: condition',
    host: 'logic',
    intro: 'Remember this word? Condition!',
    activity: { type: 'wordCard', word: 'Condition', picture: 'question', sentence: 'Pip’s sensor checks a condition: is there a wall ahead?' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Sense, think, act',
    host: 'pip',
    intro: 'Here is how I stay safe on the road. Sense, think, act!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'camera', say: 'Sense: my sensor looks at the square in front of me.' },
        { picture: 'question', say: 'Think: my IF rule asks: is there a wall ahead?' },
        { picture: 'turn-left', say: 'Act: if there is a wall, I turn. Else, I step.' },
        { picture: 'repeat', say: 'I do this again and again in a loop, all the way down the road.' },
      ],
    },
    celebrate: 'You watched sense, think, act!',
  },
  try: {
    title: 'Order the robot',
    host: 'duck',
    intro: 'Put Pip’s three jobs in order.',
    activity: {
      type: 'sequence',
      prompt: 'First, next, last.',
      cards: [
        c('act', 'Act: turn or step', 'turn-left'),
        c('sense', 'Sense: look ahead', 'camera'),
        c('think', 'Think: IF wall?', 'question'),
      ],
      correctOrder: ['sense', 'think', 'act'],
      explain: 'First the sensor senses. Next the IF rule decides. Last Pip acts.',
    },
    celebrate: 'You put sense, think, act in order!',
  },
  fix: {
    title: 'Swapped IF',
    host: 'pip',
    intro: 'My IF rule is mixed up. I step into the wall and turn on the open road!',
    activity: {
      type: 'blockCode',
      mode: 'fix',
      prompt: 'Fix the mixed-up IF.',
      level: maze(['#G#', '#.#', 'S.#']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
      program: [loop(4, ifWall(fwd(), left()))],
      bugPaths: [0],
      maxBlocks: 4,
      hint: 'IF wall: Pip should turn left. Else: Pip should step. Swap the two blocks.',
    },
    celebrate: 'You fixed the rule so Pip stays safe!',
  },
  project: {
    title: 'Pip’s safe road',
    host: 'duck',
    intro: 'Build Pip’s safe road robot. Use one sensor and one IF rule. You get four blocks.',
    activity: {
      type: 'blockCode',
      mode: 'build',
      prompt: 'Sense, think, act to the star.',
      level: maze(['G..', '##.', '##^']),
      palette: ['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE'],
      maxBlocks: 4,
      hint: 'Put an IF inside Repeat 5. IF wall: turn left. Else: step.',
    },
    celebrate: 'You built a robot that senses, thinks and acts!',
  },
  unplugged: {
    title: 'Sensors around us',
    host: 'bunny',
    intro: 'Let’s find sensors!',
    activity: {
      type: 'talkCard',
      activity: 'Look for machines that sense and act: a door that opens by itself, a night light, a car that beeps near a wall.',
      picture: 'door',
      question: 'What does this machine sense? What does it do then?',
      tip: 'Many machines sense, think and act with simple IF rules. People wrote those rules.',
    },
    celebrate: 'You talked together!',
  },
});
