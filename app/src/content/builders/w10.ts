/** Builders week 10 · Prompts are instructions · Strand L · Word: Prompt.
 *  Big idea: clear cards get better answers than vague cards. Closed sandbox: every answer is pre-written and reviewed. */
import { sixLessons } from '../build.js';

export default sixLessons('builders-w10', {
  word: {
    title: 'Prompt',
    host: 'logic',
    intro: 'Here is a word you know. Prompt!',
    activity: { type: 'wordCard', word: 'Prompt', picture: 'speech', sentence: 'A prompt is the instructions you give to an AI.' },
    celebrate: 'You remembered a word!',
  },
  watch: {
    title: 'Vague or clear?',
    host: 'bunny',
    intro: 'A prompt is like the steps we give Pip. Let’s see two prompts.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'speech', say: 'Prompt one: “Draw an animal.” That is vague. The computer could pick any animal.' },
        { picture: 'pig', say: 'It made a pig. But we wanted a fish!' },
        { picture: 'speech', say: 'Prompt two: “Draw a blue fish in the sea.” That is clear.' },
        { picture: 'fish', say: 'Now we get a blue fish in the sea. Clear instructions get better answers.' },
      ],
    },
    celebrate: 'You compared two prompts!',
  },
  try: {
    title: 'Pick the clear prompt',
    host: 'bunny',
    intro: 'We want a story about a dog at the park. Which prompt is clearer?',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Which prompt gets the story we want?',
      task: 'A story about a happy dog at the park.',
      options: [
        { id: 'vague', text: 'Tell a story.', answer: 'Once there was a thing. It did some stuff. The end.', good: false },
        {
          id: 'clear',
          text: 'Tell a short story about a happy dog at the park.',
          answer: 'Max the dog ran to the park. He chased a red ball and wagged his tail. Then he napped under a tree.',
          good: true,
        },
      ],
      explain: 'The clear prompt says who and where. The answer matched what we wanted.',
    },
    celebrate: 'You picked the clear instructions!',
  },
  fix: {
    title: 'Fix Pip’s prompt',
    host: 'pip',
    intro: 'I wanted a picture of a cat on a bed. I got a car! Help me fix my prompt.',
    activity: {
      type: 'promptLab',
      mode: 'compare',
      prompt: 'Which prompt fixes it?',
      task: 'A picture of a sleepy cat on a bed.',
      options: [
        { id: 'pips', text: 'Make a picture.', answer: 'A picture of a red car on a road.', good: false },
        { id: 'cat', text: 'A cat.', answer: 'A big lion in the jungle.', good: false },
        { id: 'clear', text: 'A picture of a sleepy cat on a bed.', answer: 'A sleepy cat curled up on a soft bed.', good: true },
      ],
      explain: 'Saying what, how and where makes the prompt clear. Vague prompts leave the computer to pick.',
    },
    celebrate: 'You fixed the prompt by making it clear!',
  },
  project: {
    title: 'Build a story prompt',
    host: 'bunny',
    intro: 'Pick one card for who and one card for where. Clear cards make a clear story!',
    activity: {
      type: 'promptLab',
      mode: 'build',
      prompt: 'Build a prompt from cards.',
      task: 'Make a short story you like.',
      options: [],
      slots: [
        {
          id: 'who',
          label: 'Who is it about?',
          cards: [
            { id: 'dog', text: 'a happy dog' },
            { id: 'robot', text: 'a little robot' },
            { id: 'thing', text: 'something' },
          ],
        },
        {
          id: 'where',
          label: 'Where is it?',
          cards: [
            { id: 'beach', text: 'at the beach' },
            { id: 'space', text: 'in space' },
            { id: 'somewhere', text: 'somewhere' },
          ],
        },
      ],
      answers: {
        'dog|beach': { text: 'A happy dog dug in the sand at the beach. A wave tickled her paws, and she wagged her tail.', good: true },
        'dog|space': { text: 'A happy dog floated in space in a little rocket. She waved a paw at the moon.', good: true },
        'dog|somewhere': { text: 'A happy dog was somewhere. It was hard to tell where. The end.', good: false },
        'robot|beach': { text: 'A little robot built a sandcastle at the beach. It beeped when the waves came in.', good: true },
        'robot|space': { text: 'A little robot zoomed through space. It counted the stars: one, two, three!', good: true },
        'robot|somewhere': { text: 'A little robot was somewhere. Nobody knew where. The end.', good: false },
        'thing|beach': { text: 'Something was at the beach. Maybe a shell? Maybe a crab? It was hard to tell.', good: false },
        'thing|space': { text: 'Something was in space. It was hard to tell what. The end.', good: false },
        'thing|somewhere': { text: 'Something was somewhere. The end.', good: false },
      },
      explain: 'Clear cards for who and where gave a clear story. Vague cards like “something” gave a vague story.',
    },
    celebrate: 'You built a clear prompt!',
  },
  unplugged: {
    title: 'Drawing instructions',
    host: 'bunny',
    intro: 'Let’s give drawing prompts!',
    activity: {
      type: 'talkCard',
      activity: 'Ask a grown-up to “draw an animal”. Then ask for “a pink pig in the mud”. Compare the two drawings.',
      picture: 'draw',
      question: 'Which instructions gave you the drawing you wanted?',
      tip: 'A prompt is a set of instructions. Clear prompts tell an AI who, what and where, just like clear steps for Pip.',
    },
    celebrate: 'You talked together!',
  },
});
