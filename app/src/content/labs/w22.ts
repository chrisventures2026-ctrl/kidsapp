/** Labs week 22 · Who is responsible? · Strand M · Word: Responsibility.
 *  Big idea: write a short argument and weigh trade-offs. All cases are made up; no personal data asked. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w22', {
  word: {
    title: 'Responsibility',
    host: 'logic',
    intro: 'This week’s word is responsibility. When an AI tool causes a problem, someone has to answer for it. Usually it is shared between the people who make, sell and use the tool.',
    activity: {
      type: 'wordCard',
      word: 'Responsibility',
      picture: 'hands',
      sentence: 'Responsibility means being the one who answers for a choice and its results.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'The homework helper',
    host: 'pip',
    intro: 'Here is a made-up story about a homework app. Something goes a bit wrong. Notice everyone who made a choice along the way.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'computer', say: 'A company builds a homework helper app. They test it on maths, but not on history.' },
        { picture: 'book', say: 'A school tells students to use it for a history project.' },
        { picture: 'cross', say: 'The app gives a made-up date. A student copies it without checking.' },
        { picture: 'thinking', say: 'The company, the school and the student each made a choice. Who should fix what?' },
        { picture: 'hands', say: 'Responsibility is often shared. Each person can do something to stop it happening again.' },
      ],
    },
    celebrate: 'You followed every choice in the story.',
  },
  try: {
    title: 'Judge an argument',
    host: 'pip',
    intro: 'Here are three short arguments about the homework app. Judge each one against the checklist. There is no score, only what you notice.',
    activity: {
      type: 'rubric',
      prompt: 'Read each argument and tick the checklist items it meets.',
      item: 'Who is responsible when a homework app gives a made-up answer?',
      answers: [
        { id: 'a', text: 'The student. They copied it, so it is all their fault.' },
        {
          id: 'b',
          text: 'Mostly the company, because they did not test history. But the student should check too. Testing costs the company time, which is a trade-off.',
        },
        { id: 'c', text: 'AI is bad and nobody should use it ever.' },
      ],
      checklist: ['States a clear position', 'Gives a reason', 'Names a trade-off', 'Thinks about more than one person'],
      explain: 'Strong arguments take a side, give a reason, and admit what the other side costs. Argument b does all four.',
    },
    celebrate: 'You judged arguments by their reasons.',
  },
  fix: {
    title: 'A one-sided argument',
    host: 'duck',
    intro: 'Pip wrote an argument about a video app that picks the next video automatically. It only looks at one side. Use the checklist to find what is missing.',
    activity: {
      type: 'rubric',
      prompt: 'Tick what Pip’s argument already does. The empty boxes show what to add.',
      item: 'Should a video app play the next video automatically for children?',
      answers: [{ id: 'pip', text: 'Yes. Autoplay is great because you never have to choose and the videos keep coming.' }],
      checklist: ['States a clear position', 'Gives a reason', 'Names a trade-off', 'Says who is responsible', 'Thinks about who is affected'],
      explain: 'Pip took a side and gave a reason, but missed the trade-off: autoplay can keep children watching longer than they planned. Who sets the limits, the app or the family?',
    },
    celebrate: 'You found what a fair argument needs.',
  },
  project: {
    title: 'Your argument',
    host: 'bunny',
    intro: 'Now write your own short argument about a made-up case. A town wants an AI camera to count litter in the park. Who is responsible if it counts wrong?',
    activity: {
      type: 'writeUp',
      prompt: 'Write a short argument about the litter camera. Do not include any names or personal details.',
      fields: [
        { id: 'position', label: 'My position', placeholder: 'I think … is mostly responsible because …', minChars: 30 },
        { id: 'tradeoff', label: 'The trade-off', placeholder: 'A good thing about the camera is … but a cost is …', minChars: 30 },
        { id: 'others', label: 'Who else shares it', placeholder: 'The town / the makers / the park visitors could …', minChars: 20 },
      ],
      checklist: ['States a clear position', 'Gives a reason', 'Names a trade-off', 'Thinks about more than one person'],
      explain: 'Your argument is saved in your Lab Log on this device. Good arguments can change when you learn something new.',
    },
    celebrate: 'You wrote a balanced argument.',
  },
  unplugged: {
    title: 'Talk it through',
    host: 'logic',
    intro: 'Share your argument out loud.',
    activity: {
      type: 'talkCard',
      activity: 'Read your litter camera argument to a grown-up. Ask them to argue the other side for one minute, then swap.',
      picture: 'hands',
      question: 'Did hearing the other side change your mind, even a little?',
      tip: 'Changing your mind when you hear a good reason is a strength, not a weakness.',
    },
    celebrate: 'You listened to the other side.',
  },
});
