/**
 * Zod 4 schemas mirroring the content types in src/contracts.ts.
 * Compile-time checks at the bottom keep them in step with the contract.
 */
import { z } from 'zod';
import type {
  Activity,
  CheckpointQuestion,
  Choice,
  Division,
  Lesson,
  PlacementItem,
  Section,
  Week,
} from '../contracts.js';
import type { Block, Level } from '../engines/robotEngine.js';

const id = z.string().regex(/^[A-Za-z0-9_-]+$/, 'ids are letters, digits, - or _');
const pictureId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'picture ids are lower-kebab');
const text = z.string().trim().min(1);

export const DivisionIdSchema = z.enum(['sprouts', 'builders', 'labs']);
export const SectionIdSchema = z.enum(['S1', 'S2', 'B1', 'B2', 'B3', 'L1', 'L2', 'L3']);
export const StrandSchema = z.enum(['C', 'D', 'L', 'M']);
export const CharacterIdSchema = z.enum(['pip', 'logic', 'duck', 'bunny']);
export const LessonKindSchema = z.enum(['word', 'watch', 'try', 'fix', 'project', 'unplugged']);
export const WeekKindSchema = z.enum(['warmup', 'regular', 'project', 'checkpoint', 'bridge', 'graduation']);
export const ArrowSchema = z.enum(['UP', 'RIGHT', 'DOWN', 'LEFT']);
export const AgeRangeSchema = z.enum(['3-4', '5-6', '7-8', '9-10', '11-12', '13-15']);

export const ChoiceSchema = z.object({ id, picture: pictureId, label: text });

const CellSchema = z.object({ x: z.number().int().nonnegative(), y: z.number().int().nonnegative() });
export const LevelSchema = z.object({
  width: z.number().int().min(1).max(12),
  height: z.number().int().min(1).max(12),
  walls: z.array(CellSchema),
  start: CellSchema.extend({ dir: z.enum(['N', 'E', 'S', 'W']) }),
  goal: CellSchema,
});

export const BlockSchema: z.ZodType<Block> = z.lazy(() =>
  z.union([
    z.object({ type: z.literal('MOVE'), dir: ArrowSchema }),
    z.object({ type: z.literal('STEP_FORWARD') }),
    z.object({ type: z.literal('TURN_LEFT') }),
    z.object({ type: z.literal('TURN_RIGHT') }),
    z.object({ type: z.literal('LOOP'), times: z.number().int().min(1).max(5), body: z.array(BlockSchema) }),
    z.object({ type: z.literal('IF_OBSTACLE'), then: z.array(BlockSchema), else: z.array(BlockSchema) }),
    z.object({ type: z.literal('STOP') }),
  ]),
);
export const ProgramSchema = z.array(BlockSchema);

const WordCard = z.object({ type: z.literal('wordCard'), word: text, picture: pictureId, sentence: text });
const RobotWatch = z.object({
  type: z.literal('robotWatch'),
  level: LevelSchema,
  program: ProgramSchema.min(1),
  question: text,
  choices: z.array(CellSchema).min(2),
});
const RobotBuild = z.object({
  type: z.literal('robotBuild'),
  level: LevelSchema,
  palette: z.array(ArrowSchema).min(1),
  maxBlocks: z.number().int().min(1).max(12),
  allowRepeat: z.boolean().optional(),
  hint: text,
});
const RobotFix = z.object({
  type: z.literal('robotFix'),
  level: LevelSchema,
  program: ProgramSchema.min(1),
  bugIndex: z.number().int().nonnegative(),
  palette: z.array(ArrowSchema).min(1),
  hint: text,
});
const Sort = z.object({
  type: z.literal('sort'),
  prompt: text,
  items: z.array(ChoiceSchema.extend({ basket: id })).min(2),
  baskets: z.array(ChoiceSchema).min(2),
  feature: text,
});
const TapChoice = z.object({
  type: z.literal('tapChoice'),
  prompt: text,
  choices: z.array(ChoiceSchema).min(2),
  correct: z.array(id).min(1),
  explain: text,
});
const Sequence = z.object({
  type: z.literal('sequence'),
  prompt: text,
  cards: z.array(ChoiceSchema).min(2),
  correctOrder: z.array(id).min(2),
  explain: text,
});
const TeachPip = z.object({
  type: z.literal('teachPip'),
  prompt: text,
  mode: z.enum(['apples', 'bias', 'tomato', 'edge']),
  explain: text,
  showPercent: z.boolean().optional(),
});
const StoryCards = z.object({
  type: z.literal('storyCards'),
  prompt: text,
  slots: z.array(z.enum(['who', 'action', 'place', 'mood'])).min(1),
});
const Scene = z.object({ type: z.literal('scene'), frames: z.array(z.object({ picture: pictureId, say: text })).min(1) });
const WeatherCount = z.object({
  type: z.literal('weatherCount'),
  prompt: text,
  days: z.array(z.enum(['SUNNY', 'RAINY', 'CLOUDY'])).min(1),
  explain: text,
});
const SillinessDial = z.object({
  type: z.literal('sillinessDial'),
  prompt: text,
  sentenceStart: text,
  candidates: z.array(z.object({ word: text, picture: pictureId, logit: z.number().finite() })).min(1),
  explain: text,
  dialLabels: z.enum(['faces', 'named', 'value']).optional(),
});

// ── Builders & Labs (Sprint 6) ──
const RelBlockSchema = z.enum(['STEP_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'LOOP', 'IF_OBSTACLE']);
const BlockCode = z.object({
  type: z.literal('blockCode'),
  mode: z.enum(['build', 'fix', 'watch']),
  prompt: text,
  level: LevelSchema,
  palette: z.array(RelBlockSchema).min(1),
  program: ProgramSchema.optional(),
  bugPaths: z.array(z.number().int().nonnegative()).optional(),
  maxBlocks: z.number().int().min(1).max(20),
  codeView: z.boolean().optional(),
  compareHelper: z.boolean().optional(),
  hint: text,
  choices: z.array(CellSchema).optional(),
});
const count = z.number().int().nonnegative();
const Spinner = z.object({
  type: z.literal('spinner'),
  prompt: text,
  counts: z.object({ SUNNY: count, RAINY: count, CLOUDY: count }),
  spins: z.number().int().min(1).max(1000),
  explain: text,
});
const TrendLine = z.object({
  type: z.literal('trendLine'),
  prompt: text,
  points: z.array(z.object({ tempF: z.number().finite(), cups: z.number().finite() })).min(2),
  predictAtF: z.number().finite(),
  unit: z.enum(['F', 'C']),
  explain: text,
});
const Example = ChoiceSchema.extend({ classId: id, features: z.array(z.number().finite()).min(1) });
const TrainModel = z.object({
  type: z.literal('trainModel'),
  prompt: text,
  classes: z.array(ChoiceSchema).min(2).max(4),
  pool: z.array(Example).min(2),
  tests: z.array(Example).min(1),
  minPerClass: z.number().int().min(1),
  showMatrix: z.boolean().optional(),
  balanceGoal: z.boolean().optional(),
  explain: text,
});
const ChartLab = z.object({
  type: z.literal('chartLab'),
  mode: z.enum(['build', 'spotTrick', 'meanMedian', 'scatter']),
  prompt: text,
  title: text,
  data: z.array(z.object({ label: text, value: z.number().finite(), picture: pictureId.optional() })).min(1),
  trick: z.enum(['cutAxis', 'tinySample', 'cherryPick', 'pictureSize']).optional(),
  axisFrom: z.number().finite().optional(),
  question: text.optional(),
  choices: z.array(ChoiceSchema).optional(),
  correct: z.array(id).optional(),
  explain: text,
});
const PromptLab = z.object({
  type: z.literal('promptLab'),
  mode: z.enum(['compare', 'build']),
  prompt: text,
  task: text,
  options: z.array(z.object({ id, text, answer: text, good: z.boolean() })),
  slots: z.array(z.object({ id, label: text, cards: z.array(z.object({ id, text })).min(2) })).optional(),
  answers: z.record(z.string(), z.object({ text, good: z.boolean() })).optional(),
  explain: text,
});
const FactCheck = z.object({
  type: z.literal('factCheck'),
  prompt: text,
  question: text,
  answer: z.array(z.object({ text, madeUp: z.boolean() })).min(2),
  factCard: z.array(text).min(1),
  explain: text,
});
const CodeLab = z.object({
  type: z.literal('codeLab'),
  mode: z.enum(['read', 'edit', 'debug', 'step']),
  prompt: text,
  starter: text,
  checks: z.array(
    z.object({
      call: z.string().optional(),
      expectOutput: z.string().optional(),
      expectVar: z.object({ name: text, value: z.string() }).optional(),
    }),
  ),
  robot: LevelSchema.optional(),
  question: text.optional(),
  choices: z.array(ChoiceSchema).optional(),
  correct: z.array(id).optional(),
  noHints: z.boolean().optional(),
  hint: text,
  explain: text,
});
const TokenLab = z.object({
  type: z.literal('tokenLab'),
  prompt: text,
  samples: z.array(text).min(1),
  question: text.optional(),
  choices: z.array(ChoiceSchema).optional(),
  correct: z.array(id).optional(),
  explain: text,
});
const Rubric = z.object({
  type: z.literal('rubric'),
  prompt: text,
  item: text,
  answers: z.array(z.object({ id, text })).min(1),
  checklist: z.array(text).min(1),
  explain: text,
});
const WriteUp = z.object({
  type: z.literal('writeUp'),
  prompt: text,
  fields: z.array(z.object({ id, label: text, placeholder: z.string(), minChars: z.number().int().nonnegative().optional() })).min(1),
  checklist: z.array(text).optional(),
  explain: text,
});
const TalkCard = z.object({ type: z.literal('talkCard'), activity: text, picture: pictureId, question: text, tip: text });

export const ActivitySchema = z.discriminatedUnion('type', [
  WordCard, RobotWatch, RobotBuild, RobotFix, Sort, TapChoice, Sequence, TeachPip, StoryCards, Scene, WeatherCount, SillinessDial,
  BlockCode, Spinner, TrendLine, TrainModel, ChartLab, PromptLab, FactCheck, CodeLab, TokenLab, Rubric, WriteUp,
  TalkCard,
]);

export const LessonSchema = z.object({
  id,
  kind: LessonKindSchema,
  title: text,
  host: CharacterIdSchema,
  intro: text,
  activity: ActivitySchema,
  celebrate: text,
});

export const WeekSchema = z.object({
  id: z.string().regex(/^(sprouts|builders|labs)-w\d{2}$/),
  division: DivisionIdSchema,
  section: SectionIdSchema,
  number: z.number().int().min(1).max(36),
  title: text,
  kind: WeekKindSchema,
  strands: z.array(StrandSchema).min(1),
  bigIdea: text,
  aiLink: text.optional(),
  goal: text.optional(),
  word: z.object({ text, picture: pictureId, meaning: text }).nullable(),
  lessons: z.array(LessonSchema),
});

export const SectionSchema = z.object({
  id: SectionIdSchema,
  division: DivisionIdSchema,
  title: text,
  suggestedAges: text,
  weeks: z.array(WeekSchema),
});
export const DivisionSchema = z.object({ id: DivisionIdSchema, title: text, ages: text, sections: z.array(SectionSchema) });

export const PlacementItemSchema = z.object({
  id,
  strand: StrandSchema,
  targetWeekId: z.string(),
  activity: z.discriminatedUnion('type', [TapChoice, Sequence, Sort]),
});
export const CheckpointQuestionSchema = z.object({
  id,
  sectionId: SectionIdSchema,
  strand: StrandSchema,
  activity: z.discriminatedUnion('type', [TapChoice, Sequence]),
});

export const StorySchema = z.object({
  title: text,
  pages: z.array(z.object({ picture: pictureId, text })).min(1).max(6),
});
export const StoriesSchema = z.record(z.string().regex(/^[A-Z_*]+\|[A-Z_*]+\|[A-Z_*]+\|[A-Z_*]+$/), StorySchema);
export const StoryCardsSchema = z.object({
  who: z.array(ChoiceSchema).length(4),
  action: z.array(ChoiceSchema).length(4),
  place: z.array(ChoiceSchema).length(4),
  mood: z.array(ChoiceSchema).length(4),
});

// ── compile-time drift checks: schema output must be assignable to the contract type ──
type Assert<T extends true> = T;
type Extends<A, B> = [A] extends [B] ? true : false;
type Same<A, B> = Extends<A, B> extends true ? Extends<B, A> : false;
export type _Checks = [
  Assert<Extends<z.infer<typeof ChoiceSchema>, Choice>>,
  Assert<Extends<z.infer<typeof LevelSchema>, Level>>,
  Assert<Extends<z.infer<typeof ActivitySchema>, Activity>>,
  // every Activity type in the contract has a schema (catches a new contract type without one)
  Assert<Same<z.infer<typeof ActivitySchema>['type'], Activity['type']>>,
  Assert<Extends<z.infer<typeof LessonSchema>, Lesson>>,
  Assert<Extends<z.infer<typeof WeekSchema>, Week>>,
  Assert<Extends<z.infer<typeof SectionSchema>, Section>>,
  Assert<Extends<z.infer<typeof DivisionSchema>, Division>>,
  Assert<Extends<z.infer<typeof PlacementItemSchema>, PlacementItem>>,
  Assert<Extends<z.infer<typeof CheckpointQuestionSchema>, CheckpointQuestion>>,
];
