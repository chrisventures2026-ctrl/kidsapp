import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  AI_DISCLOSURE_BADGE,
  ClassificationLabStateSchema,
  HexColorSchema,
  LogicSymbolIdSchema,
  ParentSettingsSchema,
  PROMPT_COMBINATIONS,
  PromptActionEnum,
  RegressionPointSchema,
  SamplingTemperatureSchema,
  StoryGenerationRequestSchema,
  StoryGenerationResponseSchema,
  WeatherStatsStateSchema,
} from './schemas.js';

const validRequest = {
  ageBand: '5-6',
  language: 'FR',
  who: 'LOGIC_CAT',
  action: 'TRIES_AGAIN',
  place: 'MAGIC_FOREST',
  mood: 'CURIOUS',
  cloudStoriesEnabled: true,
} as const;

const validResponse = {
  id: '3f2b8c1e-9a4d-4f7b-8c2e-1d5a6b7c8d9e',
  title: 'Logic Tries Again',
  paragraphs: ['Logic the cat built a tower.', 'It fell. Logic tried again!'],
  moralConcept: 'Mistakes help us learn.',
  suggestedColors: ['#8B5CF6', '#f59e0b'],
  generatedAt: '2026-11-27T10:00:00Z',
};

describe('Zod 4 schemas', () => {
  it('accepts a valid story request', () => {
    expect(StoryGenerationRequestSchema.parse(validRequest)).toEqual(validRequest);
  });

  it('A9: FAILS_FORWARD is gone, TRIES_AGAIN exists', () => {
    expect(PromptActionEnum.options).toContain('TRIES_AGAIN');
    expect(PromptActionEnum.safeParse('FAILS_FORWARD').success).toBe(false);
  });

  it('closed prompt space is 256 combinations (C1 pre-generation)', () => {
    expect(PROMPT_COMBINATIONS).toBe(256);
  });

  it('B6: z.literal(true, { error }) produces the custom message', () => {
    const r = StoryGenerationRequestSchema.safeParse({ ...validRequest, cloudStoriesEnabled: false });
    expect(r.success).toBe(false);
    expect(r.error!.issues[0]!.message).toBe('Cloud stories are switched off in the grown-up settings.');
  });

  it('B6: the Zod 3 `errorMap` option from the original SPEC is silently ignored in Zod 4', () => {
    // Why the rewrite matters: the original code compiles-ish but loses its message.
    const legacy = z.literal(true, { errorMap: () => ({ message: 'custom' }) } as unknown as { error: string });
    const r = legacy.safeParse(false);
    expect(r.success).toBe(false);
    expect(r.error!.issues[0]!.message).not.toBe('custom');
  });

  it('B6: fixed hex regex accepts lowercase; the original typo did not', () => {
    expect(HexColorSchema.safeParse('#f59e0b').success).toBe(true);
    expect(HexColorSchema.safeParse('#F59E0B').success).toBe(true);
    expect(HexColorSchema.safeParse('#F59E0').success).toBe(false);
    expect(HexColorSchema.safeParse('F59E0B').success).toBe(false);
    expect(/^#[0-9A-FA-F]{6}$/.test('#f59e0b')).toBe(false); // the SPEC's original regex
  });

  it('B6: z.uuid() and z.iso.datetime() validate', () => {
    expect(StoryGenerationResponseSchema.safeParse(validResponse).success).toBe(true);
    expect(StoryGenerationResponseSchema.safeParse({ ...validResponse, id: 'not-a-uuid' }).success).toBe(false);
    expect(StoryGenerationResponseSchema.safeParse({ ...validResponse, generatedAt: '27/11/2026' }).success).toBe(false);
  });

  it('B6/C4: a model-supplied disclosure badge is stripped; the client renders its own', () => {
    const parsed = StoryGenerationResponseSchema.parse({ ...validResponse, aiDisclosureBadge: 'Not AI at all!' });
    expect('aiDisclosureBadge' in parsed).toBe(false);
    expect(AI_DISCLOSURE_BADGE.length).toBeGreaterThan(0);
  });

  it('B7: derived fields are not part of stored state', () => {
    const weather = WeatherStatsStateSchema.parse({ observations: ['SUNNY'], totalCount: 99, mode: 'RAINY' });
    expect(Object.keys(weather)).toEqual(['observations']);
    const cls = ClassificationLabStateSchema.parse({ includeGreenApplesInTraining: true, selectedItemId: null, confidenceScore: 5 });
    expect(Object.keys(cls).sort()).toEqual(['includeGreenApplesInTraining', 'selectedItemId']);
  });

  it('A5: regression temperature range is 60–100 °F', () => {
    expect(RegressionPointSchema.safeParse({ temperatureFahrenheit: 60, cupsSold: 9 }).success).toBe(true);
    expect(RegressionPointSchema.safeParse({ temperatureFahrenheit: 55, cupsSold: 0 }).success).toBe(false);
    expect(RegressionPointSchema.safeParse({ temperatureFahrenheit: 80, cupsSold: -1 }).success).toBe(false);
  });

  it('A6: τ ∈ [0.1, 1.5], τ = 0 rejected', () => {
    expect(SamplingTemperatureSchema.safeParse(0).success).toBe(false);
    expect(SamplingTemperatureSchema.safeParse(0.1).success).toBe(true);
    expect(SamplingTemperatureSchema.safeParse(1.5).success).toBe(true);
    expect(SamplingTemperatureSchema.safeParse(1.6).success).toBe(false);
  });

  it('A8: both instruction sets are representable', () => {
    for (const id of ['MOVE_UP', 'MOVE_LEFT', 'STEP_FORWARD', 'TURN_LEFT', 'LOOP', 'IF_OBSTACLE'])
      expect(LogicSymbolIdSchema.safeParse(id).success).toBe(true);
  });

  it('parent settings defaults (C1 product setting, D5 null = Off, A1 second language, B2 paper size)', () => {
    const s = ParentSettingsSchema.parse({});
    expect(s).toEqual({
      cloudStoriesEnabled: false,
      sessionMinutes: 30,
      primaryLanguage: 'EN',
      secondLanguage: null,
      audioEnabled: true,
      highContrastMode: false,
      temperatureUnit: 'F',
      printPaperSize: 'US_LETTER',
    });
    expect(ParentSettingsSchema.parse({ sessionMinutes: null }).sessionMinutes).toBeNull();
    expect(ParentSettingsSchema.safeParse({ sessionMinutes: 'UNLIMITED' }).success).toBe(false);
    expect(ParentSettingsSchema.safeParse({ sessionMinutes: 20 }).success).toBe(false);
    expect(ParentSettingsSchema.safeParse({ primaryLanguage: 'FR', secondLanguage: 'FR' }).success).toBe(false);
    expect(ParentSettingsSchema.safeParse({ primaryLanguage: 'FR', secondLanguage: 'EN' }).success).toBe(true);
    expect(ParentSettingsSchema.safeParse({ printPaperSize: 'A4' }).success).toBe(true);
  });
});
