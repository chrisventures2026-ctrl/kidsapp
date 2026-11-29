/**
 * Story cards and pre-written, human-reviewed stories (closed sandbox, CURRICULUM P11).
 * Card ids are the closed-vocabulary enums from src/engines/schemas.ts.
 *
 * Keys: `${who}|${action}|${place}|${mood}`, with '*' for a slot that is not used.
 *
 * LOOKUP ORDER (findStory) — the first key that exists wins; missing slots are '*':
 *   1. who|action|place|mood   (exact)
 *   2. who|action|place|*      (ignore mood)
 *   3. who|*|place|*           (who + place: all 16 exist, so any who+place pick keeps both)
 *   4. *|action|*|*            (action only)
 *   5. who|*|*|*               (who only: all 4 exist)
 *   6. *|*|place|*             (place only: all 4 exist)
 *   7. *|*|*|*                 (gentle global fallback — always exists)
 * So every combination of cards resolves to a story.
 *
 * The who×place stories are assembled at build time from fixed, reviewed sentences
 * (one per place, one per character); the output is plain static text.
 */
import type { Choice, ContentApi, PictureId } from '../contracts.js';
import { PromptActionEnum, PromptMoodEnum, PromptPlaceEnum, PromptWhoEnum } from '../engines/schemas.js';
import { c } from './build.js';

export type Slot = 'who' | 'action' | 'place' | 'mood';
export type Story = ContentApi['stories'][string];
export type StorySelection = Partial<Record<Slot, string>>;

type Who = (typeof PromptWhoEnum.options)[number];
type Action = (typeof PromptActionEnum.options)[number];
type Place = (typeof PromptPlaceEnum.options)[number];
type Mood = (typeof PromptMoodEnum.options)[number];

const WHO: Record<Who, Choice> = {
  PIP_ROBOT: c('PIP_ROBOT', 'Pip', 'robot'),
  LOGIC_CAT: c('LOGIC_CAT', 'Logic the cat', 'cat'),
  DATA_DUCK: c('DATA_DUCK', 'Data Duck', 'duck'),
  BYTE_BUNNY: c('BYTE_BUNNY', 'Byte Bunny', 'bunny'),
};
const ACTION: Record<Action, Choice> = {
  PLANTS_GARDEN: c('PLANTS_GARDEN', 'Plants a garden', 'seedling'),
  BUILDS_ROCKET: c('BUILDS_ROCKET', 'Builds a rocket', 'rocket'),
  PAINTS_ART: c('PAINTS_ART', 'Paints a picture', 'paint'),
  TRIES_AGAIN: c('TRIES_AGAIN', 'Tries again', 'repeat'),
};
const PLACE: Record<Place, Choice> = {
  NEON_CITY: c('NEON_CITY', 'The bright city', 'city'),
  MAGIC_FOREST: c('MAGIC_FOREST', 'The forest', 'forest'),
  SPACE_STATION: c('SPACE_STATION', 'Space', 'space'),
  SUNNY_BEACH: c('SUNNY_BEACH', 'The beach', 'beach'),
};
const MOOD: Record<Mood, Choice> = {
  HAPPY: c('HAPPY', 'Happy', 'happy'),
  CURIOUS: c('CURIOUS', 'Curious', 'thinking'),
  SILLY: c('SILLY', 'Silly', 'silly'),
  CALM: c('CALM', 'Calm', 'calm'),
};

export const storyCards: ContentApi['storyCards'] = {
  who: PromptWhoEnum.options.map((k) => WHO[k]),
  action: PromptActionEnum.options.map((k) => ACTION[k]),
  place: PromptPlaceEnum.options.map((k) => PLACE[k]),
  mood: PromptMoodEnum.options.map((k) => MOOD[k]),
};

const NAME: Record<Who, string> = { PIP_ROBOT: 'Pip', LOGIC_CAT: 'Logic', DATA_DUCK: 'Data Duck', BYTE_BUNNY: 'Byte Bunny' };
const CHAR_PIC: Record<Who, PictureId> = { PIP_ROBOT: 'robot', LOGIC_CAT: 'cat', DATA_DUCK: 'duck', BYTE_BUNNY: 'bunny' };
/** One reviewed closing line per character. */
const HABIT: Record<Who, string> = {
  PIP_ROBOT: 'Pip rolls home one step at a time, feeling glad.',
  LOGIC_CAT: 'Logic asks “why?” and looks closely, then purrs.',
  DATA_DUCK: 'Data Duck counts everything: one, two, three!',
  BYTE_BUNNY: 'Byte Bunny hops in a little circle and giggles.',
};
/** Two reviewed sentences per place; {n} is the character's name. */
const PLACE_LINES: Record<Place, { pic: PictureId; arrive: string; middle: string; midPic: PictureId; title: string }> = {
  NEON_CITY: { pic: 'city', arrive: '{n} visits the bright city.', middle: 'The lights glow blue and green, and {n} waves to a bus.', midPic: 'bus', title: 'in the bright city' },
  MAGIC_FOREST: { pic: 'forest', arrive: '{n} walks into the leafy forest.', middle: '{n} finds a mushroom and listens to the birds.', midPic: 'mushroom', title: 'in the forest' },
  SPACE_STATION: { pic: 'space', arrive: '{n} floats up to the space station.', middle: '{n} looks out of the window at the round blue Earth.', midPic: 'earth', title: 'in space' },
  SUNNY_BEACH: { pic: 'beach', arrive: '{n} goes to the sunny beach.', middle: '{n} finds a shell and listens to the waves.', midPic: 'sea', title: 'at the beach' },
};

const key = (who = '*', action = '*', place = '*', mood = '*') => `${who}|${action}|${place}|${mood}`;

const stories: ContentApi['stories'] = {};

// who × place (16) — assembled from the reviewed lines above.
for (const w of PromptWhoEnum.options) {
  for (const p of PromptPlaceEnum.options) {
    const L = PLACE_LINES[p];
    const n = NAME[w];
    stories[key(w, '*', p)] = {
      title: `${n} ${L.title}`,
      pages: [
        { picture: L.pic, text: L.arrive.replace('{n}', n) },
        { picture: L.midPic, text: L.middle.replace('{n}', n) },
        { picture: CHAR_PIC[w], text: HABIT[w] },
      ],
    };
  }
}

// who only (4)
const WHO_ONLY: Record<Who, Story> = {
  PIP_ROBOT: { title: 'Pip’s busy day', pages: [
    { picture: 'robot', text: 'Pip wakes up and stretches its arms.' },
    { picture: 'list', text: 'Pip follows its steps: first wash, next eat, last play.' },
    { picture: 'happy', text: 'Pip had a lovely day.' },
  ] },
  LOGIC_CAT: { title: 'Logic asks why', pages: [
    { picture: 'cat', text: 'Logic sees a puddle on the path.' },
    { picture: 'rain', text: 'Logic asks, “Why is it wet?” It rained last night!' },
    { picture: 'calm', text: 'Logic steps around the puddle and smiles.' },
  ] },
  DATA_DUCK: { title: 'Data Duck counts', pages: [
    { picture: 'duck', text: 'Data Duck sees ducks on the pond.' },
    { picture: 'numbers', text: 'One, two, three, four ducks!' },
    { picture: 'happy', text: 'Data Duck says, “Counting is fun.”' },
  ] },
  BYTE_BUNNY: { title: 'Byte Bunny plays', pages: [
    { picture: 'bunny', text: 'Byte Bunny finds a big red ball.' },
    { picture: 'red-ball', text: 'Bounce, bounce, bounce goes the ball.' },
    { picture: 'silly', text: 'Byte Bunny laughs and bounces too.' },
  ] },
};
for (const w of PromptWhoEnum.options) stories[key(w)] = WHO_ONLY[w];

// place only (4)
for (const p of PromptPlaceEnum.options) {
  const L = PLACE_LINES[p];
  stories[key('*', '*', p)] = {
    title: `A day ${L.title}`,
    pages: [
      { picture: L.pic, text: L.arrive.replace('{n}', 'Everyone') },
      // {n} can sit mid-sentence ("…and {n} waves to a bus"), so only capitalise it at the start.
      { picture: L.midPic, text: L.middle.replace(/^\{n\}/, 'Everyone').replace('{n}', 'everyone') },
      { picture: 'happy', text: 'What a lovely day out.' },
    ],
  };
}

// action only (4)
stories[key('*', 'PLANTS_GARDEN')] = { title: 'The little garden', pages: [
  { picture: 'seed', text: 'Friends dig a hole and plant a seed.' },
  { picture: 'water', text: 'They water it every day.' },
  { picture: 'sprout', text: 'A tiny green sprout pops up.' },
  { picture: 'sunflower', text: 'Soon there is a big yellow flower!' },
] };
stories[key('*', 'BUILDS_ROCKET')] = { title: 'The cardboard rocket', pages: [
  { picture: 'box', text: 'Friends find a big cardboard box.' },
  { picture: 'scissors', text: 'They cut and stick, one step at a time.' },
  { picture: 'rocket', text: 'Now it is a rocket! Three, two, one, pretend go!' },
] };
stories[key('*', 'PAINTS_ART')] = { title: 'A colourful picture', pages: [
  { picture: 'paint', text: 'Friends open the paints.' },
  { picture: 'rainbow', text: 'Red, yellow, blue, green — a rainbow appears!' },
  { picture: 'happy', text: 'They hang the picture on the wall.' },
] };
stories[key('*', 'TRIES_AGAIN')] = { title: 'Try again', pages: [
  { picture: 'blocks', text: 'Friends build a tall tower of blocks.' },
  { picture: 'surprised', text: 'Oops! The tower falls down.' },
  { picture: 'repeat', text: 'They try again, with big blocks at the bottom.' },
  { picture: 'happy', text: 'This time the tower stands tall!' },
] };

// Full four-card stories (12), hand-written.
const FULL: [Who, Action, Place, Mood, Story][] = [
  ['PIP_ROBOT', 'PLANTS_GARDEN', 'MAGIC_FOREST', 'CALM', { title: 'Pip’s forest garden', pages: [
    { picture: 'forest', text: 'Pip rolls quietly into the leafy forest.' },
    { picture: 'seed', text: 'Pip plants three seeds in a neat row.' },
    { picture: 'water', text: 'Drip, drip — Pip waters each one gently.' },
    { picture: 'sprout', text: 'Pip sits still and watches the sprouts grow.' },
  ] }],
  ['PIP_ROBOT', 'BUILDS_ROCKET', 'SPACE_STATION', 'CURIOUS', { title: 'Pip’s space rocket', pages: [
    { picture: 'space', text: 'Pip is at the space station, looking at the stars.' },
    { picture: 'rocket', text: 'Pip builds a small rocket, step by step.' },
    { picture: 'thinking', text: 'Pip wonders, “Where could it go?”' },
    { picture: 'moon', text: 'Pip points it at the moon and smiles.' },
  ] }],
  ['PIP_ROBOT', 'TRIES_AGAIN', 'SUNNY_BEACH', 'HAPPY', { title: 'Pip’s sandcastle', pages: [
    { picture: 'beach', text: 'Pip builds a sandcastle at the beach.' },
    { picture: 'sea', text: 'A wave washes it away. Splash!' },
    { picture: 'repeat', text: 'Pip tries again, a little further from the waves.' },
    { picture: 'happy', text: 'The new castle stands tall, and Pip cheers!' },
  ] }],
  ['LOGIC_CAT', 'PAINTS_ART', 'NEON_CITY', 'CURIOUS', { title: 'Logic paints the city', pages: [
    { picture: 'city', text: 'Logic sits on a bench in the bright city.' },
    { picture: 'paint', text: 'Logic paints the tall buildings.' },
    { picture: 'thinking', text: 'Logic wonders, “Why are the lights so many colours?”' },
    { picture: 'idea', text: 'Logic adds every colour to the picture.' },
  ] }],
  ['LOGIC_CAT', 'PLANTS_GARDEN', 'SUNNY_BEACH', 'SILLY', { title: 'A garden of shells', pages: [
    { picture: 'beach', text: 'Logic wants a garden at the beach.' },
    { picture: 'silly', text: 'Logic plants a shell. Will it grow? How silly!' },
    { picture: 'palm', text: 'Logic plants a little palm seed instead.' },
    { picture: 'happy', text: 'Logic laughs and pats the sand.' },
  ] }],
  ['LOGIC_CAT', 'TRIES_AGAIN', 'MAGIC_FOREST', 'CALM', { title: 'Logic climbs a tree', pages: [
    { picture: 'tree', text: 'Logic wants to climb a tree in the forest.' },
    { picture: 'leaf', text: 'Logic slips down onto soft leaves.' },
    { picture: 'calm', text: 'Logic takes a slow breath.' },
    { picture: 'repeat', text: 'Logic tries again, paw by paw, and reaches a branch.' },
  ] }],
  ['DATA_DUCK', 'BUILDS_ROCKET', 'SUNNY_BEACH', 'SILLY', { title: 'The sand rocket', pages: [
    { picture: 'beach', text: 'Data Duck builds a rocket out of sand.' },
    { picture: 'numbers', text: 'Data Duck counts: three, two, one, quack!' },
    { picture: 'silly', text: 'The rocket stays put, and Data Duck giggles.' },
  ] }],
  ['DATA_DUCK', 'PLANTS_GARDEN', 'NEON_CITY', 'HAPPY', { title: 'A garden on the roof', pages: [
    { picture: 'city', text: 'Data Duck lives in the bright city.' },
    { picture: 'seedling', text: 'Data Duck plants a garden on the roof.' },
    { picture: 'numbers', text: 'Data Duck counts the flowers: one, two, three, four!' },
    { picture: 'happy', text: 'The neighbours smile at the pretty roof.' },
  ] }],
  ['DATA_DUCK', 'PAINTS_ART', 'SPACE_STATION', 'CALM', { title: 'Painting the stars', pages: [
    { picture: 'space', text: 'Data Duck floats in the quiet space station.' },
    { picture: 'stars', text: 'Out of the window, the stars twinkle.' },
    { picture: 'paint', text: 'Data Duck paints the stars, one dot at a time.' },
  ] }],
  ['BYTE_BUNNY', 'BUILDS_ROCKET', 'MAGIC_FOREST', 'HAPPY', { title: 'The forest rocket', pages: [
    { picture: 'forest', text: 'Byte Bunny finds sticks in the forest.' },
    { picture: 'rocket', text: 'Byte Bunny builds a pretend rocket.' },
    { picture: 'friends', text: 'Forest friends come to look.' },
    { picture: 'happy', text: 'Everyone takes a turn sitting inside!' },
  ] }],
  ['BYTE_BUNNY', 'PAINTS_ART', 'SUNNY_BEACH', 'SILLY', { title: 'Silly sand pictures', pages: [
    { picture: 'beach', text: 'Byte Bunny draws in the sand with a stick.' },
    { picture: 'silly', text: 'Byte Bunny draws a fish with a funny hat.' },
    { picture: 'sea', text: 'The waves come and tickle the picture away.' },
  ] }],
  ['BYTE_BUNNY', 'TRIES_AGAIN', 'NEON_CITY', 'CURIOUS', { title: 'Bunny’s kite', pages: [
    { picture: 'city', text: 'Byte Bunny flies a kite in the bright city.' },
    { picture: 'kite', text: 'The kite dips down. Hmm, why?' },
    { picture: 'wind', text: 'Byte Bunny waits for the wind and tries again.' },
    { picture: 'happy', text: 'Up, up goes the kite!' },
  ] }],
];
for (const [w, a, p, m, s] of FULL) stories[key(w, a, p, m)] = s;

// Global fallback.
stories[key()] = { title: 'A good day', pages: [
  { picture: 'sun', text: 'The sun comes up.' },
  { picture: 'friends', text: 'Friends play together.' },
  { picture: 'moon', text: 'At night, everyone rests.' },
] };

export { stories };

/** The key findStory would use for a selection (lookup order documented at the top). */
export function findStoryKey(sel: StorySelection): string | undefined {
  const { who = '*', action = '*', place = '*', mood = '*' } = sel;
  return [
    key(who, action, place, mood),
    key(who, action, place),
    key(who, '*', place),
    key('*', action),
    key(who),
    key('*', '*', place),
    key(),
  ].find((k) => stories[k] !== undefined);
}

/** Resolve a card selection to a pre-written story. Always resolves (global fallback). */
export function findStory(sel: StorySelection): Story | undefined {
  const k = findStoryKey(sel);
  return k === undefined ? undefined : stories[k];
}
