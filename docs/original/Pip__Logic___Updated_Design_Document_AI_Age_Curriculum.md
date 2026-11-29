UX Architecture, Visual Design System, Wireframes & Pedagogical Blueprint (Ages 3–8)

# 1. Design Vision & Pedagogical Philosophy

## Purpose & Mission

Pip & Logic is designed to prepare children ages 3–8 for the AI Age. Just as foundational elementary education introduced basic computer literacy, visual keyboarding, and media navigation between 2000 and 2015, Pip & Logic demystifies modern computational paradigms—coding, statistics, machine learning, probability, and generative AI. The framework translates complex technical mechanics into tactile coloring spreads, clear physical logic, and non-magical mental models before children reach age 9.

## Core Pedagogical Frameworks

- **Marina Bers’s Coding as Another Language (CAL) & Coding Playgrounds:** Treating computational thinking not as technical drills, but as a symbolic medium for self-expression, storytelling, and structured play. Activities build literacy through open-ended exploration rather than rigid puzzle-solving.

- **Yufeng Qian’s Early Childhood AI Literacy Framework:** Structuring early childhood learning around three core technical dimensions:

  - *Patterns* (Identifying distributions and repeating structures)

  - *Decision-Making* (Rule-based vs. data-driven choices)

  - *Feedback* (Iterative loop adjustments and correction)

  - Combined with fundamental computational practices: *Decomposing*, *Abstracting*, *Sequencing*, and *Debugging*.

- **AI4K12 Five Big Ideas (K–2 Grade Band Alignment):**

  1.  *Perception:* Computers perceive the world using sensors (cameras, microphones, whiskers).

  2.  *Representation & Reasoning:* Agents construct internal models of the world to solve problems.

  3.  *Learning:* Computers learn from patterns in large datasets rather than fixed rules.

  4.  *Natural Interaction:* AI systems interact with humans using natural language, images, and visual queues.

  5.  *Societal Impact:* AI technologies shape daily life, requiring human oversight, fairness verification, and ethical awareness.

## The Unplugged-to-Screen Bridge Architecture

Every learning module originates on 100% paper-based, tactile coloring spreads. Physical engagement grounds abstract concepts in fine-motor interactions. The physical print materials bridge seamlessly to an iPad-first Progressive Web App (PWA) via the **"Snap & Lock" single-frame scanner**. Children color their unplugged sheets using crayons or markers, snap a photo using the app's fixed alignment frame, and immediately unlock interactive digital playgrounds that preserve their custom physical artwork.

## Developmental Age Bands

| Age Band     | Target Audience    | Primary Focus                                          | Technical Concepts                                                                                                                                                                                                                            | Interface & Pedagogical Ergonomics |
|--------------|--------------------|--------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------|
| **Ages 3–4** | Emergent Explorers | Tactical interaction, sensory mapping, basic sequences | Extra-bold vector outlines, tap-to-fill coloring, 3-step visual instruction strips, sensors vs. human senses, counting objects, low-conflict 200–400 word interactive story arcs.                                                             |                                    |
| **Ages 5–6** | Pattern Builders   | Loop mechanics, conditional branching, dataset bias    | 4–5 step logic loops, weather data bar charts & statistical mode, Red/Green Apple Bias Lab, bilingual meaning bridges, 4-card visual prompt recipes.                                                                                          |                                    |
| **Ages 7–8** | Junior Architects  | Symbolic translation, edge cases, predictive models    | Dual block-to-real-code translation (JavaScript/Python preview), explicit probability %, ML confidence meters, data noise & edge case analysis, linear regression trend lines, LLM temperature control dial, structured multi-step debugging. |                                    |

# 2. Visual Design System ("Warm Sketchbook & Tactile Crayon")

## Aesthetic Direction

The visual architecture avoids neon arcade clutter, gamified stress mechanics, and addictive dark patterns. The interface adopts a calm, tactile "Warm Sketchbook" design language using natural paper-like surfaces, crisp outlines, and intentional color coding for key computing concepts.

## Color Token Architecture

| Semantic Name            | Hex Code | Visual Metaphor                 | Applied Computational Concept                                   |
|--------------------------|----------|---------------------------------|-----------------------------------------------------------------|
| **Paper Background**     | \#FCFBF7 | Warm Off-White Sketchbook Paper | Primary application background, viewport canvas                 |
| **Card / Sheet Surface** | \#FFFFFF | Crisp White Sheet               | Container elements, drawing areas, interactive cards            |
| **Primary UI Ink**       | \#18181B | Deep Charcoal Ink               | Typography, structural borders, control icons                   |
| **Vector Outline Ink**   | \#000000 | Pure Black Vector               | High-contrast coloring boundaries, line art                     |
| **Crayon Green**         | \#22C55E | Emerald Crayon                  | Start signals, execution actions, fair patterns, success states |
| **Crayon Blue**          | \#2563EB | Cobalt Crayon                   | Movement commands, sequence steps, code blocks, raw data        |
| **Crayon Purple**        | \#9333EA | Amethyst Crayon                 | Loops, repetition, generative AI, image denoising               |
| **Crayon Amber**         | \#F59E0B | Warm Amber Crayon               | If-Then decisions, branch logic, bias alerts, temperature dials |
| **Crayon Coral**         | \#F43F5E | Vivid Coral Crayon              | Bugs, syntax errors, debug mode, regression trend lines         |
| **Crayon Teal**          | \#0D9488 | Deep Teal Crayon                | Hardware sensors, statistics, translation bridge                |

## Typography Guidelines

- **Display Headings:** **Fredoka** (Rounded, structural, friendly, readable). Used for page titles, modal headers, primary card labels, and age-band selectors.

- **Body & UI Text:** **Nunito** (Clean, warm sans-serif with high legibility). Used for instructions, descriptions, story text, and parental control options.

- **Code & Monospace Translation:** Clean Monospace fonts (e.g., Fira Code, JetBrains Mono). Used exclusively in the dual Block-to-Code side panel for real JavaScript/Python script previewing.

## Ergonomics & Touch Target Specs

- **Minimum Touch Target:** 56x56 px (Target standard: 64x64 px) with generous hit-box padding for young children developing fine motor controls.

- **Screen Orientations & Viewports:**

  - **iPad Landscape (Primary):** Optimized for 1024x768 up to 1366x1024 viewports. Viewport locked using h-dvh and overflow-hidden across creative canvases to eliminate accidental scrolling.

  - **Mobile / Narrow Screens:** Layouts fold cleanly into single-column vertical stacks with zero horizontal scroll.

# 3. Information Architecture & Screen Flow

 \[ APP LAUNCH \]

│

\[ HOME HUB \]

┌─────────────────────────────────┼─────────────────────────────────┐

▼ ▼ ▼

\[ AGE SWITCHER \] \[ PLAYGROUND STUDIO \] \[ GROWN-UP LOCK \]

(3-4 \| 5-6 \| 7-8) │ (Parental Gate)

│ │

┌─────────────────────────────────────┼─────────────────────────┐ ▼

▼ ▼ ▼ \[ DASHBOARD \]

\[ COLOR-BY-CODE \] \[ AI USE-CASE LABS \] \[ DICTIONARY \] - Wind-down

(Simple Logic Grid) 1. Statistics & Probability (8 Key Terms) - COPPA Consent

2\. ML Classification & Bias - 300 DPI Export

3\. ML Regression (Lemonade)

4\. Image Gen (Magic Fog)

5\. Robot AI (Sense-Think-Act)

6\. Language Bridge

7\. LLM & Visual Prompts

8\. Snap & Lock Scanner

## Home Hub Navigation Top Bar

The persistent top navigation bar provides simple structural controls for parents, teachers, and children:

- **Age Band Switcher:** Pill-shaped toggle (Ages 3–4, Ages 5–6, Ages 7–8) dynamically scaling visual target sizes, text density, and code representation across all labs.

- **Second Language Switcher:** Dual-language toggle (English paired with Español, 中文, or Français) updating standard strings and audio prompts across the UI.

- **Activity / Backend Inspector:** Development and pedagogical review overlay demonstrating underlying algorithmic logic (e.g., raw JSON payloads, model weights, matrix transformations).

- **Grown-Up Lock:** Gated entry requiring a randomized multiplication math challenge or long-press gesture to open settings and parental analytics.

## Core Playgrounds & AI Use-Case Labs

1.  **Color-by-Code Studio & Simple Coding Lab:** Dual-layer drawing canvas. Combines block-based directional logic (Move Up, Move Right, Paint Purple) with a live side panel displaying equivalent Python code. Features step-by-step execution and visual bug highlighting.

2.  **Statistics & Probability Lab:** Weather data collection workstation. Kids record sunny/rainy days, watch live SVG bar charts update, calculate total sample size (\$N\$), determine statistical mode, and review probabilistic rain predictions.

3.  **Machine Learning Lab — Classification & Bias:** "Train the Robot" sorting environment. Includes a Red/Green Apple Bias Lab to highlight training set skew, explicit % confidence readouts for Fruit vs. Toy categories, and edge-case testing (e.g., Tomato, Penguin).

4.  **Machine Learning Lab — Regression:** "Pip's Lemonade Stand" interactive simulator. Features a real-time outdoor temperature slider and dynamic SVG scatter plot with a fitted trend line predicting cup sales based on temperature variations.

5.  **Image Generation Lab:** "Magic Fog Slider" generative demonstration. Integrates a closed-vocabulary 3-card prompt generator with a manual denoising slider (100% visual noise fading to a crisp image) to illustrate diffusion mechanics.

6.  **Robot AI Lab:** "Sense \$\rightarrow\$ Think \$\rightarrow\$ Act" hardware abstraction studio. Allows kids to attach physical sensor modules (Camera Eyes, Mic Ears, Bump Whiskers), configure conditional IF/THEN rules, and test robot navigation across an obstacle course.

7.  **Language Translation Lab:** "Word-Order Flip" structural linguistic playground. Centered around a shared "Meaning Bridge," showing how different languages structure adjectives and nouns (e.g., "Big Red Car" vs. "Coche Redondo Rojo").

8.  **LLM Lab & Visual Prompt Studio:** Next-word probability visualizer and closed-vocabulary storybuilder. Features a "Silliness Dial" (LLM Temperature control) showing dynamic shifting probabilities across word choices, fully eliminating open chat risks.

9.  **Snap & Lock Physical Book Scanner:** Camera interface featuring four corner alignment target guides. Snaps a high-contrast capture of physical coloring pages, releases camera memory, runs HSV color verification, and projects the artwork into active digital playgrounds.

10. **Tri-Lingual AI & Code Dictionary:** 8 essential computational terms (e.g., Algorithm, Data, Sensor, Pattern, Loop, Model, Bias, Prompt) with voiceover pronunciations and dual-language visual diagrams.

11. **Grown-Up Dashboard:** Parent and educator administration center behind a randomized multiplication Parental Gate. Contains wind-down screen timers, COPPA-compliant cloud storage controls, 300 DPI printable sheet pack exports, and Apple Pencil Scribble customization settings.

# 4. Detailed UX Blueprints for AI Use-Case Exercises

| AI Module Domain         | Unplugged Paper Activity (Print Book)                                                                                                          | Digital Interactive Module (PWA / App)                                                                                                                                           | Core Technical Concept Taught                           |
|--------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------|
| **Image Generation**     | **"Find the Hidden Picture"**Child colors a heavy pixelated grid based on numerical seed keys to reveal an underlying image.                   | **"Magic Fog Slider"**Dynamic slider moving from 100% Gaussian noise down to 0% noise, showing how latent diffusion models construct images step-by-step.                        | Latent Diffusion, Noise Reduction, Prompts              |
| **Robot AI**             | **"Match Pip's Sensors"**Coloring page connecting physical robot components (Camera, Microphone, Bumpers) to their corresponding human senses. | **"Sensor Rule Builder"**Drag-and-drop hardware interface where kids program Pip to navigate a sidewalk (IF Obstacle \$\rightarrow\$ STOP; IF Whistle \$\rightarrow\$ GO).       | Perception, Input/Output Processing, Rule Engines       |
| **Language Translation** | **"The Meaning Bridge"**Coloring split-page arranging physical word tiles on colored tracks across English, Spanish, and French.               | **"Word-Order Flip"**Interactive tile system demonstrating structural sentence reordering and semantic representation across languages without direct word-for-word translation. | Tokenization, Semantic Mapping, Structural Parsing      |
| **LLMs & Prompts**       | **"Finish Pip's Sentence"**Coloring bubble branches showing weighted visual choices for what word comes next in a narrative sequence.          | **"Silliness Dial (Temperature)"**Adjustable dial changing word-choice probability graphs for next-word selection in a 4-card storybuilder.                                      | Large Language Models, Token Probabilities, Temperature |
| **ML Classification**    | **"Sort the Basket" & "Oops! Unfair Pattern!"**Coloring sheet sorting red and green apples, revealing how biased inputs miscalculate results.  | **"Confidence Meter Sorter"**Interactive sorting system with a live % Confidence meter evaluating ambiguous objects (e.g., Tomatillo, Toy Apple).                                | Supervised Learning, Training Sets, Algorithmic Bias    |
| **ML Regression**        | **"How Tall Will It Grow?"**Connecting measured points on a printed grid to chart plant growth over consecutive days.                          | **"Pip's Lemonade Stand"**Temperature slider adjusting a scatter plot to reveal a trend line predicting daily lemonade sales based on weather conditions.                        | Regression, Predictive Analytics, Continuous Data       |

## UX Descriptions for Key Modules

### Image Generation: Unplugged Sheet to Digital Slider

- **Unplugged Phase:** The physical book provides a 2x2 grid covered in subtle static dot patterns. Children use black crayons to darken high-density noise zones, revealing hidden vector outlines beneath.

- **Digital Phase:** Scanning the page opens the **Magic Fog Studio**. The child's hand-colored artwork acts as the target image. Dragging the "Magic Fog Slider" left-to-right transforms dense static into a clean vector render, demonstrating how image diffusion models reconstruct structure from pure visual noise.

+-----------------------------------------------------------------------+

\| \[\< Back\] IMAGE GENERATION LAB \[?\] \[Sound\] \|

+-----------------------------------------------------------------------+

\| PROMPT RECIPE: \|

\| \[ 🐱 CAT \] + \[ 🚀 SPACE \] + \[ 🎨 CRAYON \] \|

\| \|

\| +-----------------------------------------------------------------+ \|

\| \| \| \|

\| \| \| \|

\| \| \[ CANVAS: DYNAMIC NOISE / REFINED IMAGE \] \| \|

\| \| \| \|

\| \| \| \|

\| +-----------------------------------------------------------------+ \|

\| \|

\| NOISE LEVEL (DIFFUSION STEP): \|

\| \[100% Static\] ═══════════════●═══════════════ \[0% Crisp Image\] \|

\| \|

\| \[ Re-Noise (Add Fog) \] \[ Generate Variation \] \|

+-----------------------------------------------------------------------+

### Machine Learning Classification & Bias Lab

- **Unplugged Phase:** Children color a basket containing 9 Red Apples and 1 Green Apple. A second sheet shows a robot rejecting all green apples, illustrating how unrepresentative training data leads to flawed models.

- **Digital Phase:** The child opens the **Confidence Meter Sorter**. The system displays an image of a red apple, and the robot reads "99% Sure: APPLE." When presented with a Green Tomato or a Red Toy Ball, the confidence score drops, and a bright Amber **Bias Alert** appears. Kids can add green apples into the training set live to adjust the robot's accuracy.

+-----------------------------------------------------------------------+

\| \[\< Back\] ML CLASSIFICATION & BIAS LAB \[?\] \[Sound\] \|

+-----------------------------------------------------------------------+

\| TRAINING DATASET: CURRENT ITEM TEST: \|

\| \[🍎 Red Apple\] x8 +-------------------+ \|

\| \[🍏 Green Apple\] x1 \| \| \|

\| \| 🍏 GREEN TOMATO \| \|

\| \[ + Add Item to Dataset \] \| \| \|

\| +-------------------+ \|

\| ROBOT DECISION: \|

\| Confidence Score: \[\|\|\|\|\|\|\|\|\|\|\|\|\|\|...........\] 58% \|

\| Classification: \[ FRUIT ? \] \|

\| \|

\| ⚠️ BIAS ALERT: Dataset lacks green fruits! \|

\| \[ Train with More Examples \] \[ Test Next Item \] \|

+-----------------------------------------------------------------------+

### Machine Learning Regression: Pip's Lemonade Stand

- **Unplugged Phase:** A grid layout plots temperature on the horizontal axis and cups sold on the vertical axis. Children draw a single continuous line through data points to estimate future sales.

- **Digital Phase:** Dragging a dynamic temperature slider (ranging from 60°F to 95°F) updates an interactive scatter plot. A linear trend line recalculates real-time values, estimating total cups sold and syrup needed based on the selected temperature.

+-----------------------------------------------------------------------+

\| \[\< Back\] ML REGRESSION LAB \[?\] \[Sound\] \|

+-----------------------------------------------------------------------+

\| WEATHER CONTROL (INDEPENDENT VARIABLE X): \|

\| Temperature: 88°F \[ Cool (60°F) ═════════════●══ Hot (100°F) \] \|

\| \|

\| CUPS SOLD (DEPENDENT VARIABLE Y) \|

\| 100 \| \* (Target) \|

\| 80 \| \* / \|

\| 60 \| \* / \|

\| 40 \| \* / \|

\| 20 \| \* / \|

\| 0 +-------------------------------------------------- \|

\| 60°F 70°F 80°F 90°F \|

\| \|

\| PREDICTED SALES: 76 Cups TREND LINE: Y = 2.4X - 135 \|

+-----------------------------------------------------------------------+

### Large Language Models & Visual Prompt Studio

- **Unplugged Phase:** A story coloring spread with speech bubbles showing word trees (e.g., "The cat sat on the \[mat (80%) / moon (15%) / banana (5%)\].") Children color the bubble matching their preferred path.

- **Digital Phase:** The **Visual Prompt Studio** presents a closed system of four card categories: WHO, ACTION, PLACE, and MOOD. Kids pick cards to form sentences. The **Silliness Dial** (representing model temperature) controls output predictability: at 0, the model selects high-probability outcomes ("The dog ran in the park"); at 100, it selects creative, low-probability paths ("The dog danced on the moon").

+-----------------------------------------------------------------------+

\| \[\< Back\] LLM & VISUAL PROMPT STUDIO \[?\] \[Sound\] \|

+-----------------------------------------------------------------------+

\| PROMPT BUILDER: \|

\| \[ WHO: 🐒 Monkey \] \[ ACTION: 🛹 Skateboards \] \[ PLACE: 🌋 Volcano \] \|

\| \|

\| SILLINESS DIAL (TEMPERATURE): \|

\| \[ Predictable (0.0) \] ═════════════════════● \[ Silly/Creative (1.0) \]\|

\| \|

\| NEXT-WORD PROBABILITY PREVIEW: \|

\| 1. "carefully" \[\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\|\] 65% \|

\| 2. "wildly" \[\|\|\|\|\|\|\|\|\|\|\] 23% \|

\| 3. "spaghetti" \[\|\|\|\|\] 12% \|

\| \|

\| \[ Read Story Aloud 🔊 \] \[ Generate Next Token \] \|

+-----------------------------------------------------------------------+

# 5. Coloring, Print & Accessibility Design Rules

## Dual-Layer Canvas Architecture

To preserve clarity and prevent kids from painting over structural line art, creative canvases use a dual-layer rendering pipeline:

1.  **Interactive Base Layer (HTML5 Canvas):** Handles color application, scanline flood-fills, Apple Pencil inputs, and finger brush strokes. Includes a persistent 10-step undo/redo buffer.

2.  **Foreground Vector Layer (Inline SVG):** Houses pure \#000000 closed-path vector outlines. It is rendered directly over the base canvas with CSS pointer-events: none, guaranteeing that line art remains sharp regardless of fill color.

 ┌─────────────────────────────────────────┐

│ FOREGROUND LAYER: Inline SVG │ \<- Pure \#000000 Vector Outlines

│ (CSS: pointer-events: none) │ (Can never be painted over)

└─────────────────────────────────────────┘

│

┌─────────────────────────────────────────┐

│ BACKGROUND LAYER: HTML5 Canvas │ \<- Tap-to-fill scanline flood-fill

│ (Active Drawing Surface) │ & Apple Pencil / finger strokes

└─────────────────────────────────────────┘

## Print Export Specifications

Physical workbooks and downloadable activity sheets follow strict print production rules:

- **Dimensions & Canvas:** Standard 8.5 x 11 inch format (2550 x 3300 px rendered at 300 DPI high resolution).

- **Line Art Contrast:** Pure \#000000 vector paths set against \#FFFFFF backgrounds with zero background gray shading or noise.

- **Path Integrity:** 100% closed vector outlines to prevent color bleeding during physical or digital flood-fill operations.

- **Page Layout:** Blank backing pages on odd/even pairs to accommodate 88-page single-sided KDP book publishing runs and prevent ink bleed.

- **Alignment Guides:** Precision corner alignment markers on every sheet to facilitate rapid optical detection in the **Snap & Lock Scanner**.

+-----------------------------------------------------------------------+

\| (⚙️) CORNER MARKER CORNER MARKER (⚙️) \|

\| \|

\| \|

\| \[ CLOSED-PATH VECTOR LINE ART SHEET \] \|

\| \|

\| 8.5" x 11" @ 300 DPI (2550 x 3300 px) \|

\| Pure Black (#000000) on White \|

\| \|

\| \|

\| (⚙️) CORNER MARKER CORNER MARKER (⚙️) \|

+-----------------------------------------------------------------------+

## Calm Non-Magical Feedback & Universal Accessibility

- **Error Handling & Mental Models:** System errors avoid punishing alarms or bright red warning banners. Incorrect actions trigger soft audio tones and encouraging text ("That's okay—sometimes smart helpers get confused! Let's try adjusting our pattern.").

- **Pre-Literate Accessibility:** Clear visual iconography paired with built-in voiceover read-aloud buttons on every instruction card and interactable element.

- **Motion & Screen Safety:** Full support for prefers-reduced-motion settings. The interface avoids flashing animations, high-velocity particle effects, predatory gamification loops, streaks, or countdown timers.
