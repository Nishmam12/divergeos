# Who Is Working: live team presence

**Read this before you start. Update it when you start and when you stop.** It is the team's lock board. Git is the sync, so a claim only counts once it is **pushed**.

## Team roster
| Member | GitHub | Role | Machine | GPU | Good for |
|---|---|---|---|---|---|
| Nishmam (lead) | Nishmam12 | Lead; final merge and owner actions | Windows 11 | RTX 4070 Ti Super (16 GB) | Core/security, reviews, local-model and video-render work |
| Daniel | capitalD10 (also capitalD) | Member 2: product, story, docs | | RTX 5060 (8 GB) | Frontend, deck, technical document, evaluation, tests |
| Afnan Mojumder | afnan-mojumder (also afnan) | Member 3: integrations, evidence, demo | | RTX 2070 Super (8 GB) | Integrations, evidence export, demo video, tests |

GPU matters only for local inference or video rendering.

## Active now
One section per member. **Edit only your own section** to avoid merge conflicts. Times are UTC.

### Nishmam (lead)
- **Status:** DONE
- **Task ID:** DV-04..09 reviewed and merged; next DV-12 (deploy, follow-up reviews)
- **Branch:**
- **Claimed areas (paths):**
- **Started / last update (UTC):** 2026-12-03 08:13
- **Notes / blockers:** `git pull` and `npm ci` before new work

### Daniel (Member 2)
- **Status:** REVIEW
- **Task ID:** DV-14 (PR #14); next DV-10
- **Branch:** daniel/DV-14-workspace-followups
- **Claimed areas (paths):** src/components/workspace/, src/components/dashboard/
- **Started / last update (UTC):** 2026-12-03 09:58
- **Notes / blockers:** PR #14 and Afnan's #13 merge cleanly in source; the four memory files conflict, so resolve them at the second merge (trial merge: e2e 34 passed, 0 skipped). DV-10 starts in a fresh session. Tests must run from PowerShell on Windows; Git Bash gives "no tests".

### Afnan (Member 3)
- **Status:** REVIEW
- **Task ID:** DV-15 (PR open); next DV-11
- **Branch:** `afnan/DV-15-followups`
- **Claimed areas (paths):** `tests/e2e/**`, `src/components/report/**`, `src/components/interventions/**`
- **Started / last update (UTC):** 2026-12-03 09:01
- **Notes / blockers:** DV-11 video: record after DV-14 merges

Status values: `ACTIVE`, `PAUSED` (claim kept), `IDLE` (no claim), `REVIEW` (waiting on review/merge), `DONE` (merged; note the sha and the next task).

## Protocol
1. **Start:** `git pull`, then read this file. If someone else's claimed area overlaps yours, pick another task or agree on it in team chat first.
2. **Claim:**
   - Fill in your section: status `ACTIVE`, task ID from [[TASK_BOARD]], branch, paths.
   - Commit only this file as `claim: <member> <task-id>` and push to `main` immediately.
   - If the push is rejected, pull, re-check, and try again.
3. **Work:** on your own branch `<member>/<task-id>-<slug>`, never directly on `main`. Update "last update" when you change areas, or at least every few hours.
4. **Stop:**
   - Set your status and keep or clear your claim.
   - Push `release: <member> <task-id>`.
   - Open a PR for your branch with the check output pasted in.
5. **Stale claims:** if a claim has had no update for 12 h and the owner can't be reached, the lead may release it and must note that here.

## Ownership rules
- **Protected core** (`src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`): one claimant at a time. Changes need the lead's review, plus an Opus review, before merge.
- **Canonical memory** (CURRENT_STATE, TASK_BOARD, ADRs, DECISION_REGISTER): members change it through their PR. The lead resolves conflicts at merge.
- **This file:** you may push your own section directly to `main`. It is the only exception to "no direct commits to main".
- Each member's AI session follows [[AGENT_HANDOFF]] and AGENTS.md, and works only inside its member's claimed areas.
