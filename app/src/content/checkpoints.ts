/**
 * Section checkpoints (CURRICULUM §5): 3 picture questions per Sprouts section, 5 per Builders section,
 * 7 per Labs section (6–8 allowed), spread over the strands each section teaches (CURRICULUM §10).
 * Answers are stored on the device for grown-ups only — the child never sees a score.
 */
import type { CheckpointQuestion } from '../contracts.js';
import { c } from './build.js';

export const checkpoints: CheckpointQuestion[] = [
  // S1 · Little Sprouts (code, data, AI & me)
  {
    id: 'cp-s1-c-dress',
    sectionId: 'S1',
    strand: 'C',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps in order: first, next, last.',
      cards: [c('shoe', 'Put on shoes'), c('door', 'Go outside'), c('sock', 'Put on socks')],
      correctOrder: ['sock', 'shoe', 'door'],
      explain: 'First socks, next shoes, last go outside.',
    },
  },
  {
    id: 'cp-s1-d-sort',
    sectionId: 'S1',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Which one goes in the red basket?',
      choices: [c('banana', 'Banana'), c('strawberry', 'Strawberry'), c('leaf', 'Green leaf')],
      correct: ['strawberry'],
      explain: 'The strawberry is red.',
    },
  },
  {
    id: 'cp-s1-m-ask',
    sectionId: 'S1',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'A screen asks where you live. What do you do?',
      choices: [c('ask', 'Ask a grown-up', 'grown-up'), c('type', 'Type it in', 'tablet')],
      correct: ['ask'],
      explain: 'When a screen asks something strange, ask a grown-up.',
    },
  },
  // S2 · Big Sprouts (code, data, AI language)
  {
    id: 'cp-s2-c-sandwich',
    sectionId: 'S2',
    strand: 'C',
    activity: {
      type: 'sequence',
      prompt: 'Help the robot make a sandwich. What comes first?',
      cards: [c('sandwich', 'Eat the sandwich'), c('bread', 'Get the bread'), c('cheese', 'Add the cheese')],
      correctOrder: ['bread', 'cheese', 'sandwich'],
      explain: 'First bread, next cheese, last eat. A job is a list of steps.',
    },
  },
  {
    id: 'cp-s2-d-bias',
    sectionId: 'S2',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip only saw red apples. What should we show Pip?',
      choices: [c('green-apple', 'Green apples'), c('red-apple', 'More red apples')],
      correct: ['green-apple'],
      explain: 'Green apples are apples too. Missing examples cause mistakes.',
    },
  },
  {
    id: 'cp-s2-l-card',
    sectionId: 'S2',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'You want a silly story. Which card do you pick?',
      choices: [c('CALM', 'Calm', 'calm'), c('SILLY', 'Silly', 'silly'), c('HAPPY', 'Happy', 'happy')],
      correct: ['SILLY'],
      explain: 'The silly card makes a silly story.',
    },
  },
  // B1 · Starter Builders (code ×2, data, AI & me, AI language)
  {
    id: 'cp-b1-c-turn',
    sectionId: 'B1',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip faces down, then turns right. Which way does Pip face now?',
      choices: [
        c('left', 'Left', 'arrow-left'),
        c('right', 'Right', 'arrow-right'),
        c('up', 'Up', 'arrow-up'),
      ],
      correct: ['left'],
      explain: 'Turns depend on which way Pip faces. Facing down, a right turn points Pip left.',
    },
  },
  {
    id: 'cp-b1-c-if',
    sectionId: 'B1',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip’s rule: if the light is red, stop. Else, go. The light is green. What does Pip do?',
      choices: [
        c('go', 'Go', 'go'),
        c('stop', 'Stop', 'stop'),
      ],
      correct: ['go'],
      explain: 'The light is not red, so the ELSE part runs: Pip goes.',
    },
  },
  {
    id: 'cp-b1-d-edge',
    sectionId: 'B1',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Which test item could trick an apple sorter?',
      choices: [
        c('tomato', 'Tomato', 'tomato'),
        c('banana', 'Banana', 'banana'),
        c('bread', 'Bread', 'bread'),
      ],
      correct: ['tomato'],
      explain: 'A tomato is red and round like an apple. Tricky test items are called edge cases.',
    },
  },
  {
    id: 'cp-b1-m-real',
    sectionId: 'B1',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'A picture shows a cat with six legs. Where could it come from?',
      choices: [
        c('ai', 'Made by a computer', 'computer'),
        c('photo', 'A normal photo', 'camera'),
      ],
      correct: ['ai'],
      explain: 'Real cats have four legs. Odd details are a clue that a computer made the picture.',
    },
  },
  {
    id: 'cp-b1-l-prompt',
    sectionId: 'B1',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'Which prompt card is clearer?',
      choices: [
        c('clear', 'Draw a red kite', 'kite'),
        c('vague', 'Draw a thing', 'question'),
      ],
      correct: ['clear'],
      explain: 'A clear prompt says exactly what you want, so the answer fits better.',
    },
  },
  // B2 · Maker Builders (code ×2, AI language, data, AI & me)
  {
    id: 'cp-b2-c-debug',
    sectionId: 'B2',
    strand: 'C',
    activity: {
      type: 'sequence',
      prompt: 'Pip’s maze bot stops early. Put the debugging steps in order.',
      cards: [
        c('fix', 'Change the block', 'wrench'),
        c('run', 'Run the program', 'play'),
        c('find', 'Find where it stops', 'magnifier'),
      ],
      correctOrder: ['run', 'find', 'fix'],
      explain: 'Run it, find where it stops, then change that block and run it again.',
    },
  },
  {
    id: 'cp-b2-c-wall',
    sectionId: 'B2',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'The wall-follow rule: if a wall is ahead, turn right. Else, step. What does it help Pip do?',
      choices: [
        c('through', 'Find a way through', 'map'),
        c('jump', 'Jump over walls', 'jump'),
        c('stop', 'Stop at every wall', 'stop'),
      ],
      correct: ['through'],
      explain: 'Following the wall with IF and a loop leads Pip through many mazes.',
    },
  },
  {
    id: 'cp-b2-l-check',
    sectionId: 'B2',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'The answer sounds sure, but the fact card says something else. Which do you trust?',
      choices: [
        c('card', 'The fact card', 'book'),
        c('answer', 'The sure answer', 'speech'),
      ],
      correct: ['card'],
      explain: 'A fluent answer can still be made up. The fact card is how you check.',
    },
  },
  {
    id: 'cp-b2-d-spin',
    sectionId: 'B2',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'A spinner is half sun, half rain. You spin it 100 times. About how many suns?',
      choices: [
        c('fifty', 'About 50', 'sunny'),
        c('hundred', 'About 100', 'sun'),
        c('ten', 'About 10', 'rainy'),
      ],
      correct: ['fifty'],
      explain: 'Half of 100 is 50. With many spins, the tallies settle near the spinner’s parts.',
    },
  },
  {
    id: 'cp-b2-m-helper',
    sectionId: 'B2',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip’s path helper picked a long way round. What do you do?',
      choices: [
        c('check', 'Check it yourself', 'magnifier'),
        c('trust', 'Always use the helper', 'robot'),
      ],
      correct: ['check'],
      explain: 'Helpers can pick a worse route. You can compare and choose the better one.',
    },
  },
  // B3 · Senior Builders (code, data ×2, AI language, AI & me)
  {
    id: 'cp-b3-c-var',
    sectionId: 'B3',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'In Python: apples = 2, then apples = apples + 1. What is apples now?',
      choices: [
        c('three', '3', 'apple'),
        c('two', '2', 'apple'),
        c('twenty-one', '21', 'numbers'),
      ],
      correct: ['three'],
      explain: 'The box called apples held 2. Adding 1 puts 3 back in the box.',
    },
  },
  {
    id: 'cp-b3-d-fair',
    sectionId: 'B3',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Pip’s model saw 20 cat pictures and 2 dog pictures. How can you make it fairer?',
      choices: [
        c('dogs', 'Add more dog pictures', 'dog'),
        c('cats', 'Add more cat pictures', 'cat'),
      ],
      correct: ['dogs'],
      explain: 'Balanced examples make a fairer model.',
    },
  },
  {
    id: 'cp-b3-d-sample',
    sectionId: 'B3',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'A chart about the whole school asked only 3 children. Is it a fair picture?',
      choices: [
        c('no', 'No, too few asked', 'cross'),
        c('yes', 'Yes, three is plenty', 'check'),
      ],
      correct: ['no'],
      explain: 'A tiny sample can give a very different answer from asking everyone.',
    },
  },
  {
    id: 'cp-b3-l-next',
    sectionId: 'B3',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'The next-word machine is set to Careful. “I brush my…” Which word comes next?',
      choices: [
        c('teeth', 'teeth', 'tooth'),
        c('dragon', 'dragon', 'dragon'),
        c('kite', 'kite', 'kite'),
      ],
      correct: ['teeth'],
      explain: 'Careful picks the most likely next word. Turn the dial up for surprising words.',
    },
  },
  {
    id: 'cp-b3-m-private',
    sectionId: 'B3',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'Which things are private? Tap all of them.',
      choices: [
        c('address', 'Your home address', 'house'),
        c('password', 'Your password', 'key'),
        c('colour', 'Your favourite colour', 'rainbow'),
      ],
      correct: ['address', 'password'],
      explain: 'Your address and passwords are private. Keep them to yourself and your grown-ups.',
    },
  },
  // L1 · Lab Starter (code ×3, data ×2, AI language ×2)
  {
    id: 'cp-l1-c-step',
    sectionId: 'L1',
    strand: 'C',
    activity: {
      type: 'sequence',
      prompt: 'Put the debugger steps in order.',
      cards: [
        c('watch', 'Check the variables after that line', 'magnifier'),
        c('start', 'Start the program in step mode', 'play'),
        c('step', 'Run one line', 'arrow-down'),
      ],
      correctOrder: ['start', 'step', 'watch'],
      explain: 'Start in step mode, run one line, then look at how the variables changed.',
    },
  },
  {
    id: 'cp-l1-c-syntax',
    sectionId: 'L1',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'Which line is valid Python?',
      choices: [
        c('ok', 'print("hi")', 'check'),
        c('paren', 'print("hi"', 'question'),
        c('quote', 'print hi")', 'question'),
      ],
      correct: ['ok'],
      explain: 'Brackets and quotes come in pairs. print("hi") opens and closes both.',
    },
  },
  {
    id: 'cp-l1-c-param',
    sectionId: 'L1',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'def double(n): return n * 2. What does double(7) return?',
      choices: [
        c('fourteen', '14', 'numbers'),
        c('nine', '9', 'numbers'),
        c('seventy-two', '72', 'numbers'),
      ],
      correct: ['fourteen'],
      explain: 'The parameter n takes the value 7, and 7 × 2 is 14.',
    },
  },
  {
    id: 'cp-l1-d-acc',
    sectionId: 'L1',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Your model sorted 20 test pictures and got 15 right. What is its accuracy?',
      choices: [
        c('p75', '75%', 'chart'),
        c('p15', '15%', 'chart'),
        c('p20', '20%', 'chart'),
      ],
      correct: ['p75'],
      explain: 'Accuracy is right answers out of all tests: 15 out of 20 is 75%.',
    },
  },
  {
    id: 'cp-l1-d-matrix',
    sectionId: 'L1',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'The confusion matrix shows many dogs guessed as cats. What do you look at first?',
      choices: [
        c('data', 'The dog examples in the training data', 'dog'),
        c('colour', 'The colours of the app', 'paint'),
        c('count', 'Only the number of tests', 'numbers'),
      ],
      correct: ['data'],
      explain: 'Mix-ups often come from the training data. Too few or unclear dog examples is a good first thing to check.',
    },
  },
  {
    id: 'cp-l1-l-token',
    sectionId: 'L1',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'Why can a chatbot struggle to count the letters in a word?',
      choices: [
        c('tokens', 'It works with tokens, not single letters', 'blocks'),
        c('nowords', 'It cannot see words at all', 'cross'),
        c('secret', 'Letters are kept secret', 'key'),
      ],
      correct: ['tokens'],
      explain: 'Text is split into tokens, often whole words or word parts, so single letters are not always visible to it.',
    },
  },
  {
    id: 'cp-l1-l-temp',
    sectionId: 'L1',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'You want the same dependable answer every time. Which temperature do you pick?',
      choices: [
        c('low', '0.1, low', 'calm'),
        c('high', '1.5, high', 'silly'),
      ],
      correct: ['low'],
      explain: 'Low temperature picks the most likely words, so answers change less.',
    },
  },
  // L2 · Lab Maker (code ×2, data ×2, AI language ×2, AI & me)
  {
    id: 'cp-l2-c-list',
    sectionId: 'L2',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'scores = [4, 7, 2]. What does len(scores) return?',
      choices: [
        c('three', '3', 'list'),
        c('thirteen', '13', 'numbers'),
        c('seven', '7', 'numbers'),
      ],
      correct: ['three'],
      explain: 'len counts the items in a list. There are 3 scores.',
    },
  },
  {
    id: 'cp-l2-c-test',
    sectionId: 'L2',
    strand: 'C',
    activity: {
      type: 'sequence',
      prompt: 'Put a good bug-fixing routine in order.',
      cards: [
        c('change', 'Change the code', 'wrench'),
        c('rerun', 'Run all the tests again', 'play'),
        c('test', 'Write a test that shows the bug', 'check'),
      ],
      correctOrder: ['test', 'change', 'rerun'],
      explain: 'A test that shows the bug tells you when it is fixed, and running every test checks nothing else broke.',
    },
  },
  {
    id: 'cp-l2-d-median',
    sectionId: 'L2',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Travel times in minutes: 5, 6, 6, 7, 60. Which describes a typical time best?',
      choices: [
        c('median', 'The median, 6', 'chart'),
        c('mean', 'The mean, 16.8', 'numbers'),
      ],
      correct: ['median'],
      explain: 'One very long trip pulls the mean up. The median stays in the middle.',
    },
  },
  {
    id: 'cp-l2-d-axis',
    sectionId: 'L2',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'A bar chart’s axis starts at 90, not 0. What does that do?',
      choices: [
        c('big', 'Makes small differences look big', 'chart'),
        c('accurate', 'Makes the chart more accurate', 'check'),
        c('nothing', 'Nothing changes', 'cross'),
      ],
      correct: ['big'],
      explain: 'A cut-off axis stretches small gaps. Check where the axis starts.',
    },
  },
  {
    id: 'cp-l2-l-madeup',
    sectionId: 'L2',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'A fluent answer includes a date that is not on the fact card. How should you treat it?',
      choices: [
        c('check', 'Possibly made up, so check a source', 'magnifier'),
        c('true', 'True, because it sounds confident', 'trophy'),
      ],
      correct: ['check'],
      explain: 'Fluent is not the same as true. Check claims against a source.',
    },
  },
  {
    id: 'cp-l2-l-source',
    sectionId: 'L2',
    strand: 'L',
    activity: {
      type: 'tapChoice',
      prompt: 'You asked the chatbot for sources and it listed three. What next?',
      choices: [
        c('open', 'Open and check each one', 'book'),
        c('trust', 'Trust them because they are listed', 'list'),
      ],
      correct: ['open'],
      explain: 'Listed sources can be made up or say something else. Open them and check.',
    },
  },
  {
    id: 'cp-l2-m-resp',
    sectionId: 'L2',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'An AI tool gives unfair advice. Who is responsible for fixing it?',
      choices: [
        c('people', 'The people who build and run it', 'friends'),
        c('ai', 'The AI, because it chose', 'robot'),
        c('nobody', 'Nobody, it is just maths', 'numbers'),
      ],
      correct: ['people'],
      explain: 'People choose the data, build the tool and decide how it is used, so people are responsible.',
    },
  },
  // L3 · Lab Pro (code, data ×2, AI language, AI & me ×3)
  {
    id: 'cp-l3-c-req',
    sectionId: 'L3',
    strand: 'C',
    activity: {
      type: 'tapChoice',
      prompt: 'Which is a clear requirement for your project?',
      choices: [
        c('clear', 'The app saves the score after each game', 'check'),
        c('vague', 'The app is really good', 'star'),
      ],
      correct: ['clear'],
      explain: 'A clear requirement says exactly what the project must do, so you can test it.',
    },
  },
  {
    id: 'cp-l3-d-card',
    sectionId: 'L3',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'What belongs on a model card? Tap all that fit.',
      choices: [
        c('limits', 'What the model does not do well', 'cross'),
        c('data', 'What data it was trained on', 'data'),
        c('password', 'Your password', 'key'),
      ],
      correct: ['limits', 'data'],
      explain: 'A model card says what the model is for, what it learned from and where it struggles.',
    },
  },
  {
    id: 'cp-l3-d-audit',
    sectionId: 'L3',
    strand: 'D',
    activity: {
      type: 'tapChoice',
      prompt: 'Fairness audit: the model is right 95% of the time for one group and 60% for another. What does that show?',
      choices: [
        c('worse', 'It works worse for one group', 'chart'),
        c('fair', 'It is fair overall', 'check'),
      ],
      correct: ['worse'],
      explain: 'A good overall score can hide a group the model serves badly. Test every group.',
    },
  },
  {
    id: 'cp-l3-l-eval',
    sectionId: 'L3',
    strand: 'L',
    activity: {
      type: 'sequence',
      prompt: 'Put the steps for judging sandbox answers in order.',
      cards: [
        c('score', 'Score each answer against it', 'check'),
        c('compare', 'Compare the scores', 'chart'),
        c('list', 'Write the checklist first', 'list'),
      ],
      correctOrder: ['list', 'score', 'compare'],
      explain: 'Decide what a good answer needs first, then score each answer the same way, then compare.',
    },
  },
  {
    id: 'cp-l3-m-jobs',
    sectionId: 'L3',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'Which is most accurate about AI and jobs?',
      choices: [
        c('tasks', 'AI changes some tasks; people still decide and check', 'grown-up'),
        c('all', 'AI will soon do every job alone', 'robot'),
      ],
      correct: ['tasks'],
      explain: 'AI can automate some tasks, while people keep the judgement, care and responsibility.',
    },
  },
  {
    id: 'cp-l3-m-privacy',
    sectionId: 'L3',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'Privacy by design: your quiz app needs a score. What should it collect?',
      choices: [
        c('score', 'Only the score', 'numbers'),
        c('everything', 'Score, name, address and a photo', 'camera'),
      ],
      correct: ['score'],
      explain: 'Collect only what the project needs. Less data means less to protect.',
    },
  },
  {
    id: 'cp-l3-m-rules',
    sectionId: 'L3',
    strand: 'M',
    activity: {
      type: 'tapChoice',
      prompt: 'Why are there laws for AI?',
      choices: [
        c('protect', 'To protect people from harm and unfairness', 'heart'),
        c('faster', 'To make computers faster', 'rocket'),
      ],
      correct: ['protect'],
      explain: 'Rules help make sure AI is safe, fair and honest about what it is.',
    },
  },
];
