---
title: "Pip Labs (Ages 11–15) — Division Design"
subtitle: "Version 2.0 · 29 November 2026 · Draft for stakeholder sign-off"
---

# 1. Design summary

Pip Labs is the third division of the Pip & Logic path, a maker lab for 11–15-year-olds. Children arrive by graduating from Pip Builders (or a grown-up places them there) and follow 36 weekly stops in three sections: **Lab Starter** (11–12), **Lab Maker** (12–14) and **Lab Pro** (13–15). Every week keeps the app's six-lesson pattern, at 10–15 minutes per lesson. Every section ends in a project the child builds, tests, breaks and fixes, and Labs ends in a capstone and portfolio. Pip "grows up" again, with the same privacy model and characters in an older style. Labs is the only division with a streak: a weekly streak with free freezes.

Companion documents: *Pip Labs — Division Requirements*, *Learning Path & Curriculum* (`docs/CURRICULUM.md` §10.3) and the clickable mockup (<https://claude.ai/artifact/5XNxhnmNErzGSuw7axcBAg>, needs republishing with v2).

![Labs path with the weekly streak (mockup, not final art)](../img/labs-path.png){width=95%}

# 2. Learning design

The five original modules are now strands that run across the 36 weeks; each section ends in a project. The standards links below are from memory and need checking [VERIFY codes].

| Area | Where in Labs | Project the child makes | Big idea | Standards (AI4K12 Big Idea # / CSTA) |
| --- | --- | --- | --- | --- |
| Code Pip | L1 weeks 1–4; L2 weeks 13–15 | Python that acts on a model's guess; a small game; "fix 3 bugs" | Programs are exact instructions; bugs are normal and findable | AI4K12 #2 · CSTA 2-AP-12, 2-AP-17, 3A-AP-17 [VERIFY] |
| Train a model | L1 weeks 5–7; L3 weeks 26–27 | Their own 3–4-class classifier, then a model card and a fairness audit | Machines learn from examples; skewed data makes skewed models; document what a model can't do | AI4K12 #1, #3, #5 · CSTA 2-DA-09, 2-IC-21 |
| Chatbot lab | L1 weeks 8–10; L2 weeks 19–20; L3 week 28 | A next-word machine with a temperature dial, better prompts, then an answer checklist | Chatbots predict likely next words; fluent is not the same as true | AI4K12 #2, #3, #4 · CSTA 2-IC-20 |
| Data detective | L2 weeks 16–18, 23 | A survey, charts, then a "spot the trick" report | Data can inform or mislead; check axes, samples and averages | AI4K12 #2 · CSTA 2-DA-08 |
| AI & me | L2 weeks 21–22; L3 weeks 29–31 | Real-or-AI verdicts, a "who is responsible?" argument, a privacy-by-design checklist, a view on AI rules | People decide how AI is built and used | AI4K12 #5 · CSTA 2-IC-20, 2-IC-21, 2-NI-05 |
| Capstone | L3 weeks 32–36 | A project of their choice: plan, build, test with someone, fix, reflect, present | Building responsibly means testing with real people and fixing what you find | All of the above |

Builders (6–10) now covers what v1.0 called the ages 9–10 band: blocks with read-only Python, the maze solver, a 2-class model, named-stop dials, bar and picture charts and card-sort ethics.

## 2.1 Progression by section

| | L1 Lab Starter (11–12) | L2 Lab Maker (12–14) | L3 Lab Pro (13–15) |
| --- | --- | --- | --- |
| Code | Edit either side; changes sync both ways; functions with inputs | Lists, events, small games; write tests | Plan a project from requirements; capstone code |
| Debugging | 1–2 bugs, hint on request | 2–3 bugs, no hint until asked | Find bugs through testing with someone |
| Model | 3–4 classes; confusion matrix; balance the data yourself | Use models inside games and projects | Model cards and a fairness audit |
| Numbers | %, accuracy | Mean vs median, correlation | Per-group accuracy, trade-offs |
| Chatbot | Token view; raw temperature value; compare prompts | Made-up answers; ask for and check sources | Score answers against a checklist |
| Data | Simple charts from your own data | Line and scatter charts; cut-off axes; sample size | Data that a project needs and doesn't need (privacy by design) |
| Ethics | Pick a side and say why | Write a short argument; weigh trade-offs | AI and jobs; AI rules; present a view |
| Projects | 3–4 steps, guided | 5–7 steps, open choices | Multi-week capstone and portfolio |

## 2.2 The weekly pattern in Labs

Labs keeps the same six lessons as the rest of the app, at a deeper level:

| # | Lesson | In Labs (example: L1 week 6 "How good is it?") |
| --- | --- | --- |
| 1 | Word of the week | "Accuracy", with a one-line definition and an example |
| 2 | Watch Pip | Pip tests a model and fills in the confusion matrix |
| 3 | Try it | Test your own model on held-back samples |
| 4 | Fix it | Pip's model is 90% accurate but fails one class; find out why |
| 5 | Mini project | Improve your model and compare before and after |
| 6 | Unplugged + talk card | Sort real-world examples by hand; "When would 90% be good enough, and when not?" |

# 3. User flow

Every project follows the same loop: build, test, find what is wrong, fix it, and only then reflect.

![Project loop: 7 steps, 1 fix loop](../img/flow-pip-labs.png){width=95%}

The fix loop is the lesson: a bug, a confused class, unbalanced data, a made-up answer or a misleading axis is something to find and fix, not a failure. Nothing is uploaded; sharing means exporting a file or showing the screen.

## 3.1 The weekly streak

| Element | Design |
| --- | --- |
| What it counts | Weeks in a row with at least one finished lesson (Monday–Sunday) |
| Where it shows | Top bar of the Labs path only: a small flask icon with "4 weeks" and two freeze tokens |
| Freezes | 2 per section, used automatically; shown as small snowflake tokens; a grown-up can add more |
| When it resets | "A new streak starts this week. Your Lab Log keeps everything." The counter restarts at 1 when the next lesson is finished; the old number is not shown falling |
| Never | Daily counts, flames that break, red, pop-ups, push notifications, "don't lose your streak" messages, rewards tied to the streak |
| Grown-up control | On/off per profile in the parent area **[COUNSEL: default for 11–12]** |

![Train a Model: confusion matrix and fairness warning (mockup)](../img/labs-train-model.png){width=95%}

# 4. Visual design

The look is a maker lab, not a toy box: a calm workbench with graph-paper grid, light and dark modes, and the Pip & Logic colours. Pip is taller with a tool belt; Logic, Data Duck and Byte Bunny return in a less rounded style. Lab Pro (13–15) can switch to a plainer "pro" theme with fewer character appearances.

| Token | Light "lab" | Dark mode | Use |
| --- | --- | --- | --- |
| Background | #FCFBF7 paper + faint grid | #18181B ink | App background |
| Surface | #FFFFFF | #27272A [VERIFY] | Cards, editors, canvases |
| Text | #18181B | #FCFBF7 | Body text |
| Lab accent | #0F766E | #0D9488 | Headers, active tab, the Labs division colour, the streak flask |
| IF ◆ | #F59E0B, text #B45309 | #F59E0B | Decisions, bias alerts |
| Move ▶ | #2563EB, text #1D4ED8 | #60A5FA [VERIFY] | Actions, data points |
| Loop ↻ | #9333EA, text #7E22CE | #C084FC [VERIFY] | Loops |
| Start ● | #22C55E, text #15803D | #22C55E | Run, success |
| Bug ✕ | #F43F5E, text #BE123C | #F43F5E | Bugs, errors |

Type: Fredoka for titles only, Nunito for body (16 px minimum [VERIFY]), JetBrains Mono for Python and tokens. Every colour keeps its shape glyph, so colour is never the only cue.

## 4.1 Screens

| Screen | Key elements | Host character |
| --- | --- | --- |
| Labs path | 36 stops in 3 sections, weekly streak and freezes, Lab Log button, "next" stop | Pip |
| Week stop | Six lesson bubbles, word of the week, "Show what you know" challenge | Pip |
| Code Pip | Blocks left, Python right; Run, Step, Reset; bug marker; output | Pip |
| Train a model | Class columns with samples; collect by camera, mic or drawing; Train; accuracy and confusion matrix; balance meter; model card | Logic |
| Chatbot lab | Token strip; next-word bars; temperature dial; prompt cards; answer with "check it" card; answer checklist | Byte Bunny |
| Data detective | Data table; chart switcher; "spot the trick" fixes | Data Duck |
| AI & me | Real-or-AI cards; fairness case; privacy checklist; debate card | All four |
| Lab Log | Every finished project, newest first; export portfolio | Pip |
| Capstone | Plan → build → test with someone → fix → reflect → present | All four |
| Graduation | Labs certificate (grown-up prints; blank name line) | All four |
| Teacher/parent area | Adult lock; section; streak on/off; freezes; class code; import and export files; delete data | None |

![Chatbot lab: temperature dial and prompt cards (mockup)](../img/labs-chatbot-lab.png){width=95%}
