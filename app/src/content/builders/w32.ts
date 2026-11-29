/** Builders week 32 · Fair or unfair? · Strand M · Word: Fair.
 *  Big idea: sort fairness cards and pick a side (answers saved on the iPad, FR-44). */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w32', {
  word: {
    title: 'Fair',
    host: 'logic',
    intro: 'Here is a new word: fair. Fair means treating everyone in the right way.',
    activity: { type: 'wordCard', word: 'Fair', picture: 'friends', sentence: 'Fair means treating everyone in the right way.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'The game picker',
    host: 'pip',
    intro: 'Watch a computer pick who plays next. Is it fair?',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'computer', say: 'A class computer picks who plays the game next.' },
        { picture: 'list', say: 'It was trained on old turns. Children in the front row played the most.' },
        { picture: 'thinking', say: 'So it keeps picking the front row. The back row never gets a turn.' },
        { picture: 'friends', say: 'That is unfair. The fix: give everyone the same chance, like taking turns.' },
      ],
    },
    celebrate: 'You noticed what was unfair!',
  },
  try: {
    title: 'Sort the cards',
    host: 'pip',
    intro: 'Read each card. Is it fair or unfair? Put it in a basket.',
    activity: {
      type: 'sort',
      prompt: 'Fair or unfair? Sort each card.',
      items: [
        { ...c('turns', 'Everyone takes turns', 'repeat'), basket: 'fair' },
        { ...c('tall-only', 'Only tall children play', 'cross'), basket: 'unfair' },
        { ...c('same-rules', 'Same rules for all', 'list'), basket: 'fair' },
        { ...c('red-apples', 'Model saw red apples only', 'red-apple'), basket: 'unfair' },
        { ...c('ask-all', 'Ask everyone, not some', 'friends'), basket: 'fair' },
        { ...c('skip-quiet', 'Quiet children get skipped', 'sad'), basket: 'unfair' },
      ],
      baskets: [c('fair', 'Fair', 'check'), c('unfair', 'Unfair', 'cross')],
      feature: 'whether everyone gets a fair chance',
    },
    celebrate: 'You sorted every card carefully!',
  },
  fix: {
    title: 'Fix Pip’s sort',
    host: 'pip',
    intro: 'Oops, I put one card in the Fair basket by mistake. Which one?',
    activity: {
      type: 'tapChoice',
      prompt: 'These are in Fair. Tap the unfair one.',
      choices: [
        c('share', 'Share the snacks equally', 'cookie'),
        c('vote', 'Everyone gets one vote', 'thumbs-up'),
        c('friends-first', 'Friends always go first', 'heart'),
      ],
      correct: ['friends-first'],
      explain: 'If friends always go first, others wait every time. That card belongs in Unfair.',
    },
    celebrate: 'You found the card and moved it!',
  },
  project: {
    title: 'Pick a side',
    host: 'duck',
    intro: 'A robot judges a drawing contest, but it only ever saw drawings of cats. Is that fair? Pick a side and say why.',
    activity: {
      type: 'writeUp',
      prompt: 'Is the robot judge fair? Pick a side.',
      fields: [
        { id: 'side', label: 'Fair or unfair?', placeholder: 'I think it is…', minChars: 4 },
        { id: 'why', label: 'Why?', placeholder: 'Because…', minChars: 10 },
        { id: 'fix', label: 'One way to fix it', placeholder: 'It could…' },
      ],
      checklist: ['I picked a side', 'I gave a reason', 'I thought of a fix'],
      explain: 'Good thinkers pick a side and give a reason. There can be more than one good answer.',
    },
    celebrate: 'You explained your thinking!',
  },
  unplugged: {
    title: 'Fair at home',
    host: 'logic',
    intro: 'Let’s talk about fair rules at home!',
    activity: {
      type: 'talkCard',
      activity: 'Choose one family rule, like who picks the film or who sits in front. Talk about whether it is fair for everyone.',
      picture: 'family',
      question: 'Is fair always the same as everyone getting the same thing?',
      tip: 'There is no single right answer. Listen to their reason and share yours.',
    },
    celebrate: 'You talked together!',
  },
});
