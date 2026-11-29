Complete Technical Specification, Safety Architecture & Milestone Execution Plan (SPEC.md)

# 1. Product Vision, Scope & Hard Non-Goals

## Vision

**Pip & Logic** is an iPad-first Progressive Web App (PWA) and physical coloring book companion engineered to introduce children ages 3–8 to foundational AI-age concepts: Simple Coding, Statistics & Probability, Machine Learning (Classification & Regression), Image Generation, Robot AI, Language Translation, and Large Language Models (LLMs). The product bridges hands-on physical activity (color-by-code physical pages) with tactile digital interaction (touch canvas, block coding, and interactive simulation labs).

## Target Age Bands

| Age Band              | Persona Title      | Pedagogical Focus                                              | Story Word Count | Visual & Interaction Complexity                                      |
|-----------------------|--------------------|----------------------------------------------------------------|------------------|----------------------------------------------------------------------|
| **Band 1 (Ages 3–4)** | Emergent Explorers | Pattern matching, cause-and-effect, simple icon logic          | 200–400 words    | 4-color palettes, single-step actions, voiceover audio for all text. |
| **Band 2 (Ages 5–6)** | Pattern Builders   | Sequential code blocks, basic stats, supervised ML sorting     | 300–450 words    | 8-color palettes, multi-block sequences, label-driven UI elements.   |
| **Band 3 (Ages 7–8)** | Junior Architects  | Branching logic, probability, regression models, prompt tuning | 400–600 words    | 16-color palettes, parameter sliders, code export previews.          |

## Strict Non-Goals & Regulatory Guardrails

1.  **Zero Child PII Collection:** No child accounts, names, birthdates, email addresses, saved voiceprints, or tracking cookies. All user generated artwork and canvas states persist strictly locally within client-side **IndexedDB**. System preferences (age band, sound levels) reside in localStorage. This design strictly aligns with the **FTC Amended COPPA Rule** (enforceable April 22, 2026; statutory penalties up to \$53,088 per violation).

2.  **No Open-Ended Chat or Free-Text Inputs for Kids:** Children never interact with unconstrained text boxes. All prompt construction and parameter selection utilize strictly allowlisted visual enum cards validated on both client and server through **Zod** schemas.

3.  **No Third-Party Ads or Analytics SDKs:** Zero external tracking scripts, advertising networks, or third-party telemetric SDKs are bundled. Complies fully with **Apple App Store Kids Category Guideline 1.3** and **GDPR Article 8**.

4.  **No Compulsive Streaks or Dark Patterns:** Design completely omits daily streaks, countdown pressure timers, loot mechanics, or push notifications. Features an integrated, parent-configurable session wind-down timer compliant with the proposed **EU KIDS Act** and **AAP/WHO Screen-Time Guidelines** (\<1 hr/day for ages 2–5).

5.  **No Physical-Book QR Paywall Unlocks:** The physical book "Snap & Lock" scanner is 100% free and un-gated. Purchasing a physical companion book is never required to access any digital PWA feature, strictly adhering to **Apple App Store Guideline 3.1.1**.

# 2. Technical Stack & Modular Repository Structure

## Core Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (strict mode enabled).

- **Styling & UI:** Tailwind CSS v4 (using CSS-first @theme inline tokens within globals.css) + shadcn/ui (built on Radix Primitives, sonner toasts, and tw-animate-css).

- **State & Data Validation:** Zustand (with persist middleware for local store) + Zod (schema validation).

- **Testing:** Vitest (unit/integration tests) + Playwright (iPad viewport end-to-end tests).

## Canvas & Print Engine Architectural Specs

- **Dual-Layer HTML5 Canvas Architecture:** Bottom layer consists of a high-performance HTML5 \<canvas\> executing an iterative 4-way stack scanline flood-fill operating directly on Uint32Array typed arrays derived from ImageData.data.buffer. Top layer consists of a pure \#000000 closed-path inline SVG containing target region paths.

- **Touch & Pointer Handling:** Native PointerEvents handling supporting simultaneous touch and Apple Pencil input, bound with CSS touch-action: none.

- **Memory Management:** Canvas undo stack capped at a hard maximum of **10 snapshots** to maintain strict memory bounds on 6GB RAM base iPad models (A16 processor).

- **Print Exporter:** High-resolution 300 DPI (2550 x 3300 pixels) pure black-and-white vector export pipeline converting internal SVG node structures directly to PDF blobs for home printing.

## Adaptive 3-Tier Intelligence Architecture

 +---------------------------------------+

\| Pip & Logic Application \|

+---------------------------------------+

\|

+----------------------------+----------------------------+

\| \| \|

v v v

+--------------------+ +--------------------+ +--------------------+

\| TIER 1 \| \| TIER 2 \| \| TIER 3 \|

\| On-Device Apple \| \| Standard Offline \| \| Parent-Consented \|

\| Foundation Models \| \| Deterministic Rules\| \| Cloud AI Route \|

+--------------------+ +--------------------+ +--------------------+

\| • iPadOS Native \| \| • Default PWA mode \| \| • Requires Gate + \|

\| • M1+ / A17 Pro \| \| • 100% Offline \| \| COPPA Consent \|

\| • Zero Latency \| \| • Pre-calculated \| \| • Budget LLM \|

\| • Zero Cloud Cost \| \| logic/simulations\| \| • Zero retention \|

+--------------------+ +--------------------+ +--------------------+



- **Tier 1 (Future Native iPadOS):** On-device Apple Foundation Models via Webkit native extensions for M1+/A17 Pro devices (\$0.00 infrastructure cost).

- **Tier 2 (Default Web/PWA Mode):** 100% offline deterministic engine powering all canvas coloring, block coding, statistical graphs, ML labs, and pre-rendered curated stories.

- **Tier 3 (Optional Parent-Consented Cloud AI):** Next.js Route Handler (POST /api/story/generate) routing allowlisted enum IDs to a zero-retention budget LLM (Claude Haiku 3.5 / GPT-4o-mini class at \$0.10/\$0.50 per 1M tokens), maintaining an operational budget cap of \<\$0.05 per active child per month.

## Repository Layout

/

├── app/

│ ├── layout.tsx

│ ├── page.tsx \# Home Hub & Age Switcher

│ ├── color-code/\[spreadId\]/page.tsx \# Dual-layer Color-by-Code Canvas

│ ├── coding-lab/page.tsx \# Visual Block Coding Engine

│ ├── stats-lab/page.tsx \# Statistics & Weather Logger Lab

│ ├── ai-labs/

│ │ ├── image-gen/page.tsx \# Magic Fog Denoising Lab

│ │ ├── robot-ai/page.tsx \# Sensor & Rules Engine Lab

│ │ ├── translation/page.tsx \# Meaning Bridge Translator Lab

│ │ ├── llm-temp/page.tsx \# Temperature & Probability Lab

│ │ ├── classification/page.tsx \# Confidence & Bias Lab

│ │ └── regression/page.tsx \# Lemonade Scatter & Trend Lab

│ ├── prompt-studio/page.tsx \# Closed-Vocabulary Scene Creator

│ ├── scanner/page.tsx \# Snap & Lock Camera Processor

│ ├── dictionary/page.tsx \# Tri-Lingual AI Concept Cards

│ ├── parent/page.tsx \# Parental Gate & Consent Dashboard

│ └── api/

│ └── story/generate/route.ts \# Secure Cloud AI Endpoint

├── components/

│ ├── ui/ \# shadcn/ui base primitives

│ ├── canvas/ \# FloodFillCanvas & SVG Overlay

│ ├── coding/ \# Drag-and-drop block components

│ ├── labs/ \# Shared interactive simulation tools

│ └── shared/ \# Header, Nav, AudioPlayer, ParentalGate

├── lib/

│ ├── canvas/

│ │ ├── floodFill.ts \# Uint32Array 4-way iterative scanline algorithm

│ │ └── exporter.ts \# 300 DPI PDF generation utility

│ ├── engine/

│ │ └── robotEngine.ts \# Deterministic step-by-step logic interpreter

│ ├── schemas/ \# Zod contracts & type definitions

│ └── store/

│ ├── useAppStore.ts \# Age, language, audio state

│ └── useParentStore.ts \# COPPA consent, timer settings

└── public/

├── audio/ \# Pre-recorded tri-lingual audio assets

└── spreads/ \# B&W line SVG targets

# 3. Functional Requirements by Module

## FR-001 to FR-004: Home Hub & Global Navigation

- **FR-001 (Age Band Switcher):** Top bar MUST allow persistent selection of Age Bands (3–4, 5–6, 7–8). Selection dynamically filters visible exercise templates, story text length, and interactive parameter complexity.

- **FR-002 (Language Toggle):** Navigation MUST feature an instant switch between English (EN), Spanish (ES), French (FR), and Chinese (ZH). All UI labels, audio voiceovers, and dictionary terms update dynamically.

- **FR-003 (Pre-Literate Audio Assistance):** Every text block and button MUST feature a clear speaker icon button triggering speechSynthesis audio playback (or fallback to pre-recorded MP3 assets).

- **FR-004 (Parental Gate Guard):** Navigating to /parent or modifying COPPA/Cloud API settings MUST require solving a randomized multiplication gate (e.g., "7 × 8 = ?") accompanied by a spoken audio prompt to prevent unauthorized child access.

## FR-101 to FR-108: Color-by-Code & Simple Coding Lab

- **FR-101 (Dual-Layer Coloring Canvas):** The system MUST render an interactive canvas consisting of an underlying HTML5 raster canvas for fills and an overlaying vector SVG for crisp black line boundaries.

- **FR-102 (Flood-Fill Performance):** Tapping/clicking within an enclosed SVG path region MUST trigger an iterative Uint32Array scanline flood fill executing in \<30ms on Apple A16 hardware without color bleeding across SVG border paths.

- **FR-103 (Color-to-Logic Mapping):** Palettes MUST map specific colors to logic operations (e.g., Color Red = IF, Color Blue = THEN, Color Green = LOOP). Filling a canvas region MUST illuminate the corresponding logic block in the side inspector.

- **FR-104 (Block-to-Code Translation):** The coding lab MUST feature a visual drag-and-drop / tap-to-append block interface. As children stack blocks (STEP FORWARD, TURN LEFT, REPEAT 3x), the UI MUST display live rendered pseudocode and real-time executable JavaScript syntax.

- **FR-105 (Pip Execution Engine):** Tapping "Run Code" MUST execute the visual algorithm step-by-step on a grid layout, animating Pip the Robot with clear success/fail state feedback.

- **FR-106 (Visual Debugger Mode):** When an algorithm hits an obstacle or path boundary, the system MUST highlight the faulty block in red, offering an audio explanation of the logic error.

- **FR-107 (300 DPI Print Exporter):** The UI MUST provide a "Print Page" action generating a downloadable 300 DPI B&W printable document (2550x3300px) containing matching color-by-number key codes.

- **FR-108 (Scribble Banner):** On iPad Safari, the system MUST display a dismissible helper banner instructing users on disabling Apple Pencil native Scribble if text input interference occurs.

## FR-201 to FR-205: Statistics & Probability Lab

- **FR-201 (Interactive Weather Logger):** Children log daily weather observations by tapping icons (Sunny, Rainy, Cloudy). Each tap updates an immutable state array WeatherLog\[\].

- **FR-202 (Real-Time SVG Bar Chart):** The log state MUST immediately render as an interactive SVG bar chart showing comparative frequencies of logged weather types.

- **FR-203 (Live Data Metrics Calculation):** The interface MUST automatically compute and display:

  - **Total Samples (\$N\$):** Count of all observations.

  - **Most Common (Mode):** Highest frequency weather observation.

  - **Rain Probability (\$P\$):** Calculated live as \$P(\text{Rain}) = \frac{\text{Rainy Days}}{\text{Total Days}} \times 100%\$.

- **FR-204 (Predictive Simulation Engine):** Children tap a "Spin Prediction Wheel" button. The system executes a weighted random draw based on calculated historical probabilities, displaying whether the draw matched the prediction.

- **FR-205 (Data Reset & Sample Presets):** Includes clear actions to load sample datasets ("Rainy Season", "Sunny Summer") or wipe the custom dataset clean.

## FR-301 to FR-306: 6 Interactive AI & Machine Learning Labs

- **FR-301 (Image Generation Denoising Lab):**

  - **UI Mechanics:** 3-subject selector card + 0–100% "Magic Fog" slider.

  - **Technical Behavior:** Slider at 100% renders pure Gaussian noise on an HTML5 canvas layer. Reducing the slider progressively sharpens the target B&W vector outline while reducing noise opacity, illustrating diffusion-based image generation step-by-step.

- **FR-302 (Robot AI Sensor & Logic Lab):**

  - **UI Mechanics:** Grid obstacle picker (Puddle, Bell, Wall) + Sensor attachment slot (Camera, Mic, Bump Sensor) + Rule builder (IF \[Sensor\] detects \[Object\] THEN \[Action\]).

  - **Technical Behavior:** Step-by-step animation testing whether Pip successfully navigates the sidewalk based on user-defined sensor rules.

- **FR-303 (Language Translation & Meaning Bridge Lab):**

  - **UI Mechanics:** Source text cards in English, target language toggle (Spanish/French).

  - **Technical Behavior:** Interactive "Meaning Bridge" component. Tapping "Translate" animates tokens moving across the bridge, visually reordering words according to target language grammar rules with highlighted explanations.

- **FR-304 (LLM Temperature & Probability Dial):**

  - **UI Mechanics:** Temperature slider with range 0.1 ("Logical Pip") to 1.0 ("Silly Pip").

  - **Technical Behavior:** Displays a dynamic horizontal bar chart of candidate next-words with probabilities. At 0.1, top candidate probability approaches 99%. At 1.0, alternative words gain probability weight, visually demonstrating temperature-based sampling.

- **FR-305 (ML Classification & Bias Lab):**

  - **UI Mechanics:** Item drop zone (Red Apple, Green Apple, Tomato, Penguin) + Training Data Toggle.

  - **Technical Behavior:** Live confidence gauge (0–100%). Disabling green apples from the training set causes green apple classification confidence to drop, explicitly demonstrating training data bias. Tricky items (Tomato) demonstrate edge-case classification boundaries.

- **FR-306 (ML Regression Lemonade Stand Lab):**

  - **UI Mechanics:** Temperature slider (55°F to 100°F) + "Add Data Point" button.

  - **Technical Behavior:** Interactive SVG scatter plot plotting Temperature (X) vs Cups Sold (Y). Calculates a live linear regression trend line (\$y = mx + b\$), predicting sales for target temperatures.

## FR-401 to FR-405: Visual Prompt Studio & Cloud Story API

- **FR-401 (4-Row Closed-Vocabulary Selector):** Prompt construction uses exclusively 4 rows of visual selector cards: WHO (Character), ACTION (Activity), PLACE (Setting), and MOOD (Atmosphere).

- **FR-402 (Live Layered Vector Preview):** Selecting cards instantly composite a corresponding black-and-white SVG scene on screen, offering an instant "Color This Scene!" button that loads the scene directly into the FR-101 coloring canvas.

- **FR-403 (6-Stage Backend Security Pipeline):** POST /api/story/generate strictly enforces:

  1.  Zod payload verification against enum allowlists.

  2.  Cache-Control: no-store header validation.

  3.  Strict age-band system prompt wrapping (forcing short sentences and controlled vocabulary).

  4.  Secondary moderation evaluation pass.

  5.  Automatic silent 2x retry on safety or parsing failures.

  6.  Instant offline fallback returning local curated stories if API calls fail or offline mode is active.

- **FR-404 (EU AI Act Compliance Badge):** Stories generated via Cloud AI display a clear, persistent visual disclosure badge: "Generated with AI Assistant" to fulfill **EU AI Act Article 50** transparency requirements.

## FR-501 to FR-504: Snap & Lock Physical Book Scanner

- **FR-501 (Single-Frame Camera Processor):** Requests access to client device camera via getUserMedia. Features an overlay viewport with 4 glowing corner target guides.

- **FR-502 (Immediate Stream Cleanup):** Captures a single image frame to an offscreen canvas and **immediately** invokes track.stop() on all MediaStreamTrack instances to release camera hardware resources immediately.

- **FR-503 (Color Sampling & Alignment):** Analyzes captured image pixels using HSV color bucket algorithms to identify filled regions in physical coloring pages, mapping them to digital progress states. Includes a "Check Pip's Eyes" tap-to-correct threshold tool.

- **FR-504 (Privacy-Preserving Fallbacks):** If camera permission is denied, the module cleanly degrades to offer a file upload picker (Upload Photo) or manual sample page selection. Zero imagery is transmitted over network interfaces.

## FR-601 to FR-605: Dictionary & Parent Dashboard

- **FR-601 (Tri-Lingual AI Dictionary):** Interactive cards defining 8 core concepts (*Algorithm*, *Data*, *Model*, *Pattern*, *Prompt*, *Robot*, *Training*, *Prediction*) with simplified text and audio toggles in EN, ES, FR, ZH.

- **FR-602 (Parental Gate Verification):** Gated access requiring completion of a randomized math challenge.

- **FR-603 (COPPA Cloud AI Toggle):** Explicit, persistent toggle governing Cloud AI access. Features a "1-Tap Revoke" button that clears all local tokens and forces offline operation.

- **FR-604 (Screen-Time Wind-Down Timer):** Parent-set timer (15 min, 30 min, 45 min, 60 min, Off). Upon expiry, the canvas gracefully transitions to a calm "Time to Rest & Color on Paper!" screen.

- **FR-605 (Local Data Wipe):** Single action button executing indexedDB.deleteDatabase() and localStorage.clear() to purge all user data instantly.

# 4. Data Models & TypeScript / Zod Schemas

import { z } from 'zod';

// ============================================================================

// Core Primitive Types & Enums

// ============================================================================

export const AgeBandSchema = z.enum(\['3-4', '5-6', '7-8'\]);

export type AgeBand = z.infer\<typeof AgeBandSchema\>;

export const LanguageCodeSchema = z.enum(\['EN', 'ES', 'FR', 'ZH'\]);

export type LanguageCode = z.infer\<typeof LanguageCodeSchema\>;

export const LogicSymbolIdSchema = z.enum(\[

'LOGIC_IF',

'LOGIC_THEN',

'LOGIC_ELSE',

'LOGIC_LOOP_3X',

'ACTION_STEP',

'ACTION_TURN_LEFT',

'ACTION_TURN_RIGHT',

'ACTION_STOP'

\]);

export type LogicSymbolId = z.infer\<typeof LogicSymbolIdSchema\>;

// ============================================================================

// Closed-Vocabulary Prompt & Story API Schemas

// ============================================================================

export const PromptWhoEnum = z.enum(\['PIP_ROBOT', 'LOGIC_CAT', 'DATA_DUCK', 'BYTE_BUNNY'\]);

export const PromptActionEnum = z.enum(\['PLANTS_GARDEN', 'BUILDS_ROCKET', 'PAINTS_ART', 'FAILS_FORWARD'\]);

export const PromptPlaceEnum = z.enum(\['NEON_CITY', 'MAGIC_FOREST', 'SPACE_STATION', 'SUNNY_BEACH'\]);

export const PromptMoodEnum = z.enum(\['HAPPY', 'CURIOUS', 'SILLY', 'CALM'\]);

export const StoryGenerationRequestSchema = z.object({

ageBand: AgeBandSchema,

language: LanguageCodeSchema,

who: PromptWhoEnum,

action: PromptActionEnum,

place: PromptPlaceEnum,

mood: PromptMoodEnum,

coppaConsentGranted: z.literal(true, {

errorMap: () =\> ({ message: 'Cloud generation requires explicit parent COPPA consent.' })

})

});

export type StoryGenerationRequest = z.infer\<typeof StoryGenerationRequestSchema\>;

export const StoryGenerationResponseSchema = z.object({

id: z.string().uuid(),

title: z.string().min(1).max(100),

paragraphs: z.array(z.string()),

moralConcept: z.string(),

suggestedColors: z.array(z.string().regex(/^#\[0-9A-FA-F\]{6}\$/)),

generatedAt: z.string().datetime(),

aiDisclosureBadge: z.string().default('Generated with AI Assistant (EU AI Act Art. 50)')

});

export type StoryGenerationResponse = z.infer\<typeof StoryGenerationResponseSchema\>;

// ============================================================================

// Interactive Lab State Schemas

// ============================================================================

export const WeatherObservationSchema = z.enum(\['SUNNY', 'RAINY', 'CLOUDY'\]);

export type WeatherObservation = z.infer\<typeof WeatherObservationSchema\>;

export const WeatherStatsStateSchema = z.object({

observations: z.array(WeatherObservationSchema),

totalCount: z.number().int().nonnegative(),

mode: WeatherObservationSchema.nullable(),

rainProbabilityPercent: z.number().min(0).max(100)

});

export type WeatherStatsState = z.infer\<typeof WeatherStatsStateSchema\>;

export const ClassificationItemSchema = z.object({

id: z.string(),

name: z.string(),

isRed: z.boolean(),

isFruit: z.boolean(),

imageUrl: z.string()

});

export type ClassificationItem = z.infer\<typeof ClassificationItemSchema\>;

export const ClassificationLabStateSchema = z.object({

trainingSet: z.array(ClassificationItemSchema),

includeGreenApplesInTraining: z.boolean(),

selectedItem: ClassificationItemSchema.nullable(),

confidenceScore: z.number().min(0).max(100),

predictedLabel: z.enum(\['Apple', 'Not Apple', 'Uncertain'\])

});

export type ClassificationLabState = z.infer\<typeof ClassificationLabStateSchema\>;

export const RegressionPointSchema = z.object({

temperatureFahrenheit: z.number().min(30).max(120),

cupsSold: z.number().nonnegative()

});

export type RegressionPoint = z.infer\<typeof RegressionPointSchema\>;

export const ParentSettingsSchema = z.object({

coppaCloudAiConsent: z.boolean().default(false),

maxDailyMinutes: z.enum(\['15', '30', '45', '60', 'UNLIMITED'\]).default('30'),

audioEnabled: z.boolean().default(true),

highContrastMode: z.boolean().default(false),

printResolutionDpi: z.number().default(300)

});

export type ParentSettings = z.infer\<typeof ParentSettingsSchema\>;

# 5. iPadOS Safari & Browser Engineering Constraints

 +-----------------------------------------------------------------------+

\| iPadOS Safari Window \|

\| \|

\| \[ Apple Pencil Input \] ---\> Blocked by CSS touch-action: none \|

\| \[ Scribble Overlay \] ---\> Warned via Dismissible UI Banner \|

\| \[ Touch Callouts \] ---\> Blocked via -webkit-touch-callout: none \|

\| \|

\| +-----------------------------------------------------------------+ \|

\| \| Dual-Layer HTML5 Canvas \| \|

\| \| \| \|

\| \| Top: Vector SVG Closed Boundaries (#000000) \| \|

\| \| Bottom: Typed Array Uint32Array Flood-Fill Canvas \| \|

\| \| Memory: Capped at 10 Undo Snapshots (Max DPR: 2x) \| \|

\| +-----------------------------------------------------------------+ \|

\| \|

\| \[ WebRTC Camera \] ---\> Immediate Track Release on Capture \|

\| \[ SpeechSynth API \] ---\> Pre-cleared cancel() Before Playback \|

+-----------------------------------------------------------------------+

## Critical Webkit & Hardware Technical Handling

1.  **Apple Pencil Scribble OS Interception:** On iPadOS, Apple Pencil input defaults to text input conversion (Scribble), interrupting canvas drawing events.

    - *Resolution:* Force canvas containers to specify touch-action: none, -webkit-user-select: none, and -webkit-touch-callout: none. Display a dismissible diagnostic banner directing parents to Settings -\> Apple Pencil -\> Scribble -\> OFF if stroke glitches occur.

2.  **Safari SpeechSynthesis Bug Workarounds:** iPadOS Safari frequently locks up window.speechSynthesis when queues overflow or after switching tabs.

    - *Resolution:* Enforce a singleton speech wrapper executing window.speechSynthesis.cancel() explicitly before invoking any new SpeechSynthesisUtterance. SpeechRecognition input APIs are strictly prohibited to maintain privacy and stability.

3.  **Memory Limits (6GB Base iPad A16):** Exceeding Canvas memory allocations triggers silent WebGL/Canvas context loss or Safari web process reloads.

    - *Resolution:* Limit backing canvas pixel scale (devicePixelRatio) to maximum 2.0. Limit state snapshot history (undoStack) to a max depth of 10 ImageData objects.

4.  **WebRTC Stream Lifecycles:** Unused camera tracks on iPadOS drain battery and leave the system green recording indicator active.

    - *Resolution:* Scanner module MUST execute stream.getTracks().forEach(track =\> track.stop()) immediately within a finally block post-frame capture and inside the React useEffect cleanup hook on unmount.

# 6. Claude Code Execution Plan (6 Atomic Milestones)

## Milestone 1: Core Scaffolding, Design Tokens & Parental Access Guard

- **Task:** Initialize Next.js 16 App Router setup with Tailwind CSS v4 @theme configuration, font imports, shadcn/ui integration, base Zustand stores (useAppStore, useParentStore), tri-lingual dictionary data, and global layout. Build Home Hub page (/) and Parental Gate component.

- **Verification:** npm run test executes basic store tests; /parent correctly locks behind multiplication challenge.

## Milestone 2: Dual-Layer Canvas, Flood-Fill Core & Simple Coding Engine

- **Task:** Build /color-code/\[spreadId\] with dual-layer canvas architecture. Implement Uint32Array 4-way iterative scanline flood fill algorithm in lib/canvas/floodFill.ts. Implement coding lab /coding-lab with drag/tap block builder, pseudocode viewer, and deterministic robot runner in lib/engine/robotEngine.ts. Implement 300 DPI vector PDF exporter.

- **Verification:** Unit tests confirm flood fill executes in \<30ms with zero outline bleed; robotEngine.test.ts validates grid navigation states.

## Milestone 3: Statistics Engine & Supervised ML Simulation Labs

- **Task:** Build /stats-lab containing Weather Observation logger, live SVG bar chart, and mode/probability calculators. Build /ai-labs/classification featuring fruit/toy sorting and training set bias toggle. Build /ai-labs/regression featuring Lemonade Stand temperature slider and live SVG trend line.

- **Verification:** Math unit tests confirm accurate calculation of \$P(\text{Rain})\$ and linear regression slopes (\$m, b\$).

## Milestone 4: Interactive AI Use-Case Labs & Dictionary

- **Task:** Implement remaining AI Use-Case Labs:

  - /ai-labs/image-gen: Denoising fog canvas slider.

  - /ai-labs/robot-ai: Interactive sensor-to-rule sidewalk simulation.

  - /ai-labs/translation: Animated word-order flip translation bridge.

  - /ai-labs/llm-temp: Silliness temperature dial and next-word probability distribution.

  - /dictionary: Tri-lingual 8-term concept card grid with audio triggers.

- **Verification:** Visual confirmation of state transitions across all 4 age-band modes.

## Milestone 5: Visual Prompt Studio & Moderated Cloud Story API Route

- **Task:** Implement /prompt-studio with 4-row visual card selection and layered SVG preview. Create API route app/api/story/generate/route.ts implementing the 6-stage security pipeline (Zod validation, COPPA consent check, system prompt wrapping, secondary moderation pass, 2x retry, offline fallback).

- **Verification:** Unit tests mock API failures and verify graceful fallback to local curated stories; Zod schema rejects unauthorized text parameters.

## Milestone 6: Camera Scanner, Parent Dashboard & End-to-End Test Suite

- **Task:** Implement /scanner with single-frame getUserMedia capture, visual corner guides, instant stream termination, and HSV color matching. Complete /parent dashboard (COPPA consent, wind-down timer, print bundle download, zero-data wipe button). Author Playwright tests configured for iPad 1024x768 viewport.

- **Verification:** Playwright test suite passes completely; WebRTC tracks release cleanly without leaks.

# 7. Final QA & Launch Acceptance Criteria Checklist

## Offline Resilience & Performance

- Application functions 100% offline in Airplane Mode (Tier 2 local fallback engine).

  > Canvas flood-fill completes in \<30ms on Apple A16 hardware without border color bleeding.

  > Canvas memory buffer capped at max 10 snapshot steps; zero context losses during prolonged use.

## Pedagogical & Module Integrity

- All 6 AI/ML Labs + Stats Lab + Simple Coding Lab operate smoothly across all 3 Target Age Bands.

  > Linear regression, mode, and probability metrics calculate mathematically correct output values.

  > Word order translation bridge properly demonstrates grammatical structural flips.

## Security, Safety & Privacy Compliance

- Zero child PII collected, stored, or transmitted across network interfaces.

  > Network traffic inspector verifies zero 3rd-party analytics, ad network, or tracking requests.

  > POST /api/story/generate strictly rejects requests without explicit parental COPPA consent state.

  > Cloud-generated content prominently features the EU AI Act Article 50 transparency disclosure badge.

## Hardware & Mobile Safari Integration

- WebRTC camera stream terminates tracks immediately post-capture and on scanner unmount.

  > Canvas touch targets use touch-action: none and do not trigger text selection or native Scribble glitches.

  > Audio engine handles rapid toggling without crashing iPadOS speechSynthesis.

## Parent Controls & Regulatory Compliance

- Parental Gate correctly blocks un-authenticated access to /parent and settings modifications.

  > Screen-time wind-down timer triggers friendly resting screen upon timer expiration.

  > "Clear Local Data" successfully purges all IndexedDB and localStorage keys cleanly.
