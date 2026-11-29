/** Labs week 29 · L3 Lab Pro · AI and jobs · strand M · word "Automation".
 *  What AI changes in work and what it doesn't. Balanced and factual: tasks change more often than whole jobs vanish. */
import type { Choice } from '../../contracts.js';
import { c, sixLessons } from '../build.js';

const it = (id: string, label: string, picture: string, basket: string): Choice & { basket: string } => ({ ...c(id, label, picture), basket });

export default sixLessons('labs-w29', {
  word: {
    title: 'Word: automation',
    host: 'pip',
    intro: 'Machines have taken over tasks for a long time: washing machines, calculators, ticket machines. Automation means a machine doing a task people used to do by hand. AI is a new kind of automation, so it is worth thinking about clearly.',
    activity: {
      type: 'wordCard',
      word: 'Automation',
      picture: 'gear',
      sentence: 'Automation means the spam filter sorts the junk mail, so people only read the messages that matter.',
    },
    celebrate: 'You added “automation” to your Word Book.',
  },
  watch: {
    title: 'Tasks, not whole jobs',
    host: 'logic',
    intro: 'Here is a calm way to think about AI and work. Most jobs are bundles of many different tasks.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'list', say: 'A job is a bundle of tasks. A vet examines animals, talks with owners, writes notes, orders supplies.' },
        { picture: 'gear', say: 'New tools often take over some tasks in a job, like writing notes faster, while the other tasks stay.' },
        { picture: 'computer', say: 'When spreadsheets arrived, adding up columns by hand became rare, and people spent more time on planning.' },
        { picture: 'idea', say: 'New tools also create new tasks and jobs: someone has to build, check, fix and explain them.' },
        { picture: 'hands', say: 'Changes can be hard for the people affected. That is why skills, training and fair choices by employers matter.' },
      ],
    },
    celebrate: 'You looked at work as tasks, not headlines.',
  },
  try: {
    title: 'Sort the tasks',
    host: 'pip',
    intro: 'Sort each task by what is true today. Some are tasks where AI tools already help a lot. Others still rely mainly on people, often because they need care, judgement, or hands-on skill.',
    activity: {
      type: 'sort',
      prompt: 'Where does each task sit today?',
      feature: 'whether AI tools help a lot or people still lead',
      baskets: [c('ai-helps', 'AI helps a lot', 'computer'), c('people-lead', 'People still lead', 'hands')],
      items: [
        it('spam', 'Filtering spam email', 'chat', 'ai-helps'),
        it('translate', 'Rough translation of text', 'abc', 'ai-helps'),
        it('photos', 'Sorting thousands of photos', 'camera', 'ai-helps'),
        it('captions', 'First draft of captions', 'speech', 'ai-helps'),
        it('comfort', 'Comforting a worried patient', 'heart', 'people-lead'),
        it('plumbing', 'Fixing a leaking pipe', 'wrench', 'people-lead'),
        it('decide', 'Deciding a school’s rules', 'school', 'people-lead'),
        it('coach', 'Coaching a sports team', 'ball', 'people-lead'),
      ],
    },
    celebrate: 'You sorted tasks by what is true now, not by guesses.',
  },
  fix: {
    title: 'Fix the headlines',
    host: 'logic',
    intro: 'Pip collected some claims about AI and jobs. Some are careful and fair; others are scary or too rosy without evidence. Tap the careful ones.',
    activity: {
      type: 'tapChoice',
      prompt: 'Tap the claims that are careful and balanced.',
      choices: [
        c('all-jobs', 'AI will take every job', 'cross'),
        c('some-tasks', 'AI changes tasks in many jobs', 'check'),
        c('new-jobs', 'New tools also create jobs', 'idea'),
        c('nothing', 'AI changes nothing at work', 'cross'),
        c('no-learning', 'Nobody needs to learn anything', 'cross'),
        c('skills', 'Some changes need new skills', 'books'),
      ],
      correct: ['some-tasks', 'new-jobs', 'skills'],
      explain: 'Claims like “every job” or “nothing changes” ignore the evidence. Careful claims talk about tasks, new work, and skills, and admit nobody knows the future exactly.',
    },
    celebrate: 'You chose careful claims over scary or rosy ones.',
  },
  project: {
    title: 'Look at one job',
    host: 'pip',
    intro: 'Pick a job you are curious about. Break it into tasks and think about where AI tools might help and where people stay essential. Keep it balanced: say what you are not sure about.',
    activity: {
      type: 'writeUp',
      prompt: 'One job, broken into tasks.',
      fields: [
        { id: 'job', label: 'The job you picked', placeholder: 'e.g. Librarian, nurse, game designer, electrician', minChars: 3 },
        { id: 'tasks', label: 'Five tasks people in this job do', placeholder: 'e.g. Help visitors find books; order new books; run reading clubs', minChars: 30 },
        { id: 'ai-help', label: 'Which tasks could AI tools help with, and how?', placeholder: 'e.g. Suggesting books based on what a reader liked', minChars: 20 },
        { id: 'people', label: 'Which tasks still need people, and why?', placeholder: 'e.g. Running a reading club needs a person who listens', minChars: 20 },
        { id: 'unsure', label: 'What are you unsure about?', placeholder: 'e.g. Whether visitors would trust a suggestion from a computer', minChars: 10 },
      ],
      checklist: [
        'You split the job into tasks',
        'You gave a reason for each side',
        'No claim says “all” or “never” without evidence',
        'You named something you are unsure about',
      ],
      explain: 'Thinking in tasks gives a clearer picture than “AI will or won’t take this job”. Your Lab Log keeps this write-up.',
    },
    celebrate: 'You wrote a balanced, thoughtful view.',
  },
  unplugged: {
    title: 'Ask about their work',
    host: 'logic',
    intro: 'The people around you have seen tools change work. Ask them.',
    activity: {
      type: 'talkCard',
      activity: 'Ask a grown-up about the tasks in their work, school, or home life that tools have changed, like computers, phones, or machines.',
      picture: 'gear',
      question: 'What is one task a machine or computer does for you now that people used to do by hand? What got better, and what got harder?',
      tip: 'Share real examples, both good and hard. It is fine to say you don’t know what will change next.',
    },
    celebrate: 'You learned from someone’s real experience.',
  },
});
