# Build the Pip & Logic demo in Google Sites (about 15 minutes)

You need a computer browser (Google Sites editing does not work well on a phone) and this kit unzipped.

| Folder | What it is |
|---|---|
| `1-embed-code/` | The two clickable mockups. Each file's whole contents get pasted into a Sites "Embed code" box |
| `2-images/` | Seven screenshots (path map, week stop, labs, Labs path) for the home page |

Both mockups were tested inside a sandboxed embed frame like the one Google Sites uses. They make no network calls and scale down to fit the embed's width.

## Site plan: 4 pages

| Page | Contents |
|---|---|
| Home | Title, one-line pitch, hero screenshot, the three divisions, buttons to both demos |
| Try it: Sprouts & Builders (3–10) | What to try (table) + the Pip & Logic mockup |
| Try it: Pip Labs (11–15) | What to try (table) + the Pip Labs mockup |
| Feedback | 3 questions + a Google Form (optional) + links to the requirements docs |

## Step by step

| # | Do this |
|---|---|
| 1 | Go to **sites.google.com** → **Blank site**. Name it "Pip & Logic — Demo". |
| 2 | **Themes** (right panel) → **Simple** or **Vision**. Set the colours to paper `#FCFBF7`, ink `#18181B` and accent `#0F766E`. |
| 3 | **Pages** → **+** to add 3 pages: "Try it: Sprouts & Builders (3–10)", "Try it: Pip Labs (11–15)" and "Feedback". |
| 4 | **Home page:** paste the text from *Page copy → Home* below. **Insert → Images → Upload** `path-map.png`. Add 2 **Buttons** (Insert → Button) linking to the two demo pages. |
| 5 | **Sprouts & Builders page:** paste its text, then **Insert → Embed → Embed code**. Open `1-embed-code/pip-logic-sprouts-builders.html` in a plain text editor (Notepad, or TextEdit with Format → Make Plain Text), **select all, copy**, paste into the box → **Next → Insert**. |
| 6 | **Make the embed big:** drag the embed's corner so it spans the full page width and is about **900 px tall**. The mockup shrinks itself to fit the width. |
| 7 | **Pip Labs page:** same as steps 5–6 with `pip-labs-ages-11-15.html`. |
| 8 | **Feedback page:** paste its text. Optional: **Insert → Forms** to embed a Google Form with the 3 questions. |
| 9 | Click **Preview** (eye icon) and try each mockup: tap through the "Jump to" strip at the top. |
| 10 | **Publish** → choose a web address → under *Who can view my site*, pick **Specific people** (or your organisation) while it is a stakeholder preview. Share the link. |

**If the embed box refuses the code** (it may be too long; Google does not publish a size limit): use the hosted route instead. Put the two HTML files on a free static host (e.g. GitHub Pages), then use **Insert → Embed → By URL** with the hosted link. Ask Claude to set this up.

## Page copy (paste as-is)

### Home

**Pip & Logic: AI literacy for children, from crayons to code**

Children meet AI every day. Pip & Logic helps them understand it, one short lesson at a time, on one path from age 3 to 15.

- **Pip Sprouts (3–6):** arrows, sorting and teaching Pip with crayons and drawings. Every word is read aloud.
- **Pip Builders (6–10):** loops, IF rules, a maze solver, fair data and checking what a chatbot says.
- **Pip Labs (11–15):** real Python, models you train and audit, tokens and temperature, and a capstone project.

Every week has six small lessons: a new word, watch Pip, try it, fix Pip's mistake, a mini project, and a paper activity to talk about with a grown-up. Children graduate from one division to the next.

Free. No accounts. No ads. Nothing leaves the device.

*This is a clickable mockup for stakeholder review, not final art.*

[Button: Try it, ages 3–10] [Button: Try it, ages 11–15]

### Try it: Sprouts & Builders (3–10)

Pip & Logic is an iPad app with an optional colouring book. This mockup shows Pip Sprouts (3–6) and Pip Builders (6–10); switch between them at the top of the path map.

| Try this | What it shows |
|---|---|
| **Who's playing?** → tap an animal | Nameless profiles: no names, no photos |
| **Path map** → tap the glowing stop | One stop per week; earlier stops show plants (Sprouts) or machine parts (Builders); fog ahead, never padlocks |
| **Week stop** → tap the lessons in order | The six-lesson week: word, watch, try, fix, mini project, unplugged + talk card |
| **Rules lab** → tap Sample plan, then Run | Pip bumps a wall at step 3; tap step 3 to turn it → and run again |
| **Teach · Collect** → draw in the box | Your drawing becomes a training example |
| **Teach · Test** → tap the green apple, then switch "Include green apples" on | Pip goes from "Not sure 61%" to "Apple 87%": missing examples cause bias |
| **AI can be wrong** | Pip is 97% sure a tomato is an apple |
| **Parent gate** → type 84 | Grown-up area: weekly summary, age range and suggested start, pacing, timer, privacy, delete data |

### Try it: Pip Labs (11–15)

Pip Labs is the third division: a maker lab where 11–15-year-olds build, test and fix real projects.

| Try this | What it shows |
|---|---|
| **Labs path** | This week, the week strip, and the weekly streak with freezes (Labs only; no daily streaks or notifications) |
| **Code Pip** → add blocks | The Python view rewrites itself as the blocks change |
| **Train a Model** → move the Dog slider | Accuracy and the fairness warning change with the data |
| **Chatbots** → move the temperature slider | Next-word chances shift live; press Generate |
| **Data Detective** → Tricky axis / Honest axis | How a chart can mislead |
| **Teacher/Parent** → type 161 | Class code with no names; section; streak on/off and freezes; privacy panel |

### Feedback

Thank you for trying the mockups. Please tell us:

1. Which activity would a child in your life enjoy most, and why?
2. What was confusing or missing?
3. Would you use this at home or in a classroom? What would make you say yes?

Detailed requirements and decisions for sign-off: *Pip & Logic — Learning Path & Curriculum*, *Pip & Logic (Sprouts and Builders) — System Requirements & Design* and *Pip Labs (ages 11–15) — Division Requirements & Design* (links from the project owner).

## Before you publish

| Check | Why |
|---|---|
| Site visibility is restricted | It is a preview of unreleased work |
| "MOCKUP – not final art" ribbon is visible in both embeds | Sets expectations |
| No real children's photos or names on any page | Privacy promise |
| Doc links are shared with the reviewers | The Claude docs are private until you share them |
