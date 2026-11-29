/** Labs week 8 · Tokens · Strand L · Word: Token.
 *  Big idea: a language model does not read whole sentences; text is split into tokens first.
 *  Questions avoid exact token counts (they depend on the tokenizer) and ask about patterns instead. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w08', {
  word: {
    title: 'Token',
    host: 'bunny',
    intro: 'Welcome to the chatbot lab. Everything here runs in a closed sandbox with answers written and checked by people. First, how does a chatbot read text?',
    activity: {
      type: 'wordCard',
      word: 'Token',
      picture: 'abc',
      sentence: 'A token is a small piece of text, like a word, part of a word or a punctuation mark, that a language model reads.',
    },
    celebrate: 'Token is now in your Lab Log word list.',
  },
  watch: {
    title: 'Text into pieces',
    host: 'bunny',
    intro: 'Pick a sentence and watch the token strip split it up. Each coloured box is one token. Look at what happens to spaces and punctuation.',
    activity: {
      type: 'tokenLab',
      prompt: 'Tap each sentence and watch how it is split into tokens.',
      samples: ['The lab is open today.', 'Robots read tokens, not sentences.', 'Hello!'],
      question: 'What does a language model actually read?',
      choices: [c('tokens', 'A list of tokens', 'abc'), c('pictures', 'A picture of the page', 'camera'), c('meaning', 'The meaning directly', 'brain')],
      correct: ['tokens'],
      explain: 'Before a model does anything else, the text is split into tokens. The model works with those pieces, not with the page or its meaning.',
    },
    celebrate: 'You looked closely at the token strip.',
  },
  try: {
    title: 'Short and long words',
    host: 'bunny',
    intro: 'Compare short, common words with long or unusual ones. Watch how many pieces each word becomes. Look for a pattern.',
    activity: {
      type: 'tokenLab',
      prompt: 'Tap each sample and compare how the words are split.',
      samples: ['cat', 'cats', 'play', 'replaying', 'unbelievable', 'supercalifragilistic'],
      question: 'Which words tend to be split into more tokens?',
      choices: [c('long-rare', 'Long or unusual words', 'books'), c('short-common', 'Short common words', 'abc')],
      correct: ['long-rare'],
      explain: 'Common short words are often one token. Long or rare words are built from smaller pieces the model has seen before, like re, play and ing.',
    },
    celebrate: 'You found a pattern in how text is split.',
  },
  fix: {
    title: 'The forgotten token',
    host: 'bunny',
    intro: 'I counted the tokens in “I like labs.” and said there were three: I, like and labs. Look at the token strip and find what I left out.',
    activity: {
      type: 'tapChoice',
      prompt: 'What was left out when counting the tokens?',
      choices: [c('full-stop', 'The full stop', 'stop'), c('capital', 'The capital letter I', 'abc'), c('nothing', 'Nothing was left out', 'check')],
      correct: ['full-stop'],
      explain: 'Punctuation is usually its own token, so the full stop counts too. Models even read punctuation to work out where sentences end.',
    },
    celebrate: 'You checked the count against the token strip.',
  },
  project: {
    title: 'Your own sentence',
    host: 'duck',
    intro: 'Type your own sentence into the token strip. Use made-up or everyday words, never names or personal details. Then change it and see how the tokens change.',
    activity: {
      type: 'tokenLab',
      prompt: 'Type a sentence, then try adding a long word, a number or an emoji.',
      samples: ['My favourite planet is Saturn.', 'The 2 robots built 100 towers!', 'Pizza is great 🍕'],
      question: 'Which change usually adds the most tokens?',
      choices: [c('rare-word', 'Adding a long rare word', 'books'), c('common-word', 'Adding a short common word', 'abc')],
      correct: ['rare-word'],
      explain: 'Unusual words, long numbers and emoji are often split into several tokens. That is one reason models can count letters badly: they see pieces, not letters.',
    },
    celebrate: 'You experimented with your own text.',
  },
  unplugged: {
    title: 'Word parts',
    host: 'logic',
    intro: 'People also understand words by their parts.',
    activity: {
      type: 'talkCard',
      activity: 'Find three long words on a sign, a box or in a book. Split each one into smaller parts you know, like un, break and able.',
      picture: 'abc',
      question: 'Which long words could you understand just from their parts?',
      tip: 'Language models use a similar idea: rare words are built from pieces they have seen many times.',
    },
    celebrate: 'You split words into pieces like a tokenizer.',
  },
});
