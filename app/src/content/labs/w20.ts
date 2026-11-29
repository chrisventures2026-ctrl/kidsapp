/** Labs week 20 · Prompts for research · Strand L · Word: Source.
 *  Big idea: ask for sources, then check them. Closed sandbox: every answer and every source is pre-written and fictional. */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w20', {
  word: {
    title: 'Source',
    host: 'logic',
    intro: 'This week’s word is source. A source is where a piece of information comes from, like a book or a museum page. A chatbot can name a source that does not exist, so you check.',
    activity: {
      type: 'wordCard',
      word: 'Source',
      picture: 'books',
      sentence: 'A source is where information comes from, so you can go and check it.',
    },
    celebrate: 'Word added to your Word Book.',
  },
  watch: {
    title: 'Ask for sources',
    host: 'pip',
    intro: 'Two prompts ask the sandbox chatbot about volcanoes. Only one asks where the information comes from. Compare the answers.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Which answer could you check?',
      task: 'Find out how volcanoes form for a school project.',
      options: [
        {
          id: 'plain',
          text: 'How do volcanoes form?',
          answer: 'Volcanoes form when melted rock called magma rises up through cracks in the Earth’s crust.',
          good: false,
        },
        {
          id: 'sources',
          text: 'How do volcanoes form? Name the books or pages you used so I can check them.',
          answer: 'Volcanoes form when magma rises through cracks in the crust. Sources: “Volcano Basics”, page 12, and the town museum’s page “Inside a Volcano”.',
          good: true,
        },
      ],
      explain: 'Both answers sound fine, but only the second gives you something to check. The next step is to check that those sources are real.',
    },
    celebrate: 'You saw why sources matter.',
  },
  try: {
    title: 'Build a research prompt',
    host: 'pip',
    intro: 'Build a prompt from three parts: the question, what to do about sources, and what to do when it is unsure. Try different cards and compare the answers.',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Pick one card for each part, then read the answer.',
      task: 'Research why leaves change colour in autumn.',
      options: [],
      slots: [
        {
          id: 'question',
          label: 'Question',
          cards: [
            { id: 'clear', text: 'Why do leaves change colour in autumn?' },
            { id: 'vague', text: 'Leaves?' },
          ],
        },
        {
          id: 'sources',
          label: 'Sources',
          cards: [
            { id: 'name', text: 'Name the sources you used.' },
            { id: 'none', text: 'No need for sources.' },
          ],
        },
        {
          id: 'unsure',
          label: 'If unsure',
          cards: [
            { id: 'say', text: 'Say when you are not sure.' },
            { id: 'guess', text: 'Always give an answer.' },
          ],
        },
      ],
      answers: {
        'clear|name|say': {
          text: 'In autumn, trees stop making green chlorophyll, so yellow and orange colours show through. Source: “The Tree Book”, chapter 3. I am not sure why some trees turn red, so check that part.',
          good: true,
        },
        'clear|name|guess': {
          text: 'Trees stop making chlorophyll, so other colours show. Red leaves are caused by cold wind painting them. Source: “The Tree Book”, chapter 3.',
          good: false,
        },
        'clear|none|say': {
          text: 'Trees stop making chlorophyll, so other colours show. I am not sure about red leaves. (No sources, so you cannot check this.)',
          good: false,
        },
        'clear|none|guess': {
          text: 'Leaves change colour because the tree gets bored of green. Red ones are the oldest leaves.',
          good: false,
        },
        'vague|name|say': {
          text: 'I am not sure what you want to know about leaves. Can you ask a clearer question?',
          good: false,
        },
        'vague|name|guess': {
          text: 'Leaves are flat and green. Source: “Leaves of the World” by L. Green (this book could not be found).',
          good: false,
        },
        'vague|none|say': {
          text: 'I am not sure what you mean. Leaves are parts of plants.',
          good: false,
        },
        'vague|none|guess': {
          text: 'Leaves grow on trees and fall when it rains a lot.',
          good: false,
        },
      },
      explain: 'The best prompt asks a clear question, asks for sources and allows “I’m not sure”. That gives you an answer you can check.',
    },
    celebrate: 'You built a prompt for real research.',
  },
  fix: {
    title: 'Check the sources',
    host: 'duck',
    intro: 'The chatbot listed three sources about volcanoes. The library catalogue below lists every book the library has. Find the source that does not exist.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the sources the library catalogue does not support.',
      question: 'Which books can I read about volcanoes?',
      answer: [
        { text: '“Volcano Basics” (2019) has a chapter on magma.', madeUp: false },
        { text: '“Earth on Fire” (2021) has photos of lava flows.', madeUp: false },
        { text: '“The Big Book of Lava” by Dr. Ash Stone (2018).', madeUp: true },
      ],
      factCard: [
        'Library catalogue, science shelf:',
        '“Volcano Basics” (2019) · chapters: magma, eruptions, safety',
        '“Earth on Fire” (2021) · photos of lava flows and ash clouds',
      ],
      explain: 'The third book is not in the catalogue. Chatbots can invent titles and authors that sound real. Always look a source up before you use it.',
    },
    celebrate: 'You checked the sources, not just the answer.',
  },
  project: {
    title: 'What the source says',
    host: 'bunny',
    intro: 'The chatbot says its facts come from a museum page. You have the page itself on the card. Check each claim against what the page really says.',
    activity: {
      type: 'factCheck',
      prompt: 'Tap the claims the museum page does not support.',
      question: 'What does the museum page say about whale sharks?',
      answer: [
        { text: 'Whale sharks are the largest fish in the sea.', madeUp: false },
        { text: 'They eat mostly plankton.', madeUp: false },
        { text: 'The page says they hunt seals.', madeUp: true },
        { text: 'The page says they are a kind of whale.', madeUp: true },
      ],
      factCard: [
        'Museum page “Whale sharks”:',
        'The whale shark is the largest fish in the sea.',
        'It feeds mostly on plankton, filtered from the water.',
        'Despite its name, it is a shark, not a whale.',
      ],
      explain: 'A real source can still be quoted wrongly. Two claims say the page says something it does not. Check the source and what it says.',
    },
    celebrate: 'You checked the source and the claims.',
  },
  unplugged: {
    title: 'Two sources agree',
    host: 'logic',
    intro: 'Researchers check more than one source.',
    activity: {
      type: 'talkCard',
      activity: 'Pick one question, like “How far away is the Moon?”. With a grown-up, find the answer in two different places, such as a book and a museum website.',
      picture: 'books',
      question: 'Did the two sources agree? Which one would you trust more, and why?',
      tip: 'When two good sources agree, you can be more confident. When they differ, keep looking.',
    },
    celebrate: 'You checked two sources.',
  },
});
