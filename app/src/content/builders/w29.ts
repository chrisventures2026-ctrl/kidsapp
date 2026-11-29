/** Builders week 29 · Next-word machine · Strand L · Word: Next word.
 *  Big idea: chatbots pick likely next words; a dial with named stops (FR-40). Logits: higher = more usual. */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w29', {
  word: {
    title: 'Next word',
    host: 'logic',
    intro: 'Here is a new phrase: next word. A chatbot writes by picking the word that comes next, again and again.',
    activity: { type: 'wordCard', word: 'Next word', picture: 'speech', sentence: 'The next word is the word a chatbot picks to come next.' },
    celebrate: 'You learned an AI word!',
  },
  watch: {
    title: 'One word at a time',
    host: 'pip',
    intro: 'Watch how a next-word machine builds a sentence.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'book', say: 'A next-word machine has seen lots and lots of sentences.' },
        { picture: 'speech', say: 'It starts with: “I brush my…”' },
        { picture: 'chart', say: 'It counts which words usually come next. “Teeth” is the most usual. “Hair” is next.' },
        { picture: 'tooth', say: 'It picks “teeth”, then does it again for the word after that.' },
        { picture: 'thinking', say: 'It is not thinking. It picks likely words from patterns it found.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Turn the dial',
    host: 'pip',
    intro: 'Turn the dial from Careful to Wild. Watch which next words get picked.',
    activity: {
      type: 'sillinessDial',
      prompt: 'Turn the dial. Which word comes next?',
      sentenceStart: 'I brush my…',
      candidates: [
        { word: 'teeth', picture: 'tooth', logit: 3 },
        { word: 'hair', picture: 'hand', logit: 2.4 },
        { word: 'dog', picture: 'dog', logit: 1.4 },
        { word: 'banana', picture: 'banana', logit: 0.6 },
      ],
      dialLabels: 'named',
      explain: 'Careful picks the most usual word almost every time. Wild gives surprising words a bigger chance.',
    },
    celebrate: 'You tried every stop on the dial!',
  },
  fix: {
    title: 'Too wild!',
    host: 'pip',
    intro: 'Oops, my dial was on Wild. I wrote “The cat sat on the banana.” What would Careful pick?',
    activity: {
      type: 'tapChoice',
      prompt: 'The cat sat on the… Tap the most usual word.',
      choices: [c('mat', 'mat', 'square'), c('banana', 'banana'), c('moon', 'moon'), c('cloud', 'cloud')],
      correct: ['mat'],
      explain: '“Mat” is the most usual next word. The Careful stop picks the most usual word.',
    },
    celebrate: 'You found the usual word!',
  },
  project: {
    title: 'Write a sentence',
    host: 'duck',
    intro: 'Pick a dial stop for a story about a picnic. Will it be careful or wild?',
    activity: {
      type: 'sillinessDial',
      prompt: 'Pick a stop. Finish the picnic sentence.',
      sentenceStart: 'At the picnic we ate…',
      candidates: [
        { word: 'sandwiches', picture: 'sandwich', logit: 3 },
        { word: 'cake', picture: 'cake', logit: 2.5 },
        { word: 'apples', picture: 'red-apple', logit: 2 },
        { word: 'socks', picture: 'sock', logit: 0.5 },
      ],
      dialLabels: 'named',
      explain: 'You chose how surprising the sentence was. The machine only picks from patterns it has seen.',
    },
    celebrate: 'You made a sentence with the machine!',
  },
  unplugged: {
    title: 'Next-word game',
    host: 'logic',
    intro: 'Let’s be next-word machines together!',
    activity: {
      type: 'talkCard',
      activity: 'Take turns saying the start of a sentence, like “Once upon a…”. The other person says the most usual next word. Then try a silly one!',
      picture: 'speech',
      question: 'Why do chatbots sometimes say things that sound right but are not true?',
      tip: 'Chatbots pick likely words, not checked facts. That is why we check their answers.',
    },
    celebrate: 'You talked together!',
  },
});
