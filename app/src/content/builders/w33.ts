/** Builders week 33 · What’s mine? · Strand M · Word: Privacy.
 *  Big idea: things that are private and why. Cards name kinds of information only; no real personal data. */
import { c, sixLessons } from '../build.js';

export default sixLessons('builders-w33', {
  word: {
    title: 'Privacy',
    host: 'logic',
    intro: 'Here is a new word: privacy. Privacy is keeping your own information to yourself.',
    activity: { type: 'wordCard', word: 'Privacy', picture: 'key', sentence: 'Privacy is keeping your own information to yourself.' },
    celebrate: 'You learned a new word!',
  },
  watch: {
    title: 'Pip keeps a secret',
    host: 'pip',
    intro: 'Watch what I do when a game asks me questions.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'tablet', say: 'A new game asks: “What is your favourite colour?” Pip says: blue. That is okay to share.' },
        { picture: 'house', say: 'Then it asks: “Where do you live?” That is private. Pip stops.' },
        { picture: 'grown-up', say: 'Pip asks a grown-up first. The grown-up says: we do not share that.' },
        { picture: 'key', say: 'Private things are like a key. You keep them safe, and you choose who gets them.' },
      ],
    },
    celebrate: 'You watched carefully!',
  },
  try: {
    title: 'Private or okay?',
    host: 'pip',
    intro: 'Sort each card. Is it private, or okay to share?',
    activity: {
      type: 'sort',
      prompt: 'Private, or okay to share?',
      items: [
        { ...c('password', 'A password', 'key'), basket: 'private' },
        { ...c('colour', 'Favourite colour', 'paint'), basket: 'share' },
        { ...c('address', 'Home address', 'house'), basket: 'private' },
        { ...c('joke', 'A funny joke', 'happy'), basket: 'share' },
        { ...c('face-photo', 'A photo of your face', 'camera'), basket: 'private' },
        { ...c('dragon', 'A drawing of a dragon', 'dragon'), basket: 'share' },
        { ...c('school', 'Your school’s name', 'school'), basket: 'private' },
        { ...c('food', 'Favourite food', 'pizza'), basket: 'share' },
      ],
      baskets: [c('private', 'Private', 'key'), c('share', 'Okay to share', 'speech')],
      feature: 'whether it could help a stranger find or pretend to be you',
    },
    celebrate: 'You sorted carefully!',
  },
  fix: {
    title: 'Oops, too much',
    host: 'pip',
    intro: 'Oops, my game profile shares too much. Tap the thing I should take off.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap what Pip should keep private.',
      choices: [c('robot', 'Robot avatar', 'robot'), c('address', 'Home address', 'house'), c('colour', 'Favourite colour: blue', 'blue')],
      correct: ['address'],
      explain: 'A home address is private. An avatar and a favourite colour are okay to share.',
    },
    celebrate: 'You kept Pip’s information safe!',
  },
  project: {
    title: 'What would you do?',
    host: 'duck',
    intro: 'A game says: type your password to win a prize. What is the best thing to do?',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the safest choice.',
      choices: [
        c('ask', 'Stop and ask a grown-up', 'grown-up'),
        c('type', 'Type the password', 'key'),
        c('friend', 'Type a friend’s password', 'friends'),
      ],
      correct: ['ask'],
      explain: 'Stopping to ask a grown-up is the safe choice. Passwords stay private, even for a prize.',
    },
    celebrate: 'You made the safe choice!',
  },
  unplugged: {
    title: 'Our privacy rules',
    host: 'logic',
    intro: 'Let’s make privacy rules together!',
    activity: {
      type: 'talkCard',
      activity: 'With a grown-up, write three family rules for apps and games, like “Ask before sharing a photo.” Stick them near the tablet.',
      picture: 'key',
      question: 'Why might a game want to know where you live?',
      tip: 'Pip & Logic never asks for names, photos or addresses. Everything stays on this iPad.',
    },
    celebrate: 'You talked together!',
  },
});
