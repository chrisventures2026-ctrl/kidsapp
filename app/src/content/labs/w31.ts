/** Labs week 31 · L3 Lab Pro · Rules for AI · strand M · word "Regulation".
 *  Why there are laws for AI, in plain words. Deliberately general: no specific laws are named. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w31', {
  word: {
    title: 'Word: regulation',
    host: 'logic',
    intro: 'Cars have seatbelt rules, food has labels, and medicines are tested before they are sold. A regulation is a rule set for everyone, usually by a government. Many places are now working out which rules AI needs.',
    activity: {
      type: 'wordCard',
      word: 'Regulation',
      picture: 'books',
      sentence: 'A regulation might say that people must be told when they are talking to an AI, not a person.',
    },
    celebrate: 'You added “regulation” to your Word Book.',
  },
  watch: {
    title: 'Why rules exist',
    host: 'logic',
    intro: 'Here is why societies make rules for new technology, and what AI rules often try to do.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'car', say: 'When cars were new, there were few road rules. Over time, people added licences, speed limits and seatbelts.' },
        { picture: 'books', say: 'Rules try to keep the benefits of a technology while lowering the harm when things go badly.' },
        { picture: 'tag', say: 'Some places have laws that ask companies to say when content is AI-made, or when you are chatting with an AI.' },
        { picture: 'hospital', say: 'Many rules are stricter where mistakes hurt more, like health, schools, jobs, or money.' },
        { picture: 'earth', say: 'Rules differ from place to place and keep changing. Checking a trusted, up-to-date source matters.' },
      ],
    },
    celebrate: 'You saw why rules follow new technology.',
  },
  try: {
    title: 'Sort by risk',
    host: 'logic',
    intro: 'Many approaches to AI rules ask one question first: how much harm could a mistake cause? Sort each use of AI by that question. Lower risk uses usually need lighter rules.',
    activity: {
      type: 'sort',
      prompt: 'How much harm could a mistake cause?',
      feature: 'how much harm a mistake could cause',
      baskets: [c('lower', 'Lower risk', 'check'), c('higher', 'Higher risk', 'question')],
      items: [
        it('songs', 'Suggesting the next song', 'music', 'lower'),
        it('game', 'A game’s computer opponent', 'puzzle', 'lower'),
        it('spam', 'Filtering spam email', 'chat', 'lower'),
        it('filters', 'Fun photo filters on objects', 'camera', 'lower'),
        it('medical', 'Helping spot illness in scans', 'hospital', 'higher'),
        it('hiring', 'Sorting job applications', 'list', 'higher'),
        it('loans', 'Deciding who gets a loan', 'key', 'higher'),
        it('exams', 'Marking exams automatically', 'school', 'higher'),
      ],
    },
    celebrate: 'You sorted uses by risk, just as many rule-makers do.',
  },
  fix: {
    title: 'Fix Pip’s summary',
    host: 'logic',
    intro: 'Pip wrote a quick summary of AI rules, and some lines say more than anyone can be sure of. Tap the lines that are careful and accurate.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which lines are careful and accurate?',
      choices: [
        c('same-law', 'Every country has one law', 'cross'),
        c('some-places', 'Some places have AI laws', 'check'),
        c('human-check', 'Rules can require human checks', 'hands'),
        c('no-mistakes', 'Rules stop all AI mistakes', 'cross'),
        c('labels', 'Some rules require AI labels', 'tag'),
        c('no-rules', 'AI has no rules anywhere', 'cross'),
      ],
      correct: ['some-places', 'human-check', 'labels'],
      explain: 'Rules differ between places and keep changing, and no rule removes every mistake. Careful summaries say “some places” and “can”, and point to a trusted source.',
    },
    celebrate: 'You chose careful words about a changing topic.',
  },
  project: {
    title: 'Write three rules',
    host: 'logic',
    intro: 'Imagine you are setting the AI rules for a school project fair. Write three rules, say who each one protects, and name a downside. Good rules balance benefits and harm.',
    activity: {
      type: 'writeUp',
      prompt: 'Your three rules for AI at a school project fair.',
      fields: [
        { id: 'rule1', label: 'Rule 1, and who it protects', placeholder: 'e.g. Label any AI-made picture, so visitors are not misled', minChars: 20 },
        { id: 'rule2', label: 'Rule 2, and who it protects', placeholder: 'e.g. No project collects visitors’ personal data', minChars: 20 },
        { id: 'rule3', label: 'Rule 3, and who it protects', placeholder: 'e.g. A person checks any AI-made scores before they are shown', minChars: 20 },
        { id: 'tradeoff', label: 'One downside of your rules', placeholder: 'e.g. Labelling takes time and some people may skip it', minChars: 15 },
        { id: 'check', label: 'How would you check the rules are followed?', placeholder: 'e.g. A checklist at each table', minChars: 10 },
      ],
      checklist: [
        'Each rule says who it protects',
        'The rules are in plain words',
        'You named a real downside',
        'Higher-risk uses get stricter rules',
      ],
      explain: 'Rule-making is about trade-offs. Saying who a rule protects, and what it costs, makes your thinking clear to others.',
    },
    celebrate: 'You wrote rules and weighed their trade-offs.',
  },
  unplugged: {
    title: 'Rules at home',
    host: 'duck',
    intro: 'Homes and schools have technology rules too. Talk about one.',
    activity: {
      type: 'talkCard',
      activity: 'With a grown-up, pick one technology rule from home or school, like a screen-time rule, a phone rule, or a rule about sharing photos. Talk about why it exists.',
      picture: 'books',
      question: 'Which rule about technology do you think matters most, and what would you change about it?',
      tip: 'Listen to each other’s reasons. Rules work better when people understand why they exist.',
    },
    celebrate: 'You talked about rules and the reasons behind them.',
  },
});
