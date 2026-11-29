/** Labs week 14 · Build a small game · Strand C · Word: Event.
 *  Big idea: programs that react to events. Events are simulated with a list (no input()). */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w14', {
  word: {
    title: 'Event',
    host: 'logic',
    intro: 'This week’s word is event. An event is something that happens, like a tap or a key press. Games react to events, one at a time.',
    activity: {
      type: 'wordCard',
      word: 'Event',
      picture: 'bell',
      sentence: 'An event is something that happens, like a tap, and a game reacts to it.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'Step through a game',
    host: 'pip',
    intro: 'This game gets its events from a list, as if a player pressed things in that order. Step through it line by line. Watch score change.',
    activity: {
      type: 'codeLab',
      mode: 'step',
      prompt: 'Step through the game and watch score.',
      starter:
        "events = ['tap', 'tap', 'key', 'tap']\nscore = 0\nfor e in events:\n    if e == 'tap':\n        score = score + 1\n    elif e == 'key':\n        score = score + 5\nprint(score)",
      checks: [],
      question: 'What is score at the end?',
      choices: [c('four', '4', 'numbers'), c('eight', '8', 'numbers'), c('six', '6', 'numbers'), c('nine', '9', 'numbers')],
      correct: ['eight'],
      hint: 'Each tap adds 1 and the key adds 5.',
      explain: 'Three taps give 3 and one key gives 5, so score ends at 8.',
    },
    celebrate: 'You followed every event in order.',
  },
  try: {
    title: 'Move left and right',
    host: 'pip',
    intro: 'Pip moves along a line. The game reacts to right moves, but it ignores left moves. Add a branch so left moves count too.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Make each left move take Pip one step back.',
      starter:
        "moves = ['right', 'right', 'left', 'right', 'right']\nx = 0\nfor m in moves:\n    if m == 'right':\n        x = x + 1\nprint(f\"Pip is at {x}\")",
      checks: [{ expectOutput: 'Pip is at 3' }, { expectVar: { name: 'x', value: '3' } }],
      hint: "Add an elif m == 'left': branch that takes 1 away from x.",
      explain: 'Four right moves and one left move: 4 − 1 = 3. Each event gets its own branch.',
    },
    celebrate: 'Your game reacts to two kinds of event.',
  },
  fix: {
    title: 'Quit means stop',
    host: 'duck',
    intro: 'When the player quits, the game should end. Mine keeps counting coins after quit. Find the word that needs to change.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Fix the game so nothing counts after quit.',
      starter:
        "events = ['jump', 'coin', 'coin', 'quit', 'coin']\ncoins = 0\nfor e in events:\n    if e == 'quit':\n        continue\n    if e == 'coin':\n        coins = coins + 1\nprint(f\"Coins: {coins}\")",
      checks: [{ expectOutput: 'Coins: 2' }, { expectVar: { name: 'coins', value: '2' } }],
      hint: 'continue skips one event. Which word leaves the loop completely?',
      explain: 'continue only skips the quit event and keeps going. break ends the loop, so the last coin is not counted.',
    },
    celebrate: 'You fixed the game loop.',
  },
  project: {
    title: 'Coins, stars, bumps',
    host: 'bunny',
    intro: 'Finish a small game. Coins are worth 1 and stars are worth 10. A bump loses a life, and the game ends when lives reach 0.',
    activity: {
      type: 'codeLab',
      mode: 'edit',
      prompt: 'Add the star, bump and game-over rules, then run it.',
      starter:
        "events = ['coin', 'star', 'bump', 'coin', 'bump', 'coin']\nscore = 0\nlives = 2\nfor e in events:\n    if e == 'coin':\n        score = score + 1\n    # star: add 10 to score\n    # bump: take 1 from lives\n    # stop the game when lives is 0\nprint(f\"Score {score}, lives {lives}\")",
      checks: [{ expectOutput: 'Score 12, lives 0' }, { expectVar: { name: 'score', value: '12' } }, { expectVar: { name: 'lives', value: '0' } }],
      hint: 'Use elif for star and bump. After a bump, check if lives == 0 and break.',
      explain: 'coin 1, star 11, bump (1 life), coin 12, bump (0 lives) and the game ends. The last coin never counts.',
    },
    celebrate: 'You built a game loop with events, score and lives.',
  },
  unplugged: {
    title: 'Board game events',
    host: 'logic',
    intro: 'Board games are event programs too.',
    activity: {
      type: 'talkCard',
      activity: 'Play a short board or card game. Each time something happens, say the rule out loud: “When this happens, do that.”',
      picture: 'bell',
      question: 'Which rule in the game is like an if, and which is like a break?',
      tip: 'Game rules are events plus reactions. Writing them as “when … then …” is how game code starts.',
    },
    celebrate: 'You found the events in a real game.',
  },
});
