/** Sprouts week 21 · The Silliness dial · Strand L · Word: Surprise.
 *  Big idea: the dial makes unusual words more likely (pictures only; engines/temperature.ts SILLINESS_STOPS). */
import { c, sixLessons } from '../build.js';

export default sixLessons('sprouts-w21', {
  word: {
    title: 'Surprise',
    host: 'logic',
    intro: 'Here is a new word. Surprise!',
    activity: { type: 'wordCard', word: 'Surprise', picture: 'silly', sentence: 'A surprise is something you did not expect.' },
    celebrate: 'You said a new word!',
  },
  watch: {
    title: 'Bunny turns the dial',
    host: 'bunny',
    intro: 'Watch me turn the Silliness dial!',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'cat', say: 'The computer starts: the cat sat on the…' },
        { picture: 'calm', say: 'Dial low. The computer picks the usual word: chair.' },
        { picture: 'silly', say: 'Dial high. Now a surprising word can win: moon!' },
        { picture: 'moon', say: 'The cat sat on the moon! The dial makes surprises more likely.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Turn the dial',
    host: 'bunny',
    intro: 'Turn the dial and see which picture-word comes next. Try low, then high!',
    activity: {
      type: 'sillinessDial',
      prompt: 'Turn the dial. Which word comes next?',
      sentenceStart: 'The cat sat on the',
      candidates: [
        { word: 'chair', picture: 'chair', logit: 2 },
        { word: 'bed', picture: 'bed', logit: 1.5 },
        { word: 'cake', picture: 'cake', logit: 0.5 },
        { word: 'moon', picture: 'moon', logit: 0 },
      ],
      explain: 'Low on the dial picks the usual word. High on the dial lets surprising words win.',
    },
    celebrate: 'You tried the dial both ways!',
  },
  fix: {
    title: 'Too silly',
    host: 'bunny',
    intro: 'Oops, I wanted a usual sentence, but I got a silly one. Where should the dial go?',
    activity: {
      type: 'tapChoice',
      prompt: 'For the usual word, where does the dial go?',
      choices: [c('low', 'Dial low', 'calm'), c('high', 'Dial high', 'silly')],
      correct: ['low'],
      explain: 'Low on the dial picks the usual word. High picks surprises.',
    },
    celebrate: 'You fixed the dial!',
  },
  project: {
    title: 'Silly lunch',
    host: 'bunny',
    intro: 'Make Pip’s lunch sentence. Turn the dial to choose usual or silly!',
    activity: {
      type: 'sillinessDial',
      prompt: 'Turn the dial. What does Pip eat?',
      sentenceStart: 'For lunch, Pip eats a',
      candidates: [
        { word: 'sandwich', picture: 'sandwich', logit: 2.2 },
        { word: 'pizza', picture: 'pizza', logit: 1.6 },
        { word: 'sock', picture: 'sock', logit: 0.3 },
        { word: 'rocket', picture: 'rocket', logit: 0 },
      ],
      explain: 'A sandwich is usual. A sock is a surprise! The dial changes which words are likely.',
    },
    celebrate: 'You made a usual lunch and a silly lunch!',
  },
  unplugged: {
    title: 'Silly sentences',
    host: 'bunny',
    intro: 'Let’s play silly sentences!',
    activity: {
      type: 'talkCard',
      activity: 'A grown-up starts a sentence, like “I brush my…”. Finish it the usual way, then the silly way.',
      picture: 'silly',
      question: 'Which ending was usual? Which one was a surprise?',
      tip: 'Chat computers pick likely next words. Turning up “silliness” lets less likely words in.',
    },
    celebrate: 'You talked together!',
  },
});
