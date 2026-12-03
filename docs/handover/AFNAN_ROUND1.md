# Round 1: interventions, report and tests (Afnan)

**For Afnan.** DV-03 (analysis) is merged. `git pull` on `main`, then paste everything below the line into Claude Code (repository root). Finish ONBOARDING.md section 1 first.

---

You are working with Afnan, Member 3 of a 3-person team, on **DivergeOS**. Build the recovery half of the demo: interventions, the final report and the tests. The proposed freeze is **2026-12-10 18:00 UTC (Dec 11 00:00 Dhaka)**; open PRs at least a day earlier.

## Read first, in this order
1. `AGENTS.md` and `CLAUDE.md`
2. `docs/plans/CONCEPT.md`, then `docs/plans/PHASE1_PLAN.md`
3. `docs/FRONTEND.md`, then `src/types`, `src/data/demo`, `src/components/ui`, `src/store` (read, do not edit)
4. `memory/WHO_IS_WORKING.md`

## Rules that are not negotiable
- Claim first: edit only your board section, commit `claim: afnan <task-id>`, push to `main`.
- One branch per task: `afnan/<task-id>-<slug>`. PR with check output pasted. The lead merges.
- Hands off: `src/types`, `src/data/demo`, `src/lib/{metrics,session}`, `src/components/{ui,shell,analysis}`, `src/store`, `src/lib/routes.ts`, `next.config.ts`, `scripts/fix-export.mjs`, `src/app/app/error.tsx`, `layout.tsx`, `globals.css`, `package.json` (ask the lead for new packages or scripts).
- Static frontend only: no `route.ts`, no `"use server"`, no `fetch` to outside services.
- Numbers come from `src/lib/metrics`. Never type a metric by hand.
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before writing routing code.

## Your tasks, in order
1. **DV-07 Interventions** (`/app/session/[id]/interventions`). Each card: why it was chosen, related ideas and clusters, what to explore, activity. Accept, start, complete, dismiss, through the store. Complete an intervention only through `completeIntervention`; `setInterventionStatus(…, 'completed')` skips the result and the stage change. Completing the hero intervention (revisit shadowing) adds "Cross-department shadowing weeks" and directions represented go from 2/4 to 3/4. Offer "start another exploration round". Do not build a second "park a direction" control: the analysis tab already has "Set aside on purpose". Link to it, and show the saved reason if a related direction is parked (`session.parkedDirections`). Sessions created in the browser have no interventions, so show an empty state. **Check yourself:** after completing the hero intervention, the analysis tab shows 3 of 4 starting directions and "Brought back: 1" in the Interventions row.
2. **DV-08 Report** (`/app/session/[id]/report`). Summary, original vs final landscape, diversity comparison, evolution timeline, preserved originals, underexplored ideas, AI contribution overview, interventions, final concepts. Export with `window.print()` and print CSS. Informed convergence: read `session.parkedDirections` (set on the analysis tab) and show only directions with no current ideas. Also show participation balance: original ideas per person from `participation(session)`, with no ranking or score. You may import (not edit) `IdeaMap` and `WhatChanged` / `WhatDisappeared` from `@/components/analysis/`; two `IdeaMap`s with `stage="baseline"` and `stage="final"` make the original-vs-final view. `directionChanges(session, stage)` in `@/lib/metrics` lists each move, drop and revival. For print styling use Tailwind `print:` classes and `no-print`; ask the lead if you need a change in `globals.css`.
3. **DV-09 Tests** (specs in `tests/e2e/`; `scripts/`, `playwright.config.ts`). Playwright (`npm run test:e2e`; press "reset demo" first): every route plus the judge path (landing, demo, map, lost ideas, accept intervention, report) at 390 and 1366 px, failing on console errors. In `playwright.config.ts` set `testDir: 'tests/e2e'` (otherwise it picks up the Vitest files) and a `webServer` running `npm run build && npm start`. A rule-gate script (skip `scripts/fix-export.mjs`) that fails on `route.ts`, `"use server"`, external `fetch`, or Supabase/AI/embedding packages.

Later: **DV-11** 90-second demo video of the judge path. For the map, scroll until the stage buttons are at the top of the screen, so the office-hours line into the AI zone is in frame on a 768 px high display.

## Check before you push (paste the output in the PR)
```
npm run typecheck && npm run lint && npm test && npm run build
```
All must exit 0. Then look at each page at 390 and 1366 px with the browser console open: no errors.

## If you are behind
Cut: video polish, print styling. Never cut: the intervention accept flow.

## How to work with me
Start by summarising what you read and proposing the first step. Build in small tested increments. Before calling anything done, run it and show the output.
