# Pip & Logic — workspace

One offline iPad web app that teaches logic, code and AI literacy to children aged 3–15 on one learning path in three
divisions: Pip Sprouts (3–6), Pip Builders (6–10) and Pip Labs (11–15). 96 weeks of six-lesson weeks.

**Live app:** https://chrisventures2026-ctrl.github.io/kidsapp/ (every lesson open for a demo:
[`?unlock=all`](https://chrisventures2026-ctrl.github.io/kidsapp/?unlock=all)). To publish the latest `main`:
`cd app && npm test && npm run build && scripts/deploy-pages.sh` (it pushes the build to the `gh-pages` branch, which
GitHub Pages serves).

## Where things are

| Path | What it is |
|---|---|
| [`app/`](app/) | **The app** (Vite + React + TypeScript). Start with [`app/README.md`](app/README.md); engineering, content and user docs are in [`app/docs/`](app/docs/), the build log in [`app/HANDOFF.md`](app/HANDOFF.md) and the plan in [`app/SPRINTS.md`](app/SPRINTS.md) |
| [`docs/CURRICULUM.md`](docs/CURRICULUM.md) | **Source of truth for the path**: divisions, the six-lesson week, strands, checkpoints, placement, graduation, motivation and all 96 weeks |
| [`final/src/`](final/src/) | v2 requirements and design (source of the Final Pack Word/PDF files) |
| [`final/Pip-and-Logic-Final-Pack/`](final/Pip-and-Logic-Final-Pack/) | The shareable bundle: Word/PDF documents, mockups, investor pitch, Google Sites kit, engines zip. It holds copies of files kept elsewhere here, so it can be sent as one folder |
| [`final/img/`](final/img/) | Screenshots used by the pitch slides and the Google Sites kit |
| [`stakeholder/`](stakeholder/) | Requirements and design with sign-off checkboxes (source of the shared docs) and the two clickable mockups (`mockups/*/index.html`, open offline in any browser) |
| [`pitch/project/`](pitch/project/) | Source of the investor pitch slides; [`pitch/Pip-and-Logic-Investor-Pitch.pptx`](pitch/Pip-and-Logic-Investor-Pitch.pptx) is the exported deck |
| [`docs/SPEC.md`](docs/SPEC.md), [`docs/DESIGN.md`](docs/DESIGN.md) | v2.1 engineering and UX reference. Superseded where they conflict with the curriculum (the app is free, Vite replaces Next.js) |
| [`handoff/`](handoff/), [`docs/DECK-CORRECTIONS.md`](docs/DECK-CORRECTIONS.md), [`docs/original/`](docs/original/) | History: the 2026-11-27 review of the original PRD, design doc and deck (start at [`handoff/99-SYNTHESIS.md`](handoff/99-SYNTHESIS.md)) |

The prototype engines that started in `prototype/` now live, unchanged and with their tests, in
[`app/src/engines/`](app/src/engines/) (also zipped in the Final Pack's `5-Engineering/`). The built app is produced by
`npm run build` in `app/` (output in `app/dist/`).
