/**
 * SHARED CONTRACTS — the interfaces every workstream codes against.
 * Owner: integrator (main thread). Change only by agreement; record changes in handoff/HANDOFF.md.
 *
 * Sources: docs/CURRICULUM.md (path, weekly pattern, placement, motivation),
 * final/src/pip-logic-requirements.md (FRs, architecture), final/src/pip-logic-design.md (screens, copy).
 */
import type { Arrow, Level, Program } from './engines/robotEngine.js';

// ───────────────────────── Content (src/content owns the data) ─────────────────────────

export type DivisionId = 'sprouts' | 'builders' | 'labs';
export type SectionId = 'S1' | 'S2' | 'B1' | 'B2' | 'B3' | 'L1' | 'L2' | 'L3';
/** C Code · D Data & learning · L AI language · M AI & me */
export type Strand = 'C' | 'D' | 'L' | 'M';
export type CharacterId = 'pip' | 'logic' | 'duck' | 'bunny';
/** The six lessons of every week, always in this order (CURRICULUM §3). */
export type LessonKind = 'word' | 'watch' | 'try' | 'fix' | 'project' | 'unplugged';
export const LESSON_ORDER: readonly LessonKind[] = ['word', 'watch', 'try', 'fix', 'project', 'unplugged'];
export type WeekKind = 'warmup' | 'regular' | 'project' | 'checkpoint' | 'bridge' | 'graduation';

/**
 * A picture is a key into the picture registry (src/ui/Picture.tsx, owned by screens).
 * v1 uses emoji or small inline SVGs as placeholder art until illustrators deliver (assumption A7).
 * Keys are lower-kebab, e.g. 'red-apple', 'star', 'toothbrush'. Unknown keys render the emoji fallback '❓'.
 */
export type PictureId = string;

export interface Choice {
  id: string;
  picture: PictureId;
  /** ≤ 5 words. Always spoken for Sprouts. */
  label: string;
}

/** Every activity is one screen-flow inside one lesson. Rendered by src/lessons (registry by `type`). */
export type Activity =
  /** Lesson 1. Show + say the word, then the child taps to "say it with Pip". Adds to Word Book. */
  | { type: 'wordCard'; word: string; picture: PictureId; sentence: string }
  /** Pip runs a program; the child predicts the end cell by tapping one of the highlighted choices. */
  | { type: 'robotWatch'; level: Level; program: Program; question: string; choices: { x: number; y: number }[] }
  /** Child builds an arrow strip (tap arrows from palette) and presses Go. allowRepeat adds Repeat ×2/×3 (S2). */
  | { type: 'robotBuild'; level: Level; palette: Arrow[]; maxBlocks: number; allowRepeat?: boolean; hint: string }
  /** Pip's program has one wrong block; child taps it and picks the replacement, then Go. */
  | { type: 'robotFix'; level: Level; program: Program; bugIndex: number; palette: Arrow[]; hint: string }
  /** Tap an item, then tap a basket (drag optional). `feature` names what sorts it, for calm feedback copy. */
  | { type: 'sort'; prompt: string; items: (Choice & { basket: string })[]; baskets: Choice[]; feature: string }
  /** Tap the right picture(s). Multi-select when correct has >1 entry. */
  | { type: 'tapChoice'; prompt: string; choices: Choice[]; correct: string[]; explain: string }
  /** Put picture cards in First → Next → Last order. */
  | { type: 'sequence'; prompt: string; cards: Choice[]; correctOrder: string[]; explain: string }
  /** Teach Pip: child shows examples into baskets, then Pip guesses a test item (classifier engine). */
  | { type: 'teachPip'; prompt: string; mode: 'apples' | 'bias' | 'tomato' | 'edge'; explain: string; showPercent?: boolean }
  /** Pick cards (who/action/place/mood subset) and hear a pre-written, human-reviewed story. */
  | { type: 'storyCards'; prompt: string; slots: ('who' | 'action' | 'place' | 'mood')[] }
  /** A short "watch" scene with no right answer: Pip/characters narrate a series of steps. */
  | { type: 'scene'; frames: { picture: PictureId; say: string }[] }
  /** Sprouts w16 "Count the weather": tap each day's weather into a picture tally, then pick the most common (engines/stats.ts). */
  | { type: 'weatherCount'; prompt: string; days: ('SUNNY' | 'RAINY' | 'CLOUDY')[]; explain: string }
  /** Sprouts w21 "Silliness dial": pictures only. Turn the 5-stop dial (engines/temperature.ts SILLINESS_STOPS) and see
   *  which picture-word comes next; low = usual, high = surprising. Candidates' logits: higher = more usual. */
  | { type: 'sillinessDial'; prompt: string; sentenceStart: string; candidates: { word: string; picture: PictureId; logit: number }[]; explain: string;
      /** Builders 'named' stops (Careful…Wild), Labs 'value' (shows τ 0.1–1.5). Default 'faces' (Sprouts). */
      dialLabels?: 'faces' | 'named' | 'value' }
  // ── Builders & Labs (Sprint 6) ──
  /** Relative-turn block coding on a grid/maze (engine age '7-8': STEP_FORWARD, TURN_LEFT/RIGHT, LOOP ≤5, IF_OBSTACLE).
   *  mode build: child assembles from `palette`; fix: `program` has bugs at `bugPaths` (top-level indexes) to repair;
   *  watch: predict the end cell. `codeView` shows the read-only Python preview (engines toPseudocode) beside blocks.
   *  `compareHelper` (B2 w22): after success, show Pip's auto path finder (BFS shortest path) and compare step counts. */
  | { type: 'blockCode'; mode: 'build' | 'fix' | 'watch'; prompt: string; level: Level; palette: ('STEP_FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'LOOP' | 'IF_OBSTACLE')[];
      program?: Program; bugPaths?: number[]; maxBlocks: number; codeView?: boolean; compareHelper?: boolean; hint: string; choices?: { x: number; y: number }[] }
  /** Probability spinner (engines/stats.ts spin/spinTally): guess, spin N times, watch tallies settle. */
  | { type: 'spinner'; prompt: string; counts: { SUNNY: number; RAINY: number; CLOUDY: number }; spins: number; explain: string }
  /** Lemonade stand trend line (engines/regression.ts): place points, see the line, predict cups at a new temperature. */
  | { type: 'trendLine'; prompt: string; points: { tempF: number; cups: number }[]; predictAtF: number; unit: 'F' | 'C'; explain: string }
  /** Train a model with 2–4 classes from a picture pool; test it; optional accuracy + confusion matrix (Labs) and a
   *  balance goal (unfair model lesson). Each pool item has a small numeric feature vector; the model is k-nearest (k=3). */
  | { type: 'trainModel'; prompt: string; classes: Choice[]; pool: (Choice & { classId: string; features: number[] })[];
      tests: (Choice & { classId: string; features: number[] })[]; minPerClass: number; showMatrix?: boolean; balanceGoal?: boolean; explain: string }
  /** Charts: build a bar/picture chart from tallies, or spot the trick in a misleading chart (cut-off axis, tiny sample, cherry-picked range). */
  | { type: 'chartLab'; mode: 'build' | 'spotTrick' | 'meanMedian' | 'scatter'; prompt: string; title: string;
      data: { label: string; value: number; picture?: PictureId }[]; trick?: 'cutAxis' | 'tinySample' | 'cherryPick' | 'pictureSize'; axisFrom?: number;
      question?: string; choices?: Choice[]; correct?: string[]; explain: string }
  /** Closed-sandbox prompt lesson: compare or build prompts; every answer is pre-written and human-reviewed. */
  | { type: 'promptLab'; mode: 'compare' | 'build'; prompt: string; task: string;
      options: { id: string; text: string; answer: string; good: boolean }[];
      /** mode build: pick one card per slot; the answer key is slot choices joined by '|'. */
      slots?: { id: string; label: string; cards: { id: string; text: string }[] }[]; answers?: Record<string, { text: string; good: boolean }>; explain: string }
  /** Check the answer: tap the sentences that the fact card does not support (made-up answers). */
  | { type: 'factCheck'; prompt: string; question: string; answer: { text: string; madeUp: boolean }[]; factCard: string[]; explain: string }
  /** Python lab (Labs, Builders read-only): a tiny Python subset interpreter (src/lessons/pylite).
   *  mode read: read code, answer a tapChoice-style question; edit: change code until `checks` pass (+ blocks view when `robot`);
   *  debug: fix the bugs (no hints when `noHints`); step: step through line by line watching variables. */
  | { type: 'codeLab'; mode: 'read' | 'edit' | 'debug' | 'step'; prompt: string; starter: string;
      checks: { call?: string; expectOutput?: string; expectVar?: { name: string; value: string } }[];
      robot?: Level; question?: string; choices?: Choice[]; correct?: string[]; noHints?: boolean; hint: string; explain: string }
  /** Tokens: type or pick a sentence and see it split into tokens (simple deterministic word-piece tokenizer). */
  | { type: 'tokenLab'; prompt: string; samples: string[]; question?: string; choices?: Choice[]; correct?: string[]; explain: string }
  /** Judge answers against a checklist (evaluation), or a fairness audit table. Child ticks items; no right answer score. */
  | { type: 'rubric'; prompt: string; item: string; answers: { id: string; text: string }[]; checklist: string[]; explain: string }
  /** Written reflection / argument / model card / requirements. Saved to the Lab Log on the device only. */
  | { type: 'writeUp'; prompt: string; fields: { id: string; label: string; placeholder: string; minChars?: number }[]; checklist?: string[]; explain: string }
  /** Lesson 6. Real-world activity + one question for a grown-up. "We talked!" completes it. */
  | { type: 'talkCard'; activity: string; picture: PictureId; question: string; tip: string };

export type ActivityType = Activity['type'];

export interface Lesson {
  id: string; // e.g. 'sprouts-w03-try'
  kind: LessonKind;
  title: string; // ≤ 5 words
  host: CharacterId;
  /** Spoken automatically when the lesson opens (Sprouts need no reading). */
  intro: string;
  activity: Activity;
  /** Effort/strategy praise at the end, e.g. "You looked carefully!" Never "genius" (DESIGN §4.3). */
  celebrate: string;
}

export interface WordOfWeek {
  text: string;
  picture: PictureId;
  /** Child-friendly one-line meaning, spoken. */
  meaning: string;
}

export interface Week {
  id: string; // e.g. 'sprouts-w03'
  division: DivisionId;
  section: SectionId;
  /** 1-based within the division: Sprouts 1–24, Builders 1–36, Labs 1–36. */
  number: number;
  title: string;
  kind: WeekKind;
  strands: Strand[];
  bigIdea: string;
  /** "Why it matters for AI": how this week's idea is used in AI, in the child's words (content/aiLinks.ts).
   *  Shown on the week screen from the start, and spoken again when all six lessons are done. */
  aiLink?: string;
  /** Learning objective in the child's words ("You will …", content/weekGoals.ts). Pip says it on the week screen. */
  goal?: string;
  word: WordOfWeek | null;
  /** Exactly 6 lessons in LESSON_ORDER when authored; [] means "not built yet" (shown as fog). */
  lessons: Lesson[];
}

export interface Section {
  id: SectionId;
  division: DivisionId;
  title: string; // 'Little Sprouts'
  suggestedAges: string; // '3–4'
  weeks: Week[];
}

export interface Division {
  id: DivisionId;
  title: string; // 'Pip Sprouts'
  ages: string; // '3–6'
  sections: Section[];
}

export type AgeRange = '3-4' | '5-6' | '7-8' | '9-10' | '11-12' | '13-15';

export interface PlacementItem {
  id: string;
  strand: Strand;
  /** The stop this item checks for; passing items moves the suggestion forward. */
  targetWeekId: string;
  activity: Extract<Activity, { type: 'tapChoice' | 'sequence' | 'sort' }>;
}

export interface CheckpointQuestion {
  id: string;
  sectionId: SectionId;
  strand: Strand;
  activity: Extract<Activity, { type: 'tapChoice' | 'sequence' }>;
}

/** What src/content/index.ts must export. */
export interface ContentApi {
  divisions: Division[];
  allWeeks: Week[]; // flattened, path order
  getWeek(id: string): Week | undefined;
  getLesson(id: string): { week: Week; lesson: Lesson } | undefined;
  /** CURRICULUM §6 table. */
  suggestedStart(age: AgeRange): { weekId: string; offerPlacement: boolean };
  placementItems: PlacementItem[];
  checkpoints: CheckpointQuestion[];
  /** Pre-written, human-reviewed stories keyed by `${who}|${action}|${place}|${mood}` (missing slots = '*'). */
  stories: Record<string, { title: string; pages: { picture: PictureId; text: string }[] }>;
  storyCards: Record<'who' | 'action' | 'place' | 'mood', Choice[]>;
}

// ───────────────────────── On-device data (src/data owns it) ─────────────────────────

export type Animal = 'fox' | 'owl' | 'bear' | 'frog' | 'cat' | 'panda' | 'lion' | 'rabbit';
export type AvatarColor = 'green' | 'blue' | 'purple' | 'amber' | 'coral' | 'teal';

/** Nameless profile (D16). No names, birthdates or photos — ever. */
export interface Profile {
  id: string; // random local id (crypto.randomUUID)
  animal: Animal;
  color: AvatarColor;
  createdAt: number;
  ageRange: AgeRange | null;
  /** Where the path starts for this child (from suggestion/placement or grown-up). */
  startWeekId: string;
  /** Weeks a grown-up marked done (Sprouts "mark section done"). */
  markedDoneWeekIds: string[];
  settings: ProfileSettings;
}

export interface ProfileSettings {
  /** D14: optional "one new lesson a day". Replays always allowed. */
  oneNewLessonPerDay: boolean;
  /** Labs weekly streak on/off (grown-up control, CURRICULUM §8). Default on for 13–15, OFF for 11–12 pending counsel (C1). */
  labsStreak?: boolean;
  /** Labs look: light or dark maker-lab theme. */
  labsTheme?: 'light' | 'dark';
  /** Wind-down timer in minutes; 0 = off. FR-49 options Off/15/30/45/60, default 30 for new profiles (Sprint 7: 45/60 added; 10/20 kept for old profiles). */
  timerMinutes: 0 | 10 | 15 | 20 | 30 | 45 | 60;
  /** Voice instructions auto-play (always on for Sprouts by default). */
  autoVoice: boolean;
  reducedMotion: boolean;
  /** Sprint 6 (platform): grown-up added extra Labs streak freezes per section, on top of the 2 free ones (CURRICULUM §8). */
  labsExtraFreezes?: number;
  /** Sprint 6 (platform): division a grown-up moved the child to (ParentArea), and when. While set, the profile's
   *  division starts here; graduating from it after `pinnedAt` still moves the child up (data/division.ts). */
  pinnedDivision?: DivisionId;
  pinnedAt?: number;
  /** Soft sound effects (taps, chimes, Pip's steps). Grown-up switch; absent = on. Never a buzzer (DESIGN §4.3). */
  sounds?: boolean;
  /** Read-aloud speed on top of the division's own pace (ui/speech.ts). Absent = 'normal'. */
  voiceSpeed?: 'slow' | 'normal' | 'fast';
  /** Who reads aloud: a recorded Pip voice ('heart' warm, 'bella' lively) or the device's own voice
   *  (ui/voiceLines.ts). Absent = 'heart'. */
  voice?: 'heart' | 'bella' | 'device';
}

export interface LessonResult {
  lessonId: string;
  weekId: string;
  finishedAt: number;
  hintsUsed: number;
  attempts: number;
}

export type LessonStatus = 'done' | 'next' | 'open' | 'fog';
export type WeekStatus = 'done' | 'current' | 'open' | 'fog' | 'unbuilt';

export interface GardenItem {
  lessonId: string;
  /** Deterministic from lessonId: which plant grew. */
  plant: PictureId;
  addedAt: number;
}

export interface WeeklySummary {
  weekStart: number;
  lessonsDone: number;
  weeksDone: string[];
  wordsLearned: string[];
  talkCardsDone: number;
  checkpointAnswers: { questionId: string; answer: string; correct: boolean }[];
}

/**
 * What src/data/store.ts must export as `useAppStore` (zustand). All persistence is IndexedDB on the device.
 * Screens read state with selectors and call actions; actions persist and update state.
 */
export interface AppState {
  ready: boolean;
  profiles: Profile[];
  activeProfileId: string | null;
  /** Per active profile, hydrated on switch. */
  results: LessonResult[];
  garden: GardenItem[];
  wordBook: string[]; // word texts in the order learned
  checkpointAnswers: { questionId: string; answer: string; correct: boolean; at: number }[];
  /** Session start for the wind-down timer. */
  sessionStartedAt: number | null;

  init(): Promise<void>;
  createProfile(animal: Animal, color: AvatarColor): Promise<Profile>; // ≤ 6 profiles
  deleteProfile(id: string): Promise<void>;
  switchProfile(id: string | null): Promise<void>;
  setAgeRange(profileId: string, age: AgeRange): Promise<void>; // also sets startWeekId from suggestedStart
  setStartWeek(profileId: string, weekId: string): Promise<void>;
  markSectionDone(profileId: string, sectionId: SectionId): Promise<void>;
  updateSettings(profileId: string, patch: Partial<ProfileSettings>): Promise<void>;
  /** Records result, adds a garden item (first completion only), adds word to Word Book for 'word' lessons. */
  completeLesson(r: Omit<LessonResult, 'finishedAt'>): Promise<{ newPlant: GardenItem | null }>;
  recordCheckpointAnswer(questionId: string, answer: string, correct: boolean): Promise<void>;
  startSession(): void;
  exportBackup(profileId: string): Promise<Blob>; // JSON
  importBackup(file: Blob): Promise<Profile>;
  deleteAllData(): Promise<void>;
  /** Sprint 6: saved work (writeUp fields, trained models, code, charts) for the Lab Log / Workshop / portfolio. */
  savedWork: SavedWork[];
  saveWork(w: Omit<SavedWork, 'savedAt' | 'profileId'>): Promise<void>;
  /** Labs weekly streak (CURRICULUM §8); null when off or not in Labs. */
  labsStreak(): StreakState | null;
  /** Portfolio export (Labs w35): JSON of Lab Log + saved work for the active profile. */
  exportPortfolio(): Promise<Blob>;
  /** Sprint 6 (platform): grown-up moves a child to another division (CURRICULUM §7: "move a child back a division at any time").
   *  Sets the start stop to that division's age-suggested (or first) week and pins the division. */
  moveToDivision(profileId: string, divisionId: DivisionId): Promise<void>;
}

export interface SavedWork {
  profileId: string;
  lessonId: string;
  kind: 'writeUp' | 'model' | 'code' | 'chart' | 'prompt';
  title: string;
  data: unknown;
  savedAt: number;
}

/** Labs weekly streak: counts local weeks (Mon start) with ≥1 finished lesson. 2 free freezes per section, used
 *  automatically. Never shown as going down: when broken, `current` restarts and copy says
 *  "A new streak starts this week. Your Lab Log keeps everything." */
export interface StreakState {
  current: number;
  best: number;
  freezesLeft: number;
  thisWeekDone: boolean;
  /** Sprint 6 (platform): the streak was broken and no lesson is finished yet in the new one: show the calm
   *  "A new streak starts this week…" copy instead of any number. */
  restarted?: boolean;
  /** Sprint 6 (platform): freezes per section (2 free + grown-up extras), for "❄ 2 of 2" style display. */
  freezesTotal?: number;
}

/**
 * Practice pocket (CURRICULUM §5): an optional side stop next to a section's checkpoint, offered when the child
 * missed most checkpoint questions on one strand, or used the full hint 3 times in one week's Fix it lesson.
 * Replays 2–3 earlier try/fix lessons of that strand. Never blocks the path. (Added Sprint 5.)
 */
export interface PracticePocket {
  id: string; // `pocket-${sectionId}-${strand}`
  sectionId: SectionId;
  strand: Strand;
  reasons: ('checkpoint' | 'fixHints')[];
  /** The section's checkpoint (or graduation) week: the side stop is drawn next to it. */
  anchorWeekId: string;
  lessonIds: string[];
  /** When the need was first seen; pocket lessons finished after this count as practised. */
  since: number;
  /** Every pocket lesson was played again since `since`. Done pockets are hidden from the child. */
  done: boolean;
}

/** Pure path functions (src/data/pathEngine.ts). Screens use these with state + content. */
export interface PathEngine {
  weekStatus(week: Week, profile: Profile, results: LessonResult[], all: Week[]): WeekStatus;
  lessonStatus(lesson: Lesson, week: Week, profile: Profile, results: LessonResult[]): LessonStatus;
  /** The glowing "next" stop. */
  currentWeekId(profile: Profile, results: LessonResult[], all: Week[]): string | null;
  /** D14 pacing: false when "one new lesson a day" is on and a NEW lesson was already finished today. */
  canStartNewLesson(profile: Profile, results: LessonResult[], now: number): boolean;
  weeklySummary(results: LessonResult[], all: Week[], now: number, checkpointAnswers: AppState['checkpointAnswers']): WeeklySummary;
  /** Deterministic plant for a lesson id. */
  plantFor(lessonId: string): PictureId;
  /** CURRICULUM §5 practice pockets (Sprint 5). `questions` = content.checkpoints (maps answers to section + strand). */
  practicePockets(
    results: LessonResult[],
    checkpointAnswers: AppState['checkpointAnswers'],
    all: Week[],
    questions: CheckpointQuestion[],
  ): PracticePocket[];
}

// ───────────────────────── Lessons (src/lessons owns the components) ─────────────────────────

export interface ActivityProps<A extends Activity = Activity> {
  activity: A;
  host: CharacterId;
  /** Call once when the child has finished the activity. */
  onComplete(result: { hintsUsed: number; attempts: number; answer?: string; correct?: boolean }): void;
  /** Speak text aloud (src/ui/speech.ts). */
  speak(text: string): void;
  reducedMotion: boolean;
  /** Sprint 6: the lesson's division, so activities can scale text, targets and engine age band. Default 'sprouts'. */
  division?: DivisionId;
  /** Sprint 6: save work to the Lab Log (writeUp, models, code). Absent in checkpoint/placement. */
  saveWork?(w: { kind: SavedWork['kind']; title: string; data: unknown }): void;
}

// ───────────────────────── Navigation (src/nav.ts, integrator) ─────────────────────────

export type Route =
  | { name: 'who' } // avatar picker
  | { name: 'path' }
  | { name: 'week'; weekId: string }
  /** `returnTo` (Sprint 5): where "Back" goes after the lesson, e.g. a practice pocket. Default: the lesson's week. */
  | { name: 'lesson'; lessonId: string; returnTo?: Route }
  | { name: 'wordbook' }
  | { name: 'garden' }
  | { name: 'checkpoint'; sectionId: SectionId }
  | { name: 'placement'; profileId: string }
  | { name: 'parentLock'; then: Route }
  /** `tab` (Sprint 6, optional): open a grown-up tab directly, e.g. 'lab' from the Lab Log's export button. */
  | { name: 'parent'; tab?: 'summary' | 'children' | 'settings' | 'lab' | 'data' }
  | { name: 'newProfile' }
  | { name: 'rest' }
  /** Sprint 5: optional practice pocket side stop (CURRICULUM §5). */
  | { name: 'pocket'; pocketId: string }
  /** Sprint 5: the calm graduation moment after a division's graduation week (CURRICULUM §7). */
  | { name: 'graduation'; divisionId: DivisionId }
  /** Sprint 6: Pip's Workshop (Builders collection, one machine part per lesson; grows only). */
  | { name: 'workshop' }
  /** Sprint 6: Lab Log (Labs: finished projects + saved work; portfolio export behind the parent lock). */
  | { name: 'lablog' };
