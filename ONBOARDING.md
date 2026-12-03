# Team Onboarding: DivergeOS

Repo: https://github.com/Nishmam12/divergeos · Deadline: **TBD** · Build freeze: **2026-12-10 18:00 (proposed)**.
Read `AGENTS.md` (rules for people **and** AI assistants) and `memory/WHO_IS_WORKING.md` before touching anything.

## 1. Set up
You need: Git (with Git Bash on Windows), the GitHub CLI `gh` (logged in), and Node.js 24 and npm.

```bash
git clone https://github.com/Nishmam12/divergeos
cd divergeos
git config user.name "<your GitHub name>"     # the presence board and the skill identify you by this
npm ci                                        # installs exactly what the lockfile says
npx playwright install chromium
```

Round 1 needs no `.env`, keys or database.

**Check it works:** `npm run typecheck && npm run lint && npm test && npm run build`

**Using Claude Code:** open the **repository root** (the folder containing `AGENTS.md`), never its parent. Otherwise the project's settings, agents, hooks and the `team-workflow` skill won't load. On start you should see the team-presence printout. Type `/team-workflow start` to begin.

## 2. How we work together
1. `git pull`, then read `memory/WHO_IS_WORKING.md`.
2. **Claim your task.**
   - Fill in *your own section only*: status ACTIVE, task ID, branch, paths.
   - Commit only that file as `claim: <name> <task-id>` and push to `main`.
   - If the push is rejected, pull and re-check for overlap.
3. Work on a branch named `<name>/<task-id>-<slug>`. Never commit directly to `main`; the claim file is the only exception.
4. When your acceptance criteria are met, open a PR **with the check output pasted in**. The lead reviews and merges.
5. When you stop, set your status to IDLE, PAUSED, REVIEW or DONE and push it (`release: <name> <task-id>`).

**Hands off without lead review:** `src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`. Never edit an existing migration; reserved numbers: none in Round 1; `0001`-`0009` are reserved for the lead in the build phase.

**Briefs from the lead** arrive as `docs/handover/<YOURNAME>_<TOPIC>.md`. Pull, then paste the part below the line into a fresh Claude Code session in the repo root.

**Definition of done:** acceptance criteria met, the checks you ran are passing (output in the PR), and nothing changed outside your claimed paths.

## 3. What is already built
| Area | Where | Notes |
|---|---|---|
| Next.js app, static export | `src/app/` | Landing, sessions, workspace, interventions and report are still placeholders |
| Team workflow and plan | `memory/`, `docs/` | |
| Contract: types, demo data, metrics, state changes | `src/types`, `src/data/demo`, `src/lib` | Lead-owned |
| Shell: store, UI pieces, routes | `src/store`, `src/components/{ui,shell}` | Read `docs/FRONTEND.md` |
| Analysis screen | `src/components/analysis`, `/app/session/[id]/analysis` | Done. Lead-owned; you may import from it |

## 4. Starting tasks
See `docs/plans/PHASE1_PLAN.md` for your tasks, the timeline and the cut order.

## 5. Who to ask
Anything touching protected paths, merging, or shared secrets: ask the lead. If you are blocked for more than 30 minutes, write it under *Notes / blockers* in your section of `WHO_IS_WORKING.md` and ping the lead.
