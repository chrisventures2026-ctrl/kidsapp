/** Labs week 10 · Better prompts · Strand L · Word: Context.
 *  Big idea: compare and build prompts in the closed sandbox; context changes answers.
 *  Every answer below is pre-written and human-reviewed. No live AI. Build answer keys = card ids joined by '|'. */
import { sixLessons } from '../build.js';

export default sixLessons('labs-w10', {
  word: {
    title: 'Context',
    host: 'bunny',
    intro: 'A chatbot only knows what is in your prompt. The details you add change what comes back.',
    activity: {
      type: 'wordCard',
      word: 'Context',
      picture: 'book',
      sentence: 'Context is the extra information in a prompt, like who it is for and what you need, that shapes the answer.',
    },
    celebrate: 'Context is now in your Lab Log word list.',
  },
  watch: {
    title: 'Same task, two prompts',
    host: 'bunny',
    intro: 'Here are two prompts for the same task. Open each answer and compare them. Decide which prompt gave the model enough to work with.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Open both answers, then pick the prompt that did the job.',
      task: 'Get a packing list for a two-night camping trip.',
      options: [
        {
          id: 'vague',
          text: 'Packing list.',
          answer: 'Here is a packing list: passport, sunscreen, swimsuit, laptop charger, smart shoes.',
          good: false,
        },
        {
          id: 'context',
          text: 'I am going camping for two nights in a rainy forest. List 8 things to pack.',
          answer: '1. Waterproof jacket 2. Tent with a rain cover 3. Sleeping bag 4. Warm socks 5. Torch 6. Water bottle 7. Snacks 8. Spare clothes in a dry bag',
          good: true,
        },
      ],
      explain: 'The first prompt gave no context, so the answer guessed a beach holiday. Adding where, how long and how many items gave a useful list.',
    },
    celebrate: 'You compared answers instead of trusting the first one.',
  },
  try: {
    title: 'Build a prompt',
    host: 'bunny',
    intro: 'Build a prompt from three parts: the topic, the audience and the format. Try different cards and read each answer. Find the combination that is most useful for a science poster.',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Pick one card for each part, then read the answer.',
      task: 'Get a clear explanation of volcanoes for a class science poster.',
      options: [],
      slots: [
        { id: 'topic', label: 'Topic', cards: [{ id: 'topic-vague', text: 'Tell me about volcanoes' }, { id: 'topic-why', text: 'Explain why volcanoes erupt' }] },
        { id: 'audience', label: 'Audience', cards: [{ id: 'aud-none', text: '(no audience)' }, { id: 'aud-class', text: 'for a class of 11-year-olds' }] },
        { id: 'format', label: 'Format', cards: [{ id: 'fmt-any', text: '(any length)' }, { id: 'fmt-three', text: 'in three short sentences' }] },
      ],
      answers: {
        'topic-vague|aud-none|fmt-any': {
          text: 'Volcanoes are found all over the world. Famous ones include Mount Fuji, Vesuvius and Kilauea. There are shield volcanoes, cinder cones and stratovolcanoes, and their history goes back millions of years, with eruptions recorded across many centuries in many different countries…',
          good: false,
        },
        'topic-vague|aud-none|fmt-three': {
          text: 'Volcanoes are found all over the world. Mount Fuji is a famous one. There are several types of volcano.',
          good: false,
        },
        'topic-vague|aud-class|fmt-any': {
          text: 'Volcanoes are mountains that can let out hot melted rock. Some are tall and pointed and some are wide and flat. They are found on every continent, even under the sea, and people study them to keep nearby towns safe…',
          good: false,
        },
        'topic-vague|aud-class|fmt-three': {
          text: 'Volcanoes are mountains that can let out hot melted rock. Some are tall and some are flat. They are found on every continent.',
          good: false,
        },
        'topic-why|aud-none|fmt-any': {
          text: 'Eruptions occur when magma, which is less dense than the surrounding lithosphere, rises through fractures. Dissolved volatiles exsolve as pressure decreases, and the resulting overpressure in the magma chamber can trigger an explosive or effusive eruption depending on viscosity…',
          good: false,
        },
        'topic-why|aud-none|fmt-three': {
          text: 'Magma is less dense than surrounding rock, so it rises. Dissolved gases exsolve as pressure falls. Overpressure in the chamber triggers an eruption.',
          good: false,
        },
        'topic-why|aud-class|fmt-any': {
          text: 'Deep underground it is so hot that rock melts into magma. Magma is lighter than solid rock, so it slowly rises. It also has gas bubbles in it, a bit like a fizzy drink. When the pressure builds up enough, the magma bursts out of the top. That is an eruption, and the magma is called lava once it reaches the surface…',
          good: false,
        },
        'topic-why|aud-class|fmt-three': {
          text: 'Deep underground, rock melts into magma, which is lighter than solid rock and slowly rises. Gas bubbles in the magma build up pressure, like shaking a fizzy drink. When the pressure is too strong, the magma bursts out as lava.',
          good: true,
        },
      },
      explain: 'Each card added context. The topic said what to explain, the audience set the language, and the format kept it poster-sized. Together they gave the most useful answer.',
    },
    celebrate: 'You tested every part of the prompt.',
  },
  fix: {
    title: 'The missing detail',
    host: 'bunny',
    intro: 'I asked for a snack recipe for a class party. The answer used peanuts, but the class needs nut-free food. My follow-up prompt did not help either. Pick the prompt that fixes it.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Read the three prompts and their answers. Pick the one that solves the problem.',
      task: 'Get a nut-free snack recipe for a class party of 25 people.',
      options: [
        {
          id: 'first',
          text: 'Give me a snack recipe.',
          answer: 'Peanut butter cookies: mix peanut butter, sugar and one egg, then bake for 10 minutes. Makes 12.',
          good: false,
        },
        {
          id: 'better',
          text: 'Give me a better snack recipe, please.',
          answer: 'Chocolate hazelnut brownies: melt chocolate with butter, stir in sugar, eggs, flour and chopped hazelnuts, then bake for 25 minutes. Makes 16.',
          good: false,
        },
        {
          id: 'context',
          text: 'Give me a nut-free snack recipe for a class party of 25 people.',
          answer: 'Fruit and oat bars (nut-free): mix oats, mashed banana, raisins and a little honey, press into two trays and bake for 20 minutes. Cut each tray into 13 bars. Always check every packet label for nut warnings.',
          good: true,
        },
      ],
      explain: 'Asking for “better” did not tell the model what was wrong. Stating the need, nut-free and for 25 people, is context the model could act on.',
    },
    celebrate: 'You found the context that was missing.',
  },
  project: {
    title: 'A museum guide',
    host: 'duck',
    intro: 'Design a prompt for a museum guide chatbot. Choose a role, some context about the visitor and the question. Compare the answers and keep the version you would actually use.',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Build the guide’s prompt from three parts and compare the answers.',
      task: 'Get a helpful museum recommendation for a visitor who loves space.',
      options: [],
      slots: [
        { id: 'role', label: 'Role', cards: [{ id: 'role-none', text: '(no role)' }, { id: 'role-guide', text: 'You are a friendly museum guide.' }] },
        { id: 'visitor', label: 'Context', cards: [{ id: 'vis-none', text: '(nothing about the visitor)' }, { id: 'vis-space', text: 'The visitor is 12 and loves space.' }] },
        { id: 'ask', label: 'Question', cards: [{ id: 'ask-what', text: 'What should I see?' }, { id: 'ask-first', text: 'Which room should I visit first, and why?' }] },
      ],
      answers: {
        'role-none|vis-none|ask-what': { text: 'You could see a film, a park, a famous painting or a city landmark.', good: false },
        'role-none|vis-none|ask-first': { text: 'Start with whichever room is nearest the entrance, so you do not have to walk far.', good: false },
        'role-none|vis-space|ask-what': { text: 'You could look at the night sky, read a space book or watch a rocket launch online.', good: false },
        'role-none|vis-space|ask-first': { text: 'If you love space, start somewhere with planets or rockets, because that is what interests you most.', good: false },
        'role-guide|vis-none|ask-what': { text: 'Welcome! We have dinosaurs, ancient art, a space gallery and a hands-on science room. What do you enjoy?', good: false },
        'role-guide|vis-none|ask-first': { text: 'Welcome! Most visitors start with the dinosaur hall on the ground floor, because it is big and easy to find.', good: false },
        'role-guide|vis-space|ask-what': { text: 'Welcome! You will love our space gallery, the planetarium show and the real meteorite you can touch.', good: false },
        'role-guide|vis-space|ask-first': {
          text: 'Welcome! Start with the planetarium, because the next show begins soon and it gives you a tour of the solar system. Then visit the space gallery to touch a real meteorite.',
          good: true,
        },
      },
      explain: 'The role set the tone, the context told the guide what the visitor enjoys, and the precise question asked for one clear choice with a reason. Each part changed the answer.',
    },
    celebrate: 'You designed a prompt and compared every version.',
  },
  unplugged: {
    title: 'Ask with context',
    host: 'logic',
    intro: 'Context changes answers from people too.',
    activity: {
      type: 'talkCard',
      activity: 'Ask someone at home for a film or book suggestion twice: first with no details, then with context about what you enjoy and how much time you have.',
      picture: 'book',
      question: 'How did the extra context change the suggestion?',
      tip: 'Good prompts work like good questions to people. Say what you need, who it is for and what form the answer should take.',
    },
    celebrate: 'You tested context in real life.',
  },
});
