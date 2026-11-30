/**
 * Sentences the lessons build while they run, by filling a template from the lesson's own content or from a small
 * set of numbers ("You sorted them all by colour!", "Oops! Pip bumped the wall at step 3."). Each block mirrors one
 * template in src/lessons or src/screens; the file and line are noted so the two can be kept in step.
 *
 * Numbers that can be anything (a child's own count, a percentage of spins) are covered for the ranges the lessons
 * use. Whatever is still missing is read by the device voice; in a dev build `window.__pipVoiceMisses` lists it.
 */
import { content } from '../../src/content/index';
import { PART_NAMES } from '../../src/data/collections';
import { displayTemperature } from '../../src/engines/regression';

type Add = (text: string, from: string) => void;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const WEATHER = { SUNNY: 'sunny', RAINY: 'rainy', CLOUDY: 'cloudy' } as const;
const Weather = { SUNNY: 'Sunny', RAINY: 'Rainy', CLOUDY: 'Cloudy' } as const;
const ORDER = ['SUNNY', 'RAINY', 'CLOUDY'] as const;
const STRANDS = ['Pip’s arrows', 'sorting and teaching Pip', 'words and stories', 'Pip and me']; // PracticePocket STRAND_CHILD
const pct = (n: number, d: number) => (d === 0 ? 0 : Math.round((n / d) * 100));

export function runtimeLines(add: Add): void {
  const activities = content.allWeeks.flatMap((w) => w.lessons.map((l) => l.activity as { type: string } & Record<string, any>));
  const of = (type: string) => activities.filter((a) => a.type === type);

  // Sort.tsx: success, hint and "look again"
  for (const a of of('sort')) {
    add(`You sorted them all by ${a.feature}!`, 'runtime:sort');
    add(`Look at the ${a.feature}.`, 'runtime:sort');
    for (const b of a.baskets) add(`This one goes in ${b.label}.`, 'runtime:sort');
  }
  add('This one goes in the glowing basket.', 'runtime:sort');

  // TeachPip.tsx: edge cases and the confidence read-out
  for (const label of ['red ball', 'tomato', 'penguin']) add(`Here is a ${label}.`, 'runtime:teachPip');
  for (const n of range(0, 100)) add(`${n}% apple.`, 'runtime:teachPip');

  // TalkCard.tsx
  for (const a of of('talkCard')) add(`${a.activity} Ask a grown-up: ${a.question}`, 'runtime:talkCard');

  // PromptLab.tsx: tapping a prompt card reads it (cards sit under `slots`, which the content walk skips)
  for (const a of of('promptLab')) for (const s of a.slots ?? []) for (const c of s.cards) add(c.text, 'runtime:promptLab');

  // Sequence.tsx hint
  for (const a of of('sequence')) for (const c of a.cards) for (const slot of ['First', 'Next', 'Last']) add(`${slot} comes ${c.label}.`, 'runtime:sequence');
  for (const slot of ['First', 'Next', 'Last']) add(`${slot} comes the glowing card.`, 'runtime:sequence');

  // WeatherCount.tsx
  for (const w of ORDER) add(`It is ${WEATHER[w]}.`, 'runtime:weatherCount'), add(`Yes! We saw ${WEATHER[w]} the most.`, 'runtime:weatherCount');
  for (const [x, y] of [['SUNNY', 'RAINY'], ['SUNNY', 'CLOUDY'], ['RAINY', 'CLOUDY']] as const) add(`${WEATHER[x]} and ${WEATHER[y]} are tied!`, 'runtime:weatherCount');
  add('sunny, rainy and cloudy are tied!', 'runtime:weatherCount');

  // Spinner.tsx: the guess, and the finish line with its percentages
  for (const g of ORDER) {
    add(`You guessed ${Weather[g]}.`, 'runtime:spinner');
    add(`${Weather[g]} has the biggest part of the wheel, so it comes up most.`, 'runtime:spinner');
  }
  for (const a of of('spinner')) {
    const n = ORDER.reduce((s, w) => s + a.counts[w], 0);
    add(`Look! After ${a.spins} spins the tally is close to the wheel.`, 'runtime:spinner');
    for (const w of ORDER) if (a.counts[w] > 0) for (const p of range(0, 100)) add(`${Weather[w]}: ${p}% of spins, ${pct(a.counts[w], n)}% of the wheel.`, 'runtime:spinner');
  }

  // TrainModel.tsx: look again, with the hint
  for (const a of of('trainModel')) {
    for (const it of a.pool) add(`Does the ${it.label} belong in that basket?`, 'runtime:trainModel');
    for (const c of a.classes) add(`Try ${c.label}.`, 'runtime:trainModel');
  }

  // ChartLab.tsx: building bars, too many, mean and median
  for (const a of of('chartLab')) {
    for (const d of a.data) {
      add(`${d.label} has ${d.value}.`, 'runtime:chartLab');
      for (const k of range(1, Math.min(20, Math.max(1, d.value)))) add(`${d.label}, ${k}`, 'runtime:chartLab');
    }
  }

  // TrendLine.tsx: the prediction question
  for (const a of of('trendLine')) {
    const t = displayTemperature(a.predictAtF, a.unit);
    add(`About how many cups at ${t}?`, 'runtime:trendLine');
    add(`Slide to ${t} and read the line.`, 'runtime:trendLine');
    for (const p of a.points) add(`${displayTemperature(p.tempF, a.unit)}, ${p.cups} cups`, 'runtime:trendLine');
  }

  // FactCheck.tsx
  for (const total of range(1, 6)) for (const found of range(0, total)) add(`You found ${found} of ${total} made-up parts.`, 'runtime:factCheck');

  // robot.ts (Sprouts arrows) and maze.ts (Builders blocks): where Pip stopped
  for (const n of range(1, 30)) {
    add(`Oops! Pip bumped the wall at step ${n}.`, 'runtime:robot');
    add(`Oops! Pip reached the edge at step ${n}.`, 'runtime:robot');
    add(`Oops! Pip bumped a wall at step ${n}.`, 'runtime:maze');
  }

  // BlockCode.tsx: comparing with the helper program
  for (const n of range(1, 40)) add(`Pip's helper took ${n} steps.`, 'runtime:blockCode'), add(`You took ${n}.`, 'runtime:blockCode');
  for (const a of range(0, 15)) for (const b of range(0, 15)) add(`It made ${a} turns, and you made ${b}.`, 'runtime:blockCode');

  // Checkpoint.tsx and WeekStop.tsx: how many questions
  for (const n of range(2, 12)) {
    add(`${n} picture questions with Data Duck.`, 'runtime:checkpoint');
    add(`${n} questions with Data Duck.`, 'runtime:checkpoint');
    add(`Section checkpoint: ${n} questions.`, 'runtime:checkpoint');
  }
  add('Three picture questions with Data Duck.', 'runtime:checkpoint');

  // PracticePocket.tsx
  for (const s of STRANDS) add(`Let’s play ${s} again, in small steps.`, 'runtime:practicePocket');

  // Celebration.tsx: the new part for Pip's machine
  for (const p of Object.values(PART_NAMES)) add(`A new ${p} for Pip's machine.`, 'runtime:celebration');

  // Numbers read on their own (a mean of 4.5, a count of 7)
  for (const n of range(0, 100)) add(`${n}`, 'runtime:number');
  for (let x = 0; x <= 200; x++) if (x % 10) add(`${x / 10}`, 'runtime:number');
}
