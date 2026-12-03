# Task Board

Keep it concise. Each task has an ID (`DV-NN`), an owner, a status, acceptance criteria and evidence.
Status values: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `DEFERRED`.
Evidence means real output: a test count, a commit sha, a screenshot path. "Looks done" is not evidence.

| ID | Task | Status | Owner | Acceptance criteria / evidence |
|---|---|---|---|---|
| DV-01 | Types, demo fixture, metrics | REVIEW | Nishmam | Vitest asserts every number in the plan's fixture table; `vitest.config.mts` scoped to `src/`; fixture holds the entries listed in PHASE1_PLAN §4 |
| DV-02 | Design system, store, app shell, demo banner | READY | Nishmam | All routes resolve; store actions in PHASE1_PLAN §4 exist; metric selectors read live state; rendering choice recorded; reset-demo control; no hydration errors; `test:e2e` script; current-viewer participant; typecheck, lint, build clean |
| DV-03 | Analysis dashboard | BLOCKED (DV-01, 02) | Nishmam | Map with AI zone and stage switch, comparison, attribution, gaps; numbers come from `src/lib/metrics` |
| DV-04 | Landing page | BLOCKED (DV-02) | Daniel | `/` has problem, workflow, features, analysis preview, use cases, demo link; 390 and 1366 px |
| DV-05 | Dashboard and session creation | BLOCKED (DV-02) | Daniel | `/app`, `/app/new`; a created session appears and opens with empty states |
| DV-06 | Session workspace | BLOCKED (DV-02) | Daniel | Stages, hidden submissions, add/edit/merge, search/filter, detail, lineage, status, Diversity Guard preview |
| DV-07 | Interventions | BLOCKED (DV-02) | Afnan | Accept, start, complete, dismiss; accepting the hero intervention adds the shadowing idea and updates metrics |
| DV-08 | Final report | BLOCKED (DV-02) | Afnan | All report sections from the spec; print layout fits A4 |
| DV-09 | Smoke tests and rule-gate script | BLOCKED (DV-03..08) | Afnan | Playwright judge path at 390 and 1366 px, no console errors; rule script exits 0 |
| DV-10 | Pitch deck and `docs/claims.md` | BACKLOG | Daniel | Every claim has a source read directly, or is labelled illustrative |
| DV-11 | 90-second demo video | BACKLOG | Afnan | Shows the judge path end to end |
| DV-12 | Reviews, merges, compliance pass, submission | IN_PROGRESS | Nishmam | Each merge has a review gate |
