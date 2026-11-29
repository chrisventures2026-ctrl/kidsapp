/** Labs week 35 · L3 Lab Pro · Your portfolio · all strands · word "Portfolio".
 *  Choose and summarise your best work; the app exports the Lab Log as a file with no name field (FR-46). */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w35', {
  word: {
    title: 'Word: portfolio',
    host: 'pip',
    intro: 'Your Lab Log holds everything you have made in Labs. A portfolio is a chosen collection of your best work, with a few words about each piece. Artists, designers and engineers all keep one.',
    activity: {
      type: 'wordCard',
      word: 'Portfolio',
      picture: 'books',
      sentence: 'Her portfolio showed her capstone, her model card, and the story of the hardest bug she fixed.',
    },
    celebrate: 'You added “portfolio” to your Word Book.',
  },
  watch: {
    title: 'Pip picks its best',
    host: 'pip',
    intro: 'Here is how I chose what goes in my portfolio from my Lab Log.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'books', say: 'My Lab Log has dozens of pieces. A portfolio shows a few that tell my story best.' },
        { picture: 'trophy', say: 'I picked my capstone, my model card, my fairness audit, and the bug fix I am proudest of.' },
        { picture: 'pencil', say: 'For each, I wrote what it is, what I did, and what I learned.' },
        { picture: 'repeat', say: 'I kept one piece that went badly at first. Showing how I fixed it says a lot.' },
        { picture: 'key', say: 'The exported file holds projects only. There is no name in it, and it stays where I save it.' },
      ],
    },
    celebrate: 'You saw how a portfolio is chosen.',
  },
  try: {
    title: 'In or out?',
    host: 'pip',
    intro: 'Sort what belongs in a portfolio you might show someone, and what should stay out. Think about learning, and think about privacy.',
    activity: {
      type: 'sort',
      prompt: 'Should this go in your portfolio?',
      feature: 'whether it shows your work and keeps you private',
      baskets: [c('in', 'Put it in', 'check'), c('out', 'Leave it out', 'cross')],
      items: [
        it('capstone', 'Your capstone write-up', 'trophy', 'in'),
        it('card', 'Your model card', 'tag', 'in'),
        it('audit', 'Your fairness audit', 'friends', 'in'),
        it('bug', 'A bug you fixed', 'bug', 'in'),
        it('name', 'Your full name', 'cross', 'out'),
        it('address', 'Your home address', 'house', 'out'),
        it('selfie', 'A photo of your face', 'camera', 'out'),
        it('password', 'Any password', 'key', 'out'),
      ],
    },
    celebrate: 'You chose work that shows your skills and keeps you private.',
  },
  fix: {
    title: 'Improve Pip’s summary',
    host: 'pip',
    intro: 'Pip wrote a first draft of its portfolio summary, and it is too vague. Use the checklist to judge it. Tick each item it already meets, then note what is missing.',
    activity: {
      type: 'rubric',
      prompt: 'Tick each checklist item Pip’s draft meets.',
      item: 'Pip’s portfolio summary, first draft.',
      answers: [
        { id: 'p1', text: 'I did lots of projects in Labs and they were all really good.' },
        { id: 'p2', text: 'My best one was the recycling thing. It works.' },
        { id: 'p3', text: 'I learned a lot about AI.' },
      ],
      checklist: [
        'Names a specific project and what it does',
        'Explains one thing you did yourself',
        'Mentions a problem and how you fixed it',
        'Says one specific thing learned',
        'Contains no personal data',
      ],
      explain: 'The draft has no personal data, which is good, but it is too vague to show anything. “The recycling helper guesses the material and asks a person when unsure” says far more than “it works”.',
    },
    celebrate: 'You can tell vague writing from specific writing.',
  },
  project: {
    title: 'Write your summary',
    host: 'pip',
    intro: 'Write the summary at the front of your portfolio. Be specific: name the work, say what you did, and what you learned. It goes into your Lab Log and into the exported file.',
    activity: {
      type: 'writeUp',
      prompt: 'Your portfolio summary.',
      fields: [
        { id: 'best', label: 'Your best project and what it does', placeholder: 'e.g. A revision quiz that scores answers and shows a percent', minChars: 25 },
        { id: 'did', label: 'What you did yourself', placeholder: 'e.g. Wrote the requirements, the code, and ran two tests', minChars: 20 },
        { id: 'bug', label: 'A problem you hit and how you solved it', placeholder: 'e.g. The score was too high; I found two bugs by testing', minChars: 20 },
        { id: 'ai', label: 'One thing you learned about AI', placeholder: 'e.g. A model can look accurate overall and still miss one group', minChars: 20 },
        { id: 'next', label: 'What you want to learn or build next', placeholder: 'e.g. A small game with levels', minChars: 10 },
      ],
      checklist: [
        'Every answer names something specific',
        'You included a problem, not just successes',
        'No names, addresses, photos or passwords',
      ],
      explain: 'A good summary helps a reader understand how you think. The export holds projects only, with no name field.',
    },
    celebrate: 'You wrote a clear, specific portfolio summary.',
  },
  unplugged: {
    title: 'Export and show',
    host: 'logic',
    intro: 'Save your work as a file and look through it with someone.',
    activity: {
      type: 'talkCard',
      activity: 'With a grown-up, open the Lab Log and choose Export portfolio. The app saves your Lab Log and projects as one file on this device. Look through it together.',
      picture: 'books',
      question: 'Which piece of work are you most proud of, and why?',
      tip: 'The file holds projects only, with no name. Decide together where to keep it, and ask before sharing it with anyone.',
    },
    celebrate: 'You saved your portfolio and talked about your work.',
  },
});
