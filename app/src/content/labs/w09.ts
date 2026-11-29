/** Labs week 9 · Temperature · Strand L · Word: Temperature.
 *  Big idea: the raw temperature value τ (0.1–1.5) and its effect on next-word choice (dialLabels 'value'). */
import { c, sixLessons } from '../build.js';

export default sixLessons('labs-w09', {
  word: {
    title: 'Temperature',
    host: 'bunny',
    intro: 'In Builders you turned a dial with named stops. In Labs you will see the real number behind it.',
    activity: {
      type: 'wordCard',
      word: 'Temperature',
      picture: 'fire',
      sentence: 'Temperature is a setting that makes a model’s next-word choices more predictable when low and more random when high.',
    },
    celebrate: 'Temperature is now in your Lab Log word list.',
  },
  watch: {
    title: 'Scores become chances',
    host: 'bunny',
    intro: 'Watch how a language model picks the next word. Temperature changes the chances, not the words themselves.',
    activity: {
      type: 'scene',
      frames: [
        { picture: 'speech', say: 'The sentence so far is: After school, the robot went to the. The model gives every possible next word a score.' },
        { picture: 'chart', say: 'The scores are turned into chances. lab has the highest chance, and moon has the lowest.' },
        { picture: 'snow', say: 'At temperature 0.1, the gap between chances grows. lab is picked almost every time.' },
        { picture: 'fire', say: 'At temperature 1.5, the chances even out. Surprising words like moon get picked more often.' },
        { picture: 'check', say: 'Low temperature is steady and predictable. High temperature is varied, and sometimes it makes less sense.' },
      ],
    },
    celebrate: 'You learned what the temperature number does.',
  },
  try: {
    title: 'Turn the dial',
    host: 'bunny',
    intro: 'Set the temperature and watch the bars change. Try 0.1, then 1.0, then 1.5. Notice how the chance of the most likely word changes.',
    activity: {
      type: 'sillinessDial',
      prompt: 'Move the temperature dial and watch the chances for each next word.',
      sentenceStart: 'After school, the robot went to the',
      candidates: [
        { word: 'lab', picture: 'computer', logit: 3 },
        { word: 'park', picture: 'park', logit: 2 },
        { word: 'library', picture: 'library', logit: 1.2 },
        { word: 'moon', picture: 'moon', logit: 0.2 },
      ],
      dialLabels: 'value',
      explain: 'At 0.1 the most likely word wins nearly every time. At 1.5 the chances spread out, so less likely words like moon appear more often.',
    },
    celebrate: 'You tested every setting before deciding.',
  },
  fix: {
    title: 'The wrong setting',
    host: 'bunny',
    intro: 'I set up a homework helper that answers maths facts, like 7 times 8. I set the temperature to 1.5, and sometimes the answer is not 56. The words are fine, but the setting is not.',
    activity: {
      type: 'tapChoice',
      prompt: 'Which temperature suits a maths helper best?',
      choices: [c('low', 'Low, like 0.1', 'snow'), c('middle', 'Middle, like 1.0', 'cloud'), c('high', 'High, like 1.5', 'fire')],
      correct: ['low'],
      explain: 'A maths helper needs the most likely answer every time, so a low temperature fits. High temperatures suit tasks where variety is welcome, like brainstorming.',
    },
    celebrate: 'You matched the setting to the job.',
  },
  project: {
    title: 'A story opener',
    host: 'duck',
    intro: 'You are designing a story starter tool. Turn the dial to find a temperature that gives interesting openings that still make sense. Write down the value you choose and why.',
    activity: {
      type: 'sillinessDial',
      prompt: 'Find a temperature that gives a good mix of usual and surprising words.',
      sentenceStart: 'Once upon a time, a dragon',
      candidates: [
        { word: 'flew', picture: 'dragon', logit: 3 },
        { word: 'slept', picture: 'sleep', logit: 2.2 },
        { word: 'sang', picture: 'sing', logit: 1.2 },
        { word: 'baked', picture: 'cake', logit: 0.4 },
      ],
      dialLabels: 'value',
      explain: 'There is no single correct value. Story tools often use a middle temperature, so there is some surprise without losing the sense of the sentence.',
    },
    celebrate: 'You chose a setting and had a reason for it.',
  },
  unplugged: {
    title: 'Usual or surprising',
    host: 'logic',
    intro: 'You can play with temperature without a computer.',
    activity: {
      type: 'talkCard',
      activity: 'With someone at home, take turns starting a sentence. The other person finishes it once in the most usual way, then once in a surprising way.',
      picture: 'speech',
      question: 'When do you want a surprising answer, and when do you want the usual one?',
      tip: 'People change their own “temperature” all the time: careful for facts, playful for stories and jokes.',
    },
    celebrate: 'You played a temperature game.',
  },
});
