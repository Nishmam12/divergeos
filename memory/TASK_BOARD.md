# Task Board

Keep it concise. Each task has an ID (`DV-NN`), an owner, a status, acceptance criteria and evidence.
Status values: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `DEFERRED`.
Evidence means real output: a test count, a commit sha, a screenshot path. "Looks done" is not evidence.

| ID | Task | Status | Owner | Acceptance criteria / evidence |
|---|---|---|---|---|
| DV-01 | Types, demo fixture, metrics | DONE | Nishmam | Merged b25d0df (PR #1). Opus reviewed; F1-F7 fixed; test 34/34, typecheck, lint, build exit 0 |
| DV-02 | Design system, store, app shell, demo banner | DONE | Nishmam | Merged 747038f (PR #2). Opus reviewed; F1-F6 fixed; test 43/43, typecheck, lint, build exit 0; browser pass at 1366 and 390 px |
| DV-03 | Analysis dashboard | DONE | Nishmam | Merged 377ff46 (PR #3). Opus reviewed; revived ideas now shown; test 53/53, typecheck, lint, build exit 0; browser pass at 1366 and 390 px, no console errors |
| DV-04 | Landing page | READY | Daniel | `/` has problem, workflow, features, analysis preview, use cases, demo link; 390 and 1366 px |
| DV-05 | Dashboard and session creation | REVIEW | Daniel | Branch `daniel/DV-05-dashboard`. `/app/new` form validated by `parseNewSession` (7 unit tests); `/app` lists active and recent sessions, quick demo access, recent-activity panel (change and its cause, no names or ranking), sample analytics computed from `analyze()` under a demo banner. typecheck, lint, build exit 0; test 60/60; browser pass at 390 and 1366 px (see PR). Not yet reviewed |
| DV-06 | Session workspace | REVIEW | Daniel | Branch `daniel/DV-06-workspace`, stacked on DV-05 (PR #10). Stage bar; independent stage shows only the viewer's ideas and "n of m submitted"; "Viewing as" switcher for simulated teammates; add/edit (later edits make a new version via `refineIdea`); merge; themes; search and filters; detail drawer with lineage; parked/underexplored marks; Diversity Guard modal from the fixture (demo only). Rules are pure with 14 tests. test 74/74; typecheck, lint, build exit 0; browser pass at 390 and 1366 px (see PR). Not yet reviewed |
| DV-07 | Interventions | READY | Afnan | Accept, start, complete, dismiss; accepting the hero intervention adds the shadowing idea and updates metrics |
| DV-08 | Final report | READY | Afnan | All report sections from the spec; print layout fits A4; participation balance (original ideas per person, no ranking or score) |
| DV-09 | Smoke tests and rule-gate script | BLOCKED (DV-03..08) | Afnan | Playwright judge path at 390 and 1366 px, no console errors; rule script exits 0 |
| DV-10 | Pitch deck and `docs/claims.md` | BACKLOG | Daniel | Every claim has a source read directly, or is labelled illustrative |
| DV-11 | 90-second demo video | BACKLOG | Afnan | Shows the judge path end to end |
| DV-12 | Reviews, merges, compliance pass, submission | IN_PROGRESS | Nishmam | Each merge has a review gate |
| DV-13 | README, architecture note, site icon, 404, print safety | DONE | Nishmam | Merged b4abc79 (PR #4, Opus reviewed); lockfile repaired in 3b7e0cc (PR #5); `npm ci` and build pass on a fresh clone; test 53/53 |
