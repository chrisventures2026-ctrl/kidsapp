/** Labs week 30 · L3 Lab Pro · Privacy by design · strand M · word "Personal data".
 *  Build projects that collect nothing they don't need: sort fields, then code that drops unneeded fields. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w30', {
  word: {
    title: 'Word: personal data',
    host: 'pip',
    intro: 'Personal data is information about a real person, like their name, address, face, or birthday. Privacy by design means deciding, before you build, to collect only what the project truly needs. Data you never collect can never leak.',
    activity: {
      type: 'wordCard',
      word: 'Personal data',
      picture: 'key',
      sentence: 'The study timer needs no personal data: it only stores the subject and the number of minutes.',
    },
    celebrate: 'You added “personal data” to your Word Book.',
  },
  watch: {
    title: 'Pip trims a form',
    host: 'pip',
    intro: 'I drafted a sign-up form for my homework planner, then went through it field by field. Watch what I kept.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'list', say: 'My first draft asked for name, birthday, school, address, a face photo, subjects and due dates.' },
        { picture: 'question', say: 'For each field I asked: what does the planner do with this? If the answer is “nothing”, it goes.' },
        { picture: 'book', say: 'Subjects and due dates: needed. The planner cannot work without them.' },
        { picture: 'cross', say: 'Name, birthday, address, face photo: not needed. The planner works fine without them.' },
        { picture: 'key', say: 'Even the data I keep stays on this device, and there is a button to delete it.' },
      ],
    },
    celebrate: 'You saw privacy built in from the start.',
  },
  try: {
    title: 'Needed or not?',
    host: 'pip',
    intro: 'A revision timer app is being designed. Sort each field: does the app need it to work, or not? If you can’t say what the app would do with a field, it probably isn’t needed.',
    activity: {
      type: 'sort',
      prompt: 'Does the revision timer need this field?',
      feature: 'whether the app needs it to work',
      baskets: [c('needed', 'Needed', 'check'), c('not-needed', 'Not needed', 'cross')],
      items: [
        it('subject', 'Subject to revise', 'book', 'needed'),
        it('minutes', 'Study minutes', 'clock', 'needed'),
        it('break', 'Break length', 'bell', 'needed'),
        it('full-name', 'Full name', 'tag', 'not-needed'),
        it('address', 'Home address', 'house', 'not-needed'),
        it('birthday', 'Date of birth', 'cake', 'not-needed'),
        it('face', 'Photo of your face', 'camera', 'not-needed'),
        it('phone', 'Phone number', 'phone', 'not-needed'),
      ],
    },
    celebrate: 'You kept only what the app needs.',
  },
  fix: {
    title: 'Drop the extra fields',
    host: 'pip',
    intro: 'My save function keeps every field from the form, even ones the app does not need. Fix keep_needed so it saves only the fields in NEEDED. Then the printed count should be 2.',
    activity: {
      type: 'codeLab',
      mode: 'debug',
      prompt: 'Make keep_needed save only the fields listed in NEEDED.',
      starter: [
        'NEEDED = ["subject", "minutes"]',
        'form = {"subject": "maths", "minutes": 25,',
        '        "full_name": "hidden", "birthday": "hidden"}',
        '',
        'def keep_needed(record):',
        '    saved = {}',
        '    for key in record:',
        '        saved[key] = record[key]',
        '    return saved',
        '',
        'saved = keep_needed(form)',
        'print(len(saved))',
      ].join('\n'),
      checks: [
        { call: 'len(keep_needed(form))', expectOutput: '2' },
        { expectOutput: '2' },
      ],
      hint: 'Inside the loop, only copy a key when it is in NEEDED. An if statement can check: if key in NEEDED:',
      explain: 'Now the function copies a field only when the app needs it. Fields that are never saved cannot be lost, leaked, or misused.',
    },
    celebrate: 'You wrote privacy into the code itself.',
  },
  project: {
    title: 'Your privacy plan',
    host: 'pip',
    intro: 'Look back at the project you planned in week 25. Write a privacy plan for it: every piece of data it uses, why, and what it will never collect. It is saved to your Lab Log.',
    activity: {
      type: 'writeUp',
      prompt: 'A privacy plan for your project.',
      fields: [
        { id: 'collect', label: 'Data your project uses, and why each piece', placeholder: 'e.g. Quiz answers, to work out the score', minChars: 20 },
        { id: 'never', label: 'Data it will never collect', placeholder: 'e.g. Names, photos of people, locations', minChars: 15 },
        { id: 'where', label: 'Where the data stays', placeholder: 'e.g. Only on this device', minChars: 10 },
        { id: 'delete', label: 'How someone can delete it', placeholder: 'e.g. A clear “delete my data” button', minChars: 10 },
      ],
      checklist: [
        'Every piece of data has a reason',
        'Nothing identifies a real person',
        'You know where the data is stored',
        'Deleting is easy',
      ],
      explain: 'Privacy by design is cheaper than fixing privacy later. If your project needs no personal data at all, that is the best result.',
    },
    celebrate: 'You designed a project that respects people’s privacy.',
  },
  unplugged: {
    title: 'Spot extra fields',
    host: 'logic',
    intro: 'Forms are everywhere. Look at one with fresh eyes.',
    activity: {
      type: 'talkCard',
      activity: 'With a grown-up, look at a sign-up form or a paper form, without filling anything in. For each field, ask what the organisation needs it for.',
      picture: 'key',
      question: 'Which fields seemed unnecessary, and what would you say if a form asked you for them?',
      tip: 'Many forms mark some fields as optional. Talk about leaving optional fields blank when they are not needed.',
    },
    celebrate: 'You questioned what data is really needed.',
  },
});
