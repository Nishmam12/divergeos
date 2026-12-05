# Phase 1 plan: Round 1 static prototype

## 1. Why
Round 1 needs a deployed, interactive static prototype that shows in 90 seconds what a team lost while converging. The thing that must ship even if all else is cut is the analysis view: idea map with the AI Default Zone, convergence attribution, and the accept-an-intervention recovery. Concept: `CONCEPT.md`.

## 2. Rules that still apply
- **Rule gate:** static frontend only until 2026-12-11 12:00 (assumed Dhaka = 06:00 UTC). See `AGENTS.md`.
- Protected paths (`src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`): lead only.
- Branch + PR; nothing is done without pasted check output.
- **Build cutoff (proposed):** 2026-12-10 18:00 UTC. After that, submission work only.

## 3. Features
| ID | Feature | Closes | Design |
|---|---|---|---|
| DV-01 | Contract data | numbers contradicting ideas | `src/types` as in the spec, plus `IdeaEvolution.source: 'human_edit'\|'ai_rewrite'\|'merge'\|'discussion'\|'intervention'`, 2D map coordinates per idea and stage, and `AiDefaultZone {center, radius, samples[]}`. One fixture in `src/data/demo`. Pure functions in `src/lib/metrics`: normalized entropy (k=1 handled), directions represented, top-cluster share, retention via lineage, gaps, attribution counts, AI-default overlap. |
| DV-02 | Shell and primitives | style drift | Tokens (paper `#F7F5F0`, ink `#16181A`, muted `#5F646B`, green `#4F7A3A` primary, coral `#B4532F` for AI origin), `src/components/ui`, `src/store` (Zustand, in memory plus localStorage for created sessions), all routes as stubs, DemoDataBanner. |
| DV-03 | Analysis | the wow moment | SVG idea map with stage switch (baseline, refined, final, post-intervention) and grey AI zone; comparison tiles; cluster bars; attribution; gaps; "how it's computed" drawer. |
| DV-04..06 | Landing, dashboard, workspace | user journey | See `docs/handover/DANIEL_ROUND1.md`. |
| DV-07..09 | Interventions, report, tests | recovery and evidence | See `docs/handover/AFNAN_ROUND1.md`. |
| DV-14..15 | Review follow-ups | spec gaps and fixes | See `docs/handover/DANIEL_REVIEW.md` and `AFNAN_REVIEW.md`. |
| DV-16 | Kept marks across new versions | preservation controls | Lead; protected path. |

### Fixture numbers (DV-01 asserts these)
Clusters: Discovery & matching (portal, lab map, matching system), Peer pathways (mentoring, shadowing), New project formats (interdisciplinary projects, dataset challenges), Faculty access (office hours).

| Indicator | Baseline | Final | After hero intervention |
|---|---|---|---|
| Cluster sizes | 3/2/2/1 | 4/1 | 4/1/1 |
| Normalized entropy | 0.953 | 0.722 | 0.790 |
| Directions represented | 4/4 | 2/4 | 3/4 |
| Top-cluster share | 37.5% | 80% | 66.7% |
| Original ideas represented | 8/8 | 6/8 | 7/8 |
| AI-default overlap | 25% | 80% | 66.7% |

The timeline also has `explored` (2/2/2/1, 4/4, overlap 14.3%) and `refined` (4/1/2, 3/4, overlap 57.1%).

Lost originals: dataset challenges, shadowing. Mentoring and office hours moved into Discovery & matching by `ai_rewrite`. Hero intervention: revisit shadowing, adding "Cross-department shadowing weeks".

## 4. Contract freeze
The shape is `src/types`, the fixture, the metric function signatures, `src/components/ui` and the store as merged by DV-01 and DV-02, targeted for **2026-12-04 18:00 UTC**. Members start building after that merge. Later fields start optional.

**As built in DV-01:**
- Lineage lives only in `session.evolutions`; ideas have no `parentIdeaIds` or `evolutionHistory`. Use `parentIds` and `ideaHistory` from `@/lib/metrics`.
- Metrics: `analyze(session, stage)`, `attribution`, `participation`, `availableStages`. State changes: pure functions in `@/lib/session`; they take ids and timestamps from the caller.
- Helpers members use: `addIdea`, `updateIdea`, `mergeIdeas`, `refineIdea`, `dropIdea`, `addCluster`, `assignCluster`, `setIdeaStatus`, `setPreserved`, `addComment`, `setParticipationStatus`, `setSessionStage`, `snapshotForStage`, `setInterventionStatus`, `completeIntervention`, `previewGuardChoice`, `applyGuardChoice`, `parkDirection`.
- The timeline only moves forward. "Another exploration round" sets the step back to `exploration`; changes keep landing at the latest point reached.
- DV-02 also needs: a visible "reset demo" control; no server/client mismatch from persisted state (`skipHydration` or gated render); a `test:e2e` script; a current-viewer participant in the store.
- `illustrativeSpread` is hand-written; label it illustrative wherever it is shown.
- The DV-02 store persists only user-created sessions, or replaces a saved demo when the fixture changes, so a stale demo cannot contradict an updated fixture.

The contract must include everything members cannot add themselves:
- **Store actions (Daniel):** create session; add, edit and merge ideas; set idea status; advance stage.
- **Store actions (Afnan):** accept, start, complete and dismiss interventions; completing the hero intervention adds the shadowing idea with its parent lineage; park a direction with a reason.
- **Fixture entries:** Diversity Guard preview data, evolution events for the report timeline, interventions, AI zone samples.
- **Live metrics:** selectors run `src/lib/metrics` over the current store state, so post-intervention numbers are computed, not stored.
- **Test scope (DV-01):** `vitest.config.mts` with `include: ['src/**/*.test.ts']` and the `@` alias. Playwright specs live in `tests/e2e/`.
- **Rendering (DV-02):** decide before writing route stubs. Either fully static (`output: 'export'`, `generateStaticParams` for the demo id, client-side lookup for locally created sessions; every route builds as ○), or keep a dynamic session route and drop the "zero server code" wording.

## 5. Who does what
**Nishmam (lead).** DV-01, 02, 03, 12. Owns the protected paths, `src/components/ui`, `src/components/analysis`, `src/store`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/app/session/[id]/analysis`, `src/app/app/{layout,error}.tsx`, `src/components/shell`, `src/lib/routes.ts`, `next.config.ts`, `scripts/fix-export.mjs`, `package.json` and the lockfile.

**Daniel (RTX 5060).** DV-04, 05, 06, 10. Owns `src/app/page.tsx`, `src/app/app/page.tsx`, `src/app/app/new`, `src/app/app/session/[id]/page.tsx`, `src/components/{landing,dashboard,workspace}`, `docs/deck`, `docs/claims.md`. Blocked on DV-02 (lead).

**Afnan (RTX 2070 Super).** DV-07, 08, 09, 11. Owns `src/app/app/session/[id]/{interventions,report}`, `src/components/{interventions,report}`, `tests/`, `scripts/`, `playwright.config.ts`, `docs/video`. Blocked on DV-02 (lead); DV-09 on DV-03..08.

New dependencies go through the lead, so the lockfile has one editor.

## 6. Ownership exceptions
None.

## 7. Timeline (proposed; deadline unconfirmed)
| Date (UTC) | Nishmam | Daniel | Afnan |
|---|---|---|---|
| Dec 3-4 | DV-01, DV-02 | Setup; read concept | Setup; read concept |
| Dec 5 | DV-03 | DV-04 | DV-07 |
| Dec 6 | DV-03, reviews | DV-05 | DV-07 |
| Dec 7-8 | Reviews, merges | DV-06 | DV-08 |
| Dec 9 | Fixes, deploy | Fixes, DV-10 | DV-09 |
| Dec 10 | Compliance pass, freeze 18:00 | DV-10 | DV-11 |

## 8. Cut order
| Owner | Cut first, in order | Never cut |
|---|---|---|
| Nishmam | map stage animation | AI zone map, attribution |
| Daniel | landing polish, team-activity panel, workspace mobile polish | independent-submission stage, workspace core |
| Afnan | video polish, print styling | intervention accept flow |

## 9. Owner actions (lead)
- [x] Create `Nishmam12/divergeos` (private) and push (2026-12-03).
- [x] Invite members (2026-12-03: Afnan has access; check that Daniel accepted).
- [x] Register (2026-12-05, confirmed by Afnan).
- [ ] Confirm deadline, build-phase time and what Round 1 permits.
- [x] Deploy (2026-12-03: Cloudflare, https://divergeos.nabilishmam3.workers.dev; Vercel was blocked). Publish again after the follow-ups merge.
- [ ] Submit.
