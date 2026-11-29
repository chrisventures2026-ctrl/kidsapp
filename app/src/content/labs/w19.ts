/** Labs week 19 · Made-up answers · Strand L · Word: Hallucination.
 *  Big idea: fluent is not true; check every sentence against a fact card. Closed sandbox: all answers are pre-written. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w19', {
  word: {
    title: 'Hallucination',
    host: 'logic',
    intro: 'This week’s word is hallucination. A chatbot can write a confident, smooth answer that is not true. It predicts likely words, and likely is not the same as checked.',
    activity: {
      type: 'wordCard',
      word: 'Hallucination',
      picture: 'cross',
      sentence: 'A hallucination is a confident answer from an AI that is not true.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'Octopus facts',
    host: 'pip',
    intro: 'The sandbox chatbot answered a question about octopuses. It sounds sure of every sentence. Compare each one with the fact card.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the sentences the fact card does not support.',
      question: 'Tell me three facts about octopuses.',
      answer: [
        { text: 'An octopus has eight arms.', madeUp: false },
        { text: 'It has three hearts.', madeUp: false },
        { text: 'Its blood is bright green.', madeUp: true },
        { text: 'Most octopuses live for about 50 years.', madeUp: true },
      ],
      factCard: ['An octopus has eight arms.', 'An octopus has three hearts.', 'Octopus blood is blue.', 'Most octopuses live for one to two years.'],
      explain: 'The blood colour and the lifespan were made up. They sounded just as confident as the true sentences, which is why checking matters.',
    },
    celebrate: 'You checked every sentence, not just the first one.',
  },
  try: {
    title: 'Honeybee answer',
    host: 'pip',
    intro: 'Here is another pre-written chatbot answer, this time about honeybees. Some sentences match the fact card. Find the ones that do not.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap every sentence the fact card does not support.',
      question: 'What is special about honeybees?',
      answer: [
        { text: 'A honeybee has five eyes.', madeUp: false },
        { text: 'Worker bees are all female.', madeUp: false },
        { text: 'A queen bee lives for only one week.', madeUp: true },
        { text: 'Bees make honey from tree sap.', madeUp: true },
      ],
      factCard: ['A honeybee has five eyes.', 'Worker bees are female.', 'A queen bee can live for several years.', 'Bees make honey from flower nectar.'],
      explain: 'The queen’s lifespan and the honey source do not match the fact card. A fluent sentence still needs a source.',
    },
    celebrate: 'You compared the answer with the facts.',
  },
  fix: {
    title: 'Pip trusted it',
    host: 'duck',
    intro: 'Pip copied this mountain answer into a project without checking. Help Pip find what does not match the fact card before it is shared.',
    activity: {
      type: 'factCheck',
      prompt: 'Find the sentences Pip should not have copied.',
      question: 'Tell me about Mount Everest.',
      answer: [
        { text: 'Mount Everest is about 8,849 metres tall.', madeUp: false },
        { text: 'It stands on the border of Nepal and China.', madeUp: false },
        { text: 'It is in the Andes, in South America.', madeUp: true },
        { text: 'Its top is warm all year round.', madeUp: true },
      ],
      factCard: [
        'Mount Everest is about 8,849 metres tall.',
        'It is on the border of Nepal and China, in the Himalayas.',
        'The summit is far below freezing for most of the year.',
      ],
      explain: 'Two sentences contradict the fact card. Copying an answer means you are responsible for checking it first.',
    },
    celebrate: 'You caught the made-up parts before they spread.',
  },
  project: {
    title: 'A safer prompt',
    host: 'bunny',
    intro: 'Some prompts make made-up answers less likely. Compare three prompts and their pre-written answers. Pick the prompt that keeps the answer honest.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Compare the prompts and pick the most honest answer.',
      task: 'Find out how long a giant tortoise can live. Fact card: giant tortoises can live for more than 100 years.',
      options: [
        {
          id: 'vague',
          text: 'Tortoise age?',
          answer: 'Giant tortoises live to exactly 300 years and grow a new shell every ten years.',
          good: false,
        },
        {
          id: 'card',
          text: 'Using only the fact card, how long can a giant tortoise live? If the card does not say, say “I don’t know”.',
          answer: 'The fact card says giant tortoises can live for more than 100 years. It does not say how long the oldest one lived, so I don’t know that part.',
          good: true,
        },
        {
          id: 'fun',
          text: 'Tell me a fun, surprising story about tortoise ages.',
          answer: 'Once a tortoise lived for 1,000 years and saw every king of the forest!',
          good: false,
        },
      ],
      explain: 'Asking the chatbot to use only the fact card, and to say “I don’t know”, gives it a safe way out instead of making something up.',
    },
    celebrate: 'You wrote a prompt that leaves room for “I don’t know”.',
  },
  unplugged: {
    title: 'Confident is not correct',
    host: 'logic',
    intro: 'People can sound sure and still be wrong too.',
    activity: {
      type: 'talkCard',
      activity: 'Play “true or made up” with a grown-up. Each of you says three facts in a very confident voice, and one of them is made up.',
      picture: 'cross',
      question: 'How did you tell which fact was made up? Did a confident voice help or trick you?',
      tip: 'Sounding sure is not evidence. Check facts against a trusted source, for people and chatbots alike.',
    },
    celebrate: 'You practised checking, not trusting.',
  },
});
