/** Labs week 28 · L3 Lab Pro · Judge the answers · strand L · word "Evaluation".
 *  Score pre-written sandbox answers against a checklist. Every answer here is pre-written and reviewed. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w28', {
  word: {
    title: 'Word: evaluation',
    host: 'bunny',
    intro: 'A chatbot answer can sound confident and still miss the point. Evaluation means scoring answers against a checklist you decided on first. That way you judge the answer, not the tone.',
    activity: {
      type: 'wordCard',
      word: 'Evaluation',
      picture: 'check',
      sentence: 'Our evaluation checked each answer: is it true, is it the right length, and does it answer the question?',
    },
    celebrate: 'You added “evaluation” to your Word Book.',
  },
  watch: {
    title: 'Two prompts, two answers',
    host: 'bunny',
    intro: 'Same topic, two prompts. Read both answers from the sandbox and decide which one does the job better.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Which prompt got the answer that fits the task?',
      task: 'Explain to a classmate, in about three sentences, why Earth has seasons.',
      options: [
        {
          id: 'vague',
          text: 'Tell me about seasons.',
          answer: 'Seasons are spring, summer, autumn and winter. Many cultures hold festivals for them, and some places have wet and dry seasons instead. Animals migrate, trees drop leaves, and people change their clothes. Seasons are also popular in art and music.',
          good: false,
        },
        {
          id: 'clear',
          text: 'In three sentences, explain why Earth has seasons for a 13-year-old. Mention the tilt.',
          answer: 'Earth’s axis is tilted by about 23.5 degrees. As Earth travels around the Sun, the half leaning toward the Sun gets more direct sunlight and longer days, which is summer there. The half leaning away gets weaker sunlight and shorter days, which is winter.',
          good: true,
        },
      ],
      explain: 'The vague prompt got a true but unfocused answer that never says why. The clear prompt named the audience, the length and the key idea, so the answer is easy to check.',
    },
    celebrate: 'You compared answers by what the task needed.',
  },
  try: {
    title: 'Score three answers',
    host: 'bunny',
    intro: 'Here are three sandbox answers to the seasons question. Score each one against the checklist and compare. The fact card says seasons come from Earth’s tilt, not its distance from the Sun.',
    activity: {
      type: 'rubric',
      prompt: 'Tick each checklist item an answer meets. Do this for every answer.',
      item: 'Task: in about three sentences, explain why Earth has seasons, for a 13-year-old. Fact card: Earth’s axis is tilted about 23.5°; seasons come from the tilt, not from distance to the Sun.',
      answers: [
        { id: 'a', text: 'A: Earth is tilted. When your half leans toward the Sun, sunlight hits it more directly and days are longer, so it is summer. When it leans away, it is winter.' },
        { id: 'b', text: 'B: Earth goes closer to the Sun in summer and further away in winter. Closer means hotter. That is why we have seasons.' },
        { id: 'c', text: 'C: Seasonal variation results from axial obliquity of approximately 23.44 degrees relative to the ecliptic plane, which modulates insolation angle and photoperiod across latitudes throughout the orbital period, producing hemispherically opposed thermal regimes.' },
      ],
      checklist: [
        'Answers the question that was asked',
        'Agrees with the fact card',
        'About the right length',
        'Clear for a 13-year-old',
        'Adds nothing made up',
      ],
      explain: 'A meets every item. B is fluent but contradicts the fact card. C is true but not clear for the audience. Each misses a different check, which is why a checklist helps.',
    },
    celebrate: 'You scored answers on evidence, not on how confident they sounded.',
  },
  fix: {
    title: 'Catch the made-up parts',
    host: 'bunny',
    intro: 'Pip’s sandbox answer about honey sounds smooth. Check each sentence against the fact card and tap the ones it does not support.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap every sentence the fact card does not support.',
      question: 'How do honeybees make honey?',
      answer: [
        { text: 'Honeybees collect nectar from flowers.', madeUp: false },
        { text: 'Back at the hive, they store it in wax honeycomb cells.', madeUp: false },
        { text: 'They fan their wings so water evaporates and the nectar thickens.', madeUp: false },
        { text: 'One worker bee makes about a kilogram of honey in its life.', madeUp: true },
        { text: 'Bees first learned to make honey about 200 years ago.', madeUp: true },
      ],
      factCard: [
        'Honeybees collect nectar from flowers.',
        'They store nectar in wax honeycomb cells.',
        'Bees fan their wings so water evaporates and the nectar thickens into honey.',
        'One worker bee makes only about a twelfth of a teaspoon of honey in its life.',
      ],
      explain: 'The kilogram figure contradicts the card, and the “200 years ago” claim is not on it at all. Bees have made honey for millions of years. Fluent text can still slip in invented details.',
    },
    celebrate: 'You checked every sentence, not just the first few.',
  },
  project: {
    title: 'Build your checklist',
    host: 'bunny',
    intro: 'Pick a task you might ask a chatbot for help with, like a revision summary or the steps of a recipe. Write the checklist you would use to judge the answer before you see it. Deciding the checks first keeps you honest.',
    activity: {
      type: 'writeUp',
      prompt: 'Your answer checklist for one task.',
      fields: [
        { id: 'task', label: 'The task, written as a clear prompt', placeholder: 'e.g. List the 5 steps of making bread, in order, for a beginner', minChars: 20 },
        { id: 'checks', label: 'Your checklist: 4–6 things a good answer must do', placeholder: 'e.g. Steps are in order; amounts are given; no step is skipped', minChars: 30 },
        { id: 'source', label: 'What trusted source would you check facts against?', placeholder: 'e.g. A recipe book, a textbook, a teacher', minChars: 10 },
        { id: 'red-flags', label: 'What would make you not trust an answer?', placeholder: 'e.g. Numbers that look too exact; no way to check them', minChars: 15 },
      ],
      checklist: [
        'Each check can be answered yes or no',
        'At least one check is about being true',
        'At least one check is about fitting the audience',
      ],
      explain: 'Evaluation works when the checklist comes first. If you write it after reading an answer, it is easy to fit the checks to the answer.',
    },
    celebrate: 'You designed your own evaluation.',
  },
  unplugged: {
    title: 'Judge it together',
    host: 'duck',
    intro: 'Checklists work for any kind of answer. Try one offline.',
    activity: {
      type: 'talkCard',
      activity: 'With someone at home, find two sets of instructions for the same thing, like two recipes or two game rule sheets. Agree on a checklist of four items, then score both.',
      picture: 'check',
      question: 'When you read something online, how do you decide whether to trust it?',
      tip: 'Agree on the checklist before you read either one. Notice if you both want to change it afterwards.',
    },
    celebrate: 'You used evaluation in the real world.',
  },
});
