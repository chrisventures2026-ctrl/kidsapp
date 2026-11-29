/**
 * Corrected SPEC §4 data models, rewritten for Zod 4.
 *
 * Changes vs. the original SPEC (see handoff/00-CONTEXT.md):
 *  - B6: Zod 4 syntax — `z.literal(x, { error })`, `z.uuid()`, `z.iso.datetime()`.
 *  - B6: hex regex typo fixed (`A-FA-F` -> `A-Fa-f`).
 *  - B6/C4: `aiDisclosureBadge` removed from the model response; the badge is
 *    rendered by the client (see `AI_DISCLOSURE_BADGE`), never trusted from the model.
 *  - B7: derived fields (`totalCount`, `mode`, `rainProbabilityPercent`,
 *    `confidenceScore`, `predictedLabel`) removed; compute with selectors (stats.ts, classifier.ts).
 *  - A9: `FAILS_FORWARD` renamed to `TRIES_AGAIN`.
 *  - A8: logic symbols cover both absolute arrows (3–6) and relative turns (7–8).
 *  - A7: classification items are feature vectors for "Is it an apple?".
 *  - A5: regression temperature range 60–100 °F.
 *  - A1: primary UI language + optional second language.
 *  - C1: "COPPA consent" renamed to a parent *product setting* (cloudStoriesEnabled).
 *  - D5: wind-down timer "Off" is `null` (no 'UNLIMITED' string).
 *  - B2: print export by paper size (vector PDF has no DPI); PNG fallback is fixed at 300 DPI.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Core primitives
// ---------------------------------------------------------------------------
export const AgeBandSchema = z.enum(['3-4', '5-6', '7-8']);
export type AgeBand = z.infer<typeof AgeBandSchema>;

export const LanguageCodeSchema = z.enum(['EN', 'ES', 'FR', 'ZH']);
export type LanguageCode = z.infer<typeof LanguageCodeSchema>;

/** Ages 3–6 instruction set (absolute arrows). */
export const AbsoluteBlockIdSchema = z.enum(['MOVE_UP', 'MOVE_RIGHT', 'MOVE_DOWN', 'MOVE_LEFT']);
/** Ages 7–8 instruction set (relative + control flow). */
export const RelativeBlockIdSchema = z.enum([
  'STEP_FORWARD',
  'TURN_LEFT',
  'TURN_RIGHT',
  'LOOP',
  'IF_OBSTACLE',
  'STOP',
]);
export const LogicSymbolIdSchema = z.enum([
  ...AbsoluteBlockIdSchema.options,
  ...RelativeBlockIdSchema.options,
]);
export type LogicSymbolId = z.infer<typeof LogicSymbolIdSchema>;

// ---------------------------------------------------------------------------
// Closed-vocabulary prompt + story
// ---------------------------------------------------------------------------
export const PromptWhoEnum = z.enum(['PIP_ROBOT', 'LOGIC_CAT', 'DATA_DUCK', 'BYTE_BUNNY']);
export const PromptActionEnum = z.enum(['PLANTS_GARDEN', 'BUILDS_ROCKET', 'PAINTS_ART', 'TRIES_AGAIN']);
export const PromptPlaceEnum = z.enum(['NEON_CITY', 'MAGIC_FOREST', 'SPACE_STATION', 'SUNNY_BEACH']);
export const PromptMoodEnum = z.enum(['HAPPY', 'CURIOUS', 'SILLY', 'CALM']);

export const StoryPromptSchema = z.object({
  ageBand: AgeBandSchema,
  language: LanguageCodeSchema,
  who: PromptWhoEnum,
  action: PromptActionEnum,
  place: PromptPlaceEnum,
  mood: PromptMoodEnum,
});
export type StoryPrompt = z.infer<typeof StoryPromptSchema>;

/**
 * Only used if a Tier-3 runtime route is ever reintroduced (C1 recommends build-time
 * pre-generation instead). The flag is a parent product setting, not COPPA VPC, and the
 * server cannot verify it.
 */
export const StoryGenerationRequestSchema = StoryPromptSchema.extend({
  cloudStoriesEnabled: z.literal(true, {
    error: 'Cloud stories are switched off in the grown-up settings.',
  }),
});
export type StoryGenerationRequest = z.infer<typeof StoryGenerationRequestSchema>;

export const HexColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const StoryGenerationResponseSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(100),
  paragraphs: z.array(z.string().min(1)).min(1).max(8),
  moralConcept: z.string().min(1),
  suggestedColors: z.array(HexColorSchema).max(6),
  generatedAt: z.iso.datetime(),
});
export type StoryGenerationResponse = z.infer<typeof StoryGenerationResponseSchema>;

/** Rendered by the client for every AI-assisted story; never accepted from the model. */
export const AI_DISCLOSURE_BADGE = 'AI-assisted, human-reviewed story';

/** Number of closed-vocabulary combinations (C1: pre-generate all of them). */
export const PROMPT_COMBINATIONS =
  PromptWhoEnum.options.length *
  PromptActionEnum.options.length *
  PromptPlaceEnum.options.length *
  PromptMoodEnum.options.length;

// ---------------------------------------------------------------------------
// Lab state (source data only — derived values come from selectors)
// ---------------------------------------------------------------------------
export const WeatherObservationSchema = z.enum(['SUNNY', 'RAINY', 'CLOUDY']);
export type WeatherObservation = z.infer<typeof WeatherObservationSchema>;

export const WeatherStatsStateSchema = z.object({
  observations: z.array(WeatherObservationSchema),
});
export type WeatherStatsState = z.infer<typeof WeatherStatsStateSchema>;

export const ItemColorSchema = z.enum(['RED', 'GREEN', 'YELLOW', 'ORANGE', 'BLACK_WHITE']);
export const ClassificationItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: ItemColorSchema,
  isRound: z.boolean(),
  isFruitLike: z.boolean(),
  hasStem: z.boolean(),
  /** Ground truth for "Is it an apple?" */
  isApple: z.boolean(),
  imageUrl: z.string(),
});
export type ClassificationItem = z.infer<typeof ClassificationItemSchema>;

export const ClassificationLabStateSchema = z.object({
  includeGreenApplesInTraining: z.boolean(),
  selectedItemId: z.string().nullable(),
});
export type ClassificationLabState = z.infer<typeof ClassificationLabStateSchema>;

export const REGRESSION_MIN_F = 60;
export const REGRESSION_MAX_F = 100;
export const RegressionPointSchema = z.object({
  temperatureFahrenheit: z.number().min(REGRESSION_MIN_F).max(REGRESSION_MAX_F),
  cupsSold: z.number().int().nonnegative(),
});
export type RegressionPoint = z.infer<typeof RegressionPointSchema>;

/** Internal τ for the temperature lab (A6). τ = 0 is not allowed. */
export const SamplingTemperatureSchema = z.number().min(0.1).max(1.5);

export const ParentSettingsSchema = z.object({
  /** Product setting, not COPPA verifiable parental consent (C1). */
  cloudStoriesEnabled: z.boolean().default(false),
  /** Per-session wind-down; null = Off (D5). */
  sessionMinutes: z.union([z.literal(15), z.literal(30), z.literal(45), z.literal(60)]).nullable().default(30),
  primaryLanguage: LanguageCodeSchema.default('EN'),
  secondLanguage: LanguageCodeSchema.nullable().default(null),
  audioEnabled: z.boolean().default(true),
  highContrastMode: z.boolean().default(false),
  temperatureUnit: z.enum(['F', 'C']).default('F'),
  printPaperSize: z.enum(['US_LETTER', 'A4']).default('US_LETTER'),
}).refine((s) => s.secondLanguage !== s.primaryLanguage, {
  error: 'The second language must differ from the primary language.',
  path: ['secondLanguage'],
});
export type ParentSettings = z.infer<typeof ParentSettingsSchema>;
