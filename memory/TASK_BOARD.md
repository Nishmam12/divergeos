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
| DV-10 | Pitch deck and `docs/claims.md` | BACKLOG | Daniel | Every claim has a source read directly, or is labelled illustrative |
| DV-11 | 90-second demo video | BACKLOG | Afnan | Shows the judge path end to end |
| DV-12 | Reviews, merges, compliance pass, submission | IN_PROGRESS | Nishmam | PRs #1 to #12 merged; live on Cloudflare 2026-12-03; submission open |
| DV-13 | README, architecture note, site icon, 404, print safety | DONE | Nishmam | Merged b4abc79 (PR #4, Opus reviewed); lockfile repaired in 3b7e0cc (PR #5); `npm ci` and build pass on a fresh clone; test 53/53 |
| DV-14 | Keep, set-aside and delete controls; notes and unchanged-save fixes; dashboard copy | REVIEW | Daniel | Branch `daniel/DV-14-workspace-followups`. F1 keep toggle and set aside (confirmed, optional reason, records a drop; kept ideas stay kept after an edit); F2 confirmed Delete on browser-made sessions, none on the demo; F3 cleared notes are removed; F4 an unchanged save records nothing; F5 dashboard copy. Pure `editIdea` and `setAside` in `rules.ts`. test 97/97; typecheck, lint, build, rule gate exit 0; e2e 24 passed, 2 skipped (landing, DV-15); browser pass at 390 and 1366 px, 0 failures. Not yet reviewed |
| DV-15 | Landing e2e step; report and interventions nits | REVIEW | Afnan | `docs/handover/AFNAN_REVIEW.md`; e2e reports 0 skipped; PR #13: e2e 34 passed, 0 skipped |
