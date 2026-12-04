# Task Board

Keep it concise. Each task has an ID (`DV-NN`), an owner, a status, acceptance criteria and evidence.
Status values: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `DEFERRED`.
Evidence means real output: a test count, a commit sha, a screenshot path. "Looks done" is not evidence.

| ID | Task | Status | Owner | Acceptance criteria / evidence |
|---|---|---|---|---|
| DV-01 | Types, demo fixture, metrics | DONE | Nishmam | Merged b25d0df (PR #1). Opus reviewed; F1-F7 fixed; test 34/34, typecheck, lint, build exit 0 |
| DV-02 | Design system, store, app shell, demo banner | DONE | Nishmam | Merged 747038f (PR #2). Opus reviewed; F1-F6 fixed; test 43/43, typecheck, lint, build exit 0; browser pass at 1366 and 390 px |
| DV-03 | Analysis dashboard | DONE | Nishmam | Merged 377ff46 (PR #3). Opus reviewed; revived ideas now shown; test 53/53, typecheck, lint, build exit 0; browser pass at 1366 and 390 px, no console errors |
| DV-04 | Landing page | DONE | Daniel | Merged e5ca289 (PR #9). Opus reviewed; browser pass at 1366 and 390 px |
| DV-05 | Dashboard and session creation | DONE | Daniel | Merged 1795772 (PR #10). Opus reviewed; follow-ups in DV-14 |
| DV-06 | Session workspace | DONE | Daniel | Merged dfb63a6 (PR #11). Opus reviewed; private ideas checked in a browser; keep, set-aside and delete controls are missing (DV-14) |
| DV-07 | Interventions | DONE | Afnan | Merged a5c7696 (PR #6). Opus reviewed; judge path passes at both widths |
| DV-08 | Final report | DONE | Afnan | Merged c83a0f3 (PR #7). Opus reviewed; A4 PDF generated and read, 6 pages |
| DV-09 | Smoke tests and rule-gate script | DONE | Afnan | Merged d505ae9 (PR #8). Opus reviewed; e2e 24 passed, 2 skipped (landing step, DV-15); rule gate OK |
| DV-10 | Pitch deck and `docs/claims.md` | DONE | Afnan (taken over from Daniel, 2026-12-04) | 12-slide deck `docs/deck/DivergeOS-pitch.pptx` + PDF; validator passed; every slide rendered and checked. Research claims checked against the papers (Nature full text not read; "37 of 45" dropped); product figures labelled illustrative. Merged PR #28 (2026-12-04). Generator script kept outside the repo (pptxgenjs is not a project dependency) |
| DV-11 | 90-second demo video | REVIEW | Afnan | Silent 84 s take of the judge path from the live site (dd2c39e), recorded by `scripts/video/`; shot list and timed voiceover script in `docs/video/SHOTLIST.md`. Recorder merged PR #26 (2026-12-04). Voiceover still to record; mp4 handed over outside Git |
| DV-12 | Reviews, merges, compliance pass, submission | IN_PROGRESS | Nishmam | PRs #1 to #24 merged; dd2c39e published 2026-12-03; submission open |
| DV-13 | README, architecture note, site icon, 404, print safety | DONE | Nishmam | Merged b4abc79 (PR #4, Opus reviewed); lockfile repaired in 3b7e0cc (PR #5); `npm ci` and build pass on a fresh clone; test 53/53 |
| DV-14 | Keep, set-aside and delete controls; notes and unchanged-save fixes; dashboard copy | DONE | Daniel | Merged 817184f (PR #14). Lead reviewed; combined tree: npm ci; test 97/97; typecheck, lint, build, rule gate OK; e2e 34 passed, 0 skipped |
| DV-15 | Landing e2e step; report and interventions nits | DONE | Afnan | Merged e9499c5 (PR #13). Lead reviewed; A4 report PDF read, 5 pages, summary and maps on page 1 |
| DV-16 | Keep marks across new versions; follow-ups from PR #14 | DONE | Nishmam | Merged d75a6f3 (PR #15). Written on Sonnet, Opus review via advisor. AI rewrite and merge keep "Kept on purpose" and say so; a new version keeps Parked and Underexplored; deleting a session forgets its viewer. Deleting one draft idea: out of Round 1. npm ci; test 108/108; typecheck, lint, build, rule gate OK; e2e 34 passed, 0 skipped |
| DV-17 | Design overhaul: threads story, green desk, bring back | DONE | Nishmam | PRs #16 to #24, merged dd2c39e, published 2026-12-03 18:44 UTC. Written on Sonnet; Opus review of Task 2 and of the whole change. npm ci; test 152/152; typecheck, lint, build, rule gate OK; e2e 59 passed, 5 skipped (mouse drag at phone width), locally and against the live site. First design: tag `design-v1` |
| DV-18 | UX guidance: next step, empty states, hints | DONE | Afnan | Merged PR #27 (14ab4be, 2026-12-04); not yet published. typecheck, lint, build, rule gate OK; test 151/152 (known Node 26 store test); e2e 65 passed, 5 skipped. Additive only: no existing label renamed (e2e and DV-11 video depend on them). Plan: `docs/plans/UX_GUIDANCE.md` |
| DV-19 | Visual cues: stepper, Next step box, icons | DONE | Afnan | Branch `afnan/DV-19-visual-cues`. Numbered stage stepper with done/current/locked marks and captions; coral Next step box (workspace, analysis); tab and card-action icons; submitted chips; Not grouped warning; lost-direction warning; intervention progress dots; session list step bars and "How a session works" strip. No label or accessible name changed. typecheck, lint, build, rule gate OK; test 151/152 (known Node 26 store test); e2e 65 passed, 5 skipped. |
| DV-20 | Dark mode | DONE | Afnan | Branch `afnan/DV-20-dark-mode`. Colours moved to CSS variables in `globals.css` with a `:root.dark` palette (screen only; print stays light). "Dark mode" toggle in both headers, saved in localStorage, follows the system setting until chosen; inline script avoids a white flash. Token contrast test now checks both palettes (caught an invisible desk focus ring, fixed). typecheck, lint, build, rule gate OK; test 159/160 (known Node 26 store test); e2e 67 passed, 5 skipped. |
