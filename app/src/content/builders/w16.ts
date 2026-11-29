/** Builders week 16 · Check the answer · Strand L · Word: Check.
 *  Big idea: a fluent answer can still be made up; check it against the fact card. */
import { sixLessons } from '../build.js';

export default sixLessons('builders-w16', {
  word: {
    title: 'Check',
    host: 'logic',
    intro: 'Here is a new word: check. To check means to make sure something is true. We check answers against facts we trust.',
    activity: { type: 'wordCard', word: 'Check', picture: 'check', sentence: 'To check is to make sure something is true.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Sounds sure, not true',
    host: 'pip',
    intro: 'Watch a chatbot answer a question. It sounds very sure. Is every part true?',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'speech', say: 'Someone asks: "What colour is a banana?"' },
        { picture: 'banana', say: 'The chatbot says: "A ripe banana is yellow. Bananas grow on tall plants."' },
        { picture: 'question', say: 'Then it adds: "Bananas grow under the ground, like potatoes." It sounds just as sure.' },
        { picture: 'book', say: 'We check a fact card. Bananas grow on plants, not under the ground. That part was made up.' },
        { picture: 'check', say: 'Chatbots put words together that sound right. So we always check the answer.' },
      ],
    },
    celebrate: 'You noticed the made-up part!',
  },
  try: {
    title: 'Check the spider',
    host: 'pip',
    intro: 'Here is a chatbot answer about spiders. Read the fact card. Tap any sentence the card does not support.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the sentences that are made up.',
      question: 'How many legs does a spider have?',
      answer: [
        { text: 'A spider has 8 legs.', madeUp: false },
        { text: 'Spiders are a kind of insect.', madeUp: true },
        { text: 'Many spiders spin webs from silk.', madeUp: false },
      ],
      factCard: ['Spiders have 8 legs.', 'Spiders are not insects. Insects have 6 legs.', 'Many spiders spin webs from silk.'],
      explain: 'The fact card says spiders are not insects. That sentence sounded sure, but it was made up.',
    },
    celebrate: 'You checked each sentence!',
  },
  fix: {
    title: 'Fix the Moon answer',
    host: 'pip',
    intro: 'Oops, my Moon answer sounds good, but two parts are made up. Use the fact card to find them.',
    activity: {
      type: 'factCheck',
      prompt: 'Find the two made-up sentences.',
      question: 'Tell me about the Moon.',
      answer: [
        { text: 'The Moon goes around the Earth.', madeUp: false },
        { text: 'The Moon makes its own light, like the Sun.', madeUp: true },
        { text: 'It takes the Moon one day to go around the Earth.', madeUp: true },
        { text: 'People first walked on the Moon in 1969.', madeUp: false },
      ],
      factCard: [
        'The Moon goes around the Earth about once a month.',
        'The Moon does not make its own light. It shines because sunlight bounces off it.',
        'People first walked on the Moon in 1969.',
      ],
      explain: 'The Moon does not make its own light, and it takes about a month to go around the Earth. A smooth answer still needs checking.',
    },
    celebrate: 'You found both made-up parts! You read slowly.',
  },
  project: {
    title: 'Bee fact checker',
    host: 'duck',
    intro: 'I am writing a bee poster for school. Help me check the chatbot answer before it goes on the poster.',
    activity: {
      type: 'factCheck',
      prompt: 'Check each sentence before the poster.',
      question: 'Tell me some bee facts.',
      answer: [
        { text: 'Honey bees make honey.', madeUp: false },
        { text: 'Every kind of bee lives in a hive.', madeUp: true },
        { text: 'Bees have 6 legs.', madeUp: false },
        { text: 'Bees see the colour red best of all.', madeUp: true },
        { text: 'Bees help flowers make seeds.', madeUp: false },
      ],
      factCard: [
        'Honey bees make honey.',
        'Many kinds of bee live alone, not in a hive.',
        'Bees are insects, so they have 6 legs.',
        'Bees cannot see red well. They see blue and yellow well.',
        'Bees carry pollen, which helps flowers make seeds.',
      ],
      explain: 'Two sentences were made up. Now only checked facts go on the poster.',
    },
    celebrate: 'You checked every fact! Your poster tells the truth.',
  },
  unplugged: {
    title: 'Fact detectives',
    host: 'bunny',
    intro: 'Let’s check a fact together!',
    activity: {
      type: 'talkCard',
      activity: 'Pick one animal fact you think is true. Check it with a grown-up in a book or another trusted place.',
      picture: 'books',
      question: 'Where can we look to check if something is true?',
      tip: 'Chatbots can make up answers that sound sure. Checking a trusted book or asking a grown-up is a good habit for any answer.',
    },
    celebrate: 'You talked together!',
  },
});
