/** Builders week 15 · Write a clear prompt · Strand L · Word: Instruction.
 *  Big idea: build a card prompt that gets the answer you need. Closed sandbox: every answer is pre-written. */
import { sixLessons } from '../build.js';

export default sixLessons('builders-w15', {
  word: {
    title: 'Instruction',
    host: 'logic',
    intro: 'Here is a new word: instruction. An instruction tells someone exactly what to do. Clear instructions get better results.',
    activity: { type: 'wordCard', word: 'Instruction', picture: 'list', sentence: 'An instruction is words that tell someone exactly what to do.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Vague or clear?',
    host: 'pip',
    intro: 'Watch what happens when I get a vague prompt and then a clear one.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'speech', say: 'Someone types: "Tell me about food." That is vague. It does not say what they need.' },
        { picture: 'books', say: 'The chatbot writes a long answer about all kinds of food. It is not what they wanted.' },
        { picture: 'list', say: 'Now they type: "List 3 fruits that are red." That says what, how many and what kind.' },
        { picture: 'strawberry', say: 'The answer is: strawberry, cherry, red apple. A clear prompt got a useful answer.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Build a prompt',
    host: 'pip',
    intro: 'Pick one card for each part of the prompt. Then see the answer. Try different cards!',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Build a prompt that gets 3 sea animals.',
      task: 'You need a list of 3 animals that live in the sea.',
      options: [],
      slots: [
        { id: 'what', label: 'What', cards: [{ id: 'sea', text: 'animals that live in the sea' }, { id: 'any', text: 'some animals' }] },
        { id: 'how', label: 'How', cards: [{ id: 'list3', text: 'as a list of 3' }, { id: 'chat', text: 'tell me stuff' }] },
      ],
      answers: {
        'sea|list3': { text: '1. Octopus  2. Sea turtle  3. Whale', good: true },
        'sea|chat': { text: 'The sea is big and deep. Lots of animals swim there, big and small, and some glow in the dark.', good: false },
        'any|list3': { text: '1. Dog  2. Cow  3. Lion', good: false },
        'any|chat': { text: 'Animals are living things. Some have fur, some have feathers, and some have scales.', good: false },
      },
      explain: 'Saying what you need and how you want it gets the answer you need.',
    },
    celebrate: 'You built a clear prompt! You tried different cards.',
  },
  fix: {
    title: 'Fix Pip’s prompt',
    host: 'pip',
    intro: 'Oops, my prompt was too vague. I needed small dogs, but I got a long answer. Which prompt fixes it?',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Pick the prompt that gets 3 small dog kinds.',
      task: 'Pip needs the names of 3 small kinds of dog.',
      options: [
        {
          id: 'vague',
          text: 'Tell me about dogs.',
          answer: 'Dogs are friendly animals. They like walks and they can learn tricks. People have kept dogs for a very long time.',
          good: false,
        },
        {
          id: 'clear',
          text: 'List 3 kinds of small dog.',
          answer: '1. Chihuahua  2. Pug  3. Dachshund',
          good: true,
        },
        {
          id: 'big',
          text: 'List 3 kinds of big dog.',
          answer: '1. Great Dane  2. Saint Bernard  3. Newfoundland',
          good: false,
        },
      ],
      explain: 'The clear prompt says how many, what kind, and how to show it. The big-dog prompt is clear, but it asks for the wrong thing.',
    },
    celebrate: 'You fixed the prompt! You read every word.',
  },
  project: {
    title: 'A card for Grandma',
    host: 'duck',
    intro: 'Let’s ask the chatbot for a short poem for Grandma, who loves her garden. Build the prompt from three cards.',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Build a prompt for a short garden poem.',
      task: 'You need a 4-line poem about Grandma’s garden for a card.',
      options: [],
      slots: [
        { id: 'what', label: 'What', cards: [{ id: 'poem', text: 'Write a poem' }, { id: 'thing', text: 'Write something' }] },
        { id: 'about', label: 'About', cards: [{ id: 'garden', text: 'about Grandma’s garden' }, { id: 'anything', text: 'about anything' }] },
        { id: 'size', label: 'How long', cards: [{ id: 'four', text: 'in 4 short lines' }, { id: 'long', text: 'as long as you like' }] },
      ],
      answers: {
        'poem|garden|four': {
          text: 'Grandma’s garden, green and bright,\nTulips waking in the light.\nBees are humming, flowers grow,\nAll the love that Grandma sows.',
          good: true,
        },
        'poem|garden|long': {
          text: 'A very long poem about Grandma’s garden, with twenty verses about every flower, every bee and every worm. It is too long for a card.',
          good: false,
        },
        'poem|anything|four': {
          text: 'The bus goes down the busy road,\nIt carries such a heavy load.\nIt stops, it goes, it beeps its horn,\nFrom early night to early morn.',
          good: false,
        },
        'poem|anything|long': {
          text: 'A long poem about the sea, then the moon, then a lost sock. It never talks about Grandma or her garden.',
          good: false,
        },
        'thing|garden|four': {
          text: 'Grandma has a garden.\nIt has flowers.\nIt has a path.\nIt has a shed.',
          good: false,
        },
        'thing|garden|long': {
          text: 'A long list of facts about how to plant seeds, water them and pull out weeds. It is not a poem.',
          good: false,
        },
        'thing|anything|four': {
          text: 'Pizza is round.\nCats can purr.\nThe sky is up.\nShoes go on feet.',
          good: false,
        },
        'thing|anything|long': {
          text: 'A very long story about a dragon who learns to bake bread. It is fun, but it is not a card for Grandma.',
          good: false,
        },
      },
      explain: 'The best prompt says what to write, what it is about, and how long. Every card mattered.',
    },
    celebrate: 'You wrote a clear prompt! You thought about every part.',
  },
  unplugged: {
    title: 'Clear instructions game',
    host: 'bunny',
    intro: 'Let’s play the clear instructions game!',
    activity: {
      type: 'talkCard',
      activity: 'Ask a grown-up to draw something, first with a vague instruction like "draw a thing". Then try a clear one: "draw a red house with 2 windows".',
      picture: 'pencil',
      question: 'Which instruction got the drawing you wanted? Why?',
      tip: 'A chatbot, like a person, can only use the words you give it. Saying what, how many and how long helps a lot.',
    },
    celebrate: 'You talked together!',
  },
});
