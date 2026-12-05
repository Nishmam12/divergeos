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
- **Task ID:** DV-27 merged to main (PR #50)
- **Branch:**
- **Claimed areas (paths):**
- **Started / last update (UTC):** 2026-12-05 08:26
- **Notes / blockers:** not published yet; video, deck screenshots and pitch render to be redone.

### Daniel (Member 2)
- **Status:** DONE
- **Task ID:** DV-14 reviewed and merged (817184f); next DV-10
- **Branch:**
- **Claimed areas (paths):**
- **Started / last update (UTC):** 2026-12-03 12:09
- **Notes / blockers:** Tests must run from PowerShell on Windows; Git Bash gives "no tests".

### Afnan (Member 3)
- **Status:** ACTIVE
- **Task ID:** DV-28 webpage fixes from the 2026-12-05 audit (two-tab save, dialog close/scroll, saved-data checks, accessibility, minor UI). No protected paths.
- **Branch:** afnan/DV-28-web-fixes
- **Claimed areas (paths):** src/store/**, src/components/ui/**, src/components/sylva/**, src/components/landing/**, src/components/shell/**, src/components/dashboard/**, src/components/workspace/Workspace.tsx, src/app/globals.css, src/app/sylva.css, tests/e2e/**
- **Started / last update (UTC):** 2026-12-05 10:15
- **Notes / blockers:** protected-path findings (stale park reason, author drop, edited originals and coverage) left for Nishmam.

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
