# Round 1: landing, dashboard and workspace (Daniel)

**For Daniel.** DV-02 is merged. `git pull` on `main`, then paste everything below the line into Claude Code (repository root). Finish ONBOARDING.md section 1 first.

---

You are working with Daniel, Member 2 of a 3-person team, on **DivergeOS**. Build the user journey from the landing page into the session workspace. The proposed freeze is **2026-12-10 18:00 UTC (Dec 11 00:00 Dhaka)**; open PRs at least a day earlier.

## Read first, in this order
1. `AGENTS.md` and `CLAUDE.md`
2. `docs/plans/CONCEPT.md`, then `docs/plans/PHASE1_PLAN.md`
3. `docs/FRONTEND.md`, then `src/types`, `src/data/demo`, `src/components/ui`, `src/store` (read, do not edit)
4. `memory/WHO_IS_WORKING.md`

## Rules that are not negotiable
- Claim first: edit only your board section, commit `claim: daniel <task-id>`, push to `main`.
- One branch per task: `daniel/<task-id>-<slug>`. PR with check output pasted. The lead merges.
- Hands off: `src/types`, `src/data/demo`, `src/lib/{metrics,session}`, `src/components/{ui,shell,analysis}`, `src/store`, `src/lib/routes.ts`, `next.config.ts`, `scripts/fix-export.mjs`, `src/app/app/error.tsx`, `layout.tsx`, `globals.css`, `package.json`. If a task seems to need them, stop and ask.
- Static frontend only: no `route.ts`, no `"use server"`, no `fetch` to outside services, no new packages.
- Numbers come from `src/lib/metrics`. Never type a metric by hand.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before writing routing code.

## Your tasks, in order
1. **DV-04 Landing** (`src/app/page.tsx`, `src/components/landing`). Headline "Your team's best idea might be the one everyone stopped thinking about." Problem, independent-to-collaborative-to-analysis workflow, features, a static analysis preview, use cases, link to the demo session. No generic hero filler, purple gradients or glass effects. Acceptance: readable at 390 and 1366 px; the demo link works. For the preview, use `<IdeaMap session={demoSession} stage="final" />` (see `docs/FRONTEND.md`) once DV-03 is merged.
2. **DV-05 Dashboard and creation** (`/app`, `/app/new`). Active and recent sessions, team activity, sample analytics, quick demo access. Form: title, problem statement, objective, team size, duration, constraints; saves to the local store. Acceptance: a new session appears and opens with empty states.
3. **DV-06 Workspace** (`/app/session/[id]`). Stage bar; independent stage where others' ideas are hidden and "n of 5 submitted" shows; idea fields title, description, intended user, problem, mechanism, notes; add, edit, merge; search and filters; theme grouping; detail panel with lineage; statuses original, modified, merged, new, parked, underexplored; AI-generated content visibly marked; **Diversity Guard** preview modal before accepting an AI rewrite (mock, from the fixture). Features that wait for the build phase say so.

Later: **DV-10** pitch deck and `docs/claims.md`. Open and read each cited paper before quoting it.

## Check before you push (paste the output in the PR)
```
npm run typecheck && npm run lint && npm test && npm run build
```
All must exit 0. Then look at each page at 390 and 1366 px with the browser console open: no errors.

## If you are behind
Cut: landing polish, team-activity panel, workspace mobile polish. Never cut: independent-submission stage, workspace core.

## How to work with me
Start by summarising what you read and proposing the first step. Build in small tested increments. Before calling anything done, run it and show the output.
