# Changelog

Newest first. One line per meaningful change: date (UTC), who, what, evidence.

- 2026-12-03 · daniel · DV-04 on `daniel/DV-04-landing`: landing page (`src/app/page.tsx`, `src/components/landing/`) with hero, analysis preview, problem, workflow, features, use cases. Preview figures computed by `analyze()`; demo banner shown. typecheck, lint, build exit 0; test 53/53 (run from PowerShell); browser pass at 390 and 1366 px: no overflow, no console errors, demo link lands on `/app/session/demo-research-access/`.
- 2026-12-03 · daniel · DV-06 on `daniel/DV-06-workspace` (stacked on DV-05): workspace at `/app/session/[id]` (`src/components/workspace/`). Independent stage hides others' ideas; ending it confirms who has not submitted and cannot be reopened; later edits create a new version. test 74/74 (14 new for the workspace rules); typecheck, lint, build exit 0; browser pass at 390 and 1366 px: hidden ideas, "1 of 3", themes feed a computed Analysis figure, search, marks, merge lineage in the drawer, Diversity Guard accepted on the demo, no overflow, no console errors.

- 2026-12-03 · daniel · DV-05 on `daniel/DV-05-dashboard`: `/app` dashboard (sessions, recent-activity panel, sample analytics) and `/app/new` form (`src/components/dashboard/`). Submit waits for store hydration and locks after the first click. typecheck, lint, build exit 0; test 60/60 (7 new for `parseNewSession`); browser pass at 390 and 1366 px: empty submit creates nothing, valid submit opens `/app/session/local/?id=...` with the typed title, double click makes one session, reload keeps it, dashboard lists it, no overflow, no console errors.

- 2026-12-03 · lead · Vercel project creation refused (402, fair use block). Not deployed.
- 2026-12-03 · lead · PR #4 merged b4abc79 after Opus review. It broke `npm ci` (lockfile rewritten by `npm install --package-lock-only`); repaired in 3b7e0cc (PR #5); fresh clone installs and builds.
- 2026-12-03 · lead · DV-13 on `nishmam/DV-13-docs-site` (PR #4): README, architecture note, icon, 404; test 53/53. Not reviewed yet (advisor overloaded).
- 2026-12-03 · lead · Afnan's brief, onboarding and roster updated on `main`; fresh-clone setup rehearsed (npm ci, typecheck, lint, test 53/53, build); manual rule-gate check clean.
- 2026-12-03 · lead · DV-03 on `nishmam/DV-03-analysis`: analysis dashboard, `directionChanges` and `unparkDirection` helpers; test 51/51, typecheck, lint, build exit 0; browser pass in Playwright Chromium, no console errors. Merged 377ff46 after Opus review (added "brought back" count and a map render test; test 53/53).
- 2026-12-03 · lead · DV-02 on `nishmam/DV-02-shell`: design system, store, static routes; test 39/39, typecheck, lint, build exit 0; browser pass with no console errors. Merged 747038f after Opus review (F1-F6 fixed; test 43/43).
- 2026-12-03 · lead · DV-01 contract on `nishmam/DV-01-contract`: types, demo fixture, metrics, state transitions; test 25/25, typecheck, lint, build exit 0. Merged b25d0df after Opus review (F1-F7 fixed; test 34/34).
- 2026-12-03 · lead · private repo `Nishmam12/divergeos` created and `main` pushed (9a2a60a); presence hook hardened and LF endings enforced.
- 2026-12-03 · lead · team workflow scaffolded on a Next.js 16 app; concept and Phase 1 plan written (`team: workflow scaffold`); typecheck, lint, build exit 0; no tests yet.
