---
title: "Pip & Logic — Design (App, Pip Sprouts 3–6 and Pip Builders 6–10)"
subtitle: "Version 2.0 · 29 November 2026 · Draft for stakeholder sign-off"
---

# 1. Design summary

Pip & Logic is one app with one learning path in three divisions: **Pip Sprouts** (3–6), **Pip Builders** (6–10) and **Pip Labs** (11–15). Children follow a winding path map of weekly stops. Each stop holds six short lessons: a new word, watching Pip, trying it, fixing Pip's mistake, a mini project, and a paper activity with a grown-up talk card. Children graduate from one division to the next, and Pip "grows up" with them. This document covers the app, Sprouts and Builders; Labs has its own design document.

The week-by-week content is in *Learning Path & Curriculum* (`docs/CURRICULUM.md`).

Companion documents: *Pip & Logic — System Requirements*, *Learning Path & Curriculum* and the clickable mockup (<https://claude.ai/artifact/W4g3VQYyq8R5fJMcW6Usaf>, needs republishing with v2).

![Path map, Sprouts (mockup, not final art)](../img/path-map.png){width=95%}

# 2. Learning design

## 2.1 Three divisions, four strands

| | Pip Sprouts (3–6) | Pip Builders (6–10) | Pip Labs (11–15) |
| --- | --- | --- | --- |
| Path | 24 weeks · Little Sprouts (3–4), Big Sprouts (5–6) | 36 weeks · Starter (6–7), Maker (7–9), Senior (9–10) | 36 weeks · Starter (11–12), Maker (12–14), Pro (13–15) |
| Lesson length | 3–5 min | 5–8 min | 10–15 min |
| **Code** | Arrows, First/Next/Last, Repeat ×2/×3 | Turns, IF/ELSE, loops, debugging, **maze solver**, read-only Python | Editable Python, functions, lists, games |
| **Data & learning** | Sorting, Teach Pip, apple bias lab, weather counts | Confidence %, edge cases, spinner, trend line, 2-class model, charts | 3–4-class models, confusion matrix, misleading charts, fairness audit |
| **AI language** | Picture story cards, 4-card recipe, Silliness dial | Prompts as instructions, checking made-up answers, next-word machine | Tokens, temperature, prompt context and evaluation |
| **AI & me** | Pip can be wrong, Ask a grown-up | Real or AI-made?, fairness, privacy | Responsibility, AI and jobs, privacy by design, AI rules |
| Collection | Pip's Garden | Pip's Workshop | Lab Log + weekly streak |

The four strands repeat in every division, each time in more depth. That's what makes graduation a step up rather than a fresh start.

## 2.2 The weekly pattern

Every week, in every division, has the same six lessons:

| # | Lesson | What the child does | Sprouts week 4 "First, next, last" | Builders week 4 "If there's a wall" |
| --- | --- | --- | --- | --- |
| 1 | Word of the week | Hears and sees one new word; it goes into the Word Book | "Step" | "Condition" |
| 2 | Watch Pip | Watches Pip and predicts what happens | Where will Pip stop after 3 arrows? | Will Pip turn at the wall? |
| 3 | Try it | Does it with full hints | Put 3 arrows in order | Add IF wall → turn |
| 4 | Fix it | Finds and fixes Pip's planted mistake | Swap the wrong arrow | Fix the IF that turns the wrong way |
| 5 | Mini project | Makes something small | A path to Pip's garden | A traffic-light robot |
| 6 | Unplugged + talk card | Paper activity and a grown-up question | "What do you do first, next, last when you brush your teeth?" | "What rule keeps you safe at a road?" |

Rules for every lesson: each logic colour has a shape (◆ IF, ▶ move, ↻ loop, ● start, ✕ bug). Mistakes get calm words ("Let's try again"), never alarms. The app says "the computer found a pattern", never "Pip thinks". Coding ideas start from real life (recipes, brushing teeth, traffic lights) before the screen.

## 2.3 Where the original three units went

| Original unit (v1.0) | Sprouts | Builders |
| --- | --- | --- |
| 1. Rules | S1 weeks 3–4 (arrows, strips); S2 weeks 13–15 (code, loops, everyday algorithms) | B1 weeks 1–6 (turns, IF/ELSE, loops); B2 weeks 13–14, 19–23 (debugging, maze solver) |
| 2. Teach Pip | S1 weeks 5–7 (sorting, teach apples); S2 weeks 17–18 (two kinds, apple bias lab) | B1 weeks 7–8 (confidence %, edge cases); B3 weeks 27–28 (a real 2-class model) |
| 3. AI can be wrong | S1 weeks 8, 10 (tomato, Ask a grown-up); S2 week 19 (sure is not right) | B1 week 9 (Real or AI-made?); B2 week 16 (check the answer) |

## 2.4 The guided apple bias lab (Sprouts week 18)

| Test item | Trained on red apples only | Trained on red + green apples |
| --- | --- | --- |
| Red apple | Apple, ≈98% | Apple, ≈98% |
| Green apple | Not sure, ≈61% | Apple, ≈87% |
| Red ball | Not sure, ≈33% | Not an apple, ≈18% |
| Tomato | Apple, ≈97% (fooled) | Apple, ≈95% (still fooled) |
| Penguin | Not an apple, <1% | Not an apple, <1% |

Two lessons on purpose: missing data causes bias (adding green apples fixes the green apple), and confident is not the same as correct (fair data does not fix the tomato). Numbers come from the tested prototype engine. Sprouts sees the 3-face meter; Builders (week 7–8) sees the % bar and the edge cases.

![Teach Pip test screen (mockup)](../img/teach-pip-test.png){width=95%}

# 3. User flow

First run: a grown-up sets up a profile and start point (about 1 minute), then the child is in the first lesson.

![Path flow: set up, path, six lessons, collection, checkpoint, graduation](../img/flow-path.png){width=95%}

| Step | What happens |
| --- | --- |
| 1. Pick an avatar | The child taps an animal and a colour. No name. |
| 2. Grown-up start | Behind the parent lock: age range, then the suggested start stop. Optional placement check. |
| 3. Path map | One stop glows: "next". Earlier stops show plants (Sprouts) or parts (Builders). |
| 4. A week's stop | Six lesson bubbles in order; finished ones are filled in. |
| 5. Lesson end | A short calm celebration; one plant or machine part is added to the collection. |
| 6. Section end | Checkpoint gate; practice pockets appear as small side stops if needed. |
| 7. Division end | Bridge week, graduation project, ceremony, certificate (grown-up), Pip's new look. |

Side paths from any screen: the avatar → switch profile; Home → parent lock → parent area; the wind-down timer → a calm rest screen; the Word Book and the collection from the path map's top bar.

# 4. Visual design

The look is a warm sketchbook: paper-like background, black line art, crayon colours that each carry a meaning and a shape, and calm feedback. Sprouts is brighter and "poppier" (bigger shapes, bouncy but slow motion, more colour on the path); Builders adds workshop details (pegboard, tools). Labs moves to the maker-lab look (Labs design document).

| Token | Fill | Text-safe | Meaning | Shape |
| --- | --- | --- | --- | --- |
| Paper | #FCFBF7 | | App background | |
| Sheet | #FFFFFF | | Cards, drawing area | |
| Ink | #18181B | | Text, borders, icons | |
| Green | #22C55E | #15803D | Start, run, success; Sprouts division colour | ● |
| Blue | #2563EB | #1D4ED8 | Move / action; Builders division colour | ▶ |
| Purple | #9333EA | #7E22CE | Loop / repeat | ↻ |
| Amber | #F59E0B | #B45309 | IF / decision; bias alert; "next" stop glow | ◆ |
| Coral | #F43F5E | #BE123C | Bug / stop | ✕ |
| Teal | #0D9488 | #0F766E | Confidence meter; Labs division colour | |

Type: Fredoka for titles, Nunito for body text, both built in for offline use; body text at least 20 px for Sprouts and 18 px for Builders. Touch targets at least 64 pt for Sprouts and 56 pt for Builders.

## 4.1 Characters

Drawn by people; never presented as AI. Pip's look changes at each graduation.

| Character | Who | Role |
| --- | --- | --- |
| Pip | Friendly robot who makes mistakes and tries again. Sprouts: small and round. Builders: tools and a backpack. Labs: taller, with a tool belt. | Hosts the path, Watch Pip and Fix it |
| Logic | Calm cat who likes rules and asks "why?" | Explains IF, the apple bias lab and the Word of the week |
| Data Duck | Duck who counts | Hosts data weeks and the checkpoints |
| Byte Bunny | Playful rabbit | Hosts stories, Real or AI-made? and Ask a grown-up |

## 4.2 Screens

| Screen | Purpose | Key elements |
| --- | --- | --- |
| Avatar picker | Choose who is playing | Up to 6 animal avatars, "+" for a new one (grown-up), no names |
| Path map (home) | See where you are; start the next lesson | Winding path, glowing "next" stop, section gates, fog ahead, Word Book and collection buttons, small grown-up button |
| Week stop | Six lessons for the week | Six lesson bubbles in order, week title, word of the week |
| Lesson screens | Watch, try, fix, make | Rules lab, Teach Pip, data and story activities, one instruction strip, speaker icon |
| Lesson end | Celebrate effort | One new plant or part flies into the collection; "You found the pattern!" |
| Word Book | Review words | Picture cards with audio |
| Pip's Garden / Workshop | See the collection | Grows only; tap a plant or part to replay that lesson |
| Checkpoint | Gentle section check | 3 or 5 picture questions, no score |
| Practice pocket | Extra help | 2–3 small lessons, smaller steps, optional |
| Graduation | Move up | Ceremony, Pip's new look, "Ask a grown-up to print your certificate" |
| Talk card | Grown-up conversation | One question, tip, read-aloud, "We talked!" |
| Parent lock | Keep children out | Math question, number pad |
| Parent area | Grown-up controls | Profiles, age range and start, placement check, weekly summary, pacing, timer, certificate, backup, delete data |

![Rules lab after a wall bump (mockup)](../img/rules-lab.png){width=95%}

## 4.3 Calm feedback

| Situation | Say | Never say |
| --- | --- | --- |
| Program hits a wall | "Oops! Pip bumped the wall at step 3. Which arrow should change?" | "Wrong!" / buzzer sound |
| Pip guesses wrong | "Hmm, Pip only saw red apples. Let's show it some green ones!" | "Error" / red warning |
| Checkpoint miss | "Let's look again." | Scores, stars, "You lost" |
| Practice pocket appears | "Want to practise this with Pip?" | "You failed this part" |
| Lesson finished | "You found the pattern! A new flower grew." | "Perfect! You're a genius!" |
| Daily pacing limit reached | "That's today's new lesson. See you tomorrow! You can replay any lesson." | "Come back tomorrow or lose your progress!" |
| Coming back after a break | "Welcome back! Your garden is just as you left it." | "You missed 5 days!" |
| Graduation | "You're a Builder now! Pip got a new backpack." | "Level up! +500 XP" |
| Time is up | "Time to rest. Let's colour on paper!" | Countdown numbers |
