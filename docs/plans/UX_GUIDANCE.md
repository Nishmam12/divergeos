# DV-18: UX guidance before submission

Status: in progress, 2026-12-04 (UTC). Owner: Afnan, acting lead while Nishmam and Daniel travel.

## Why
A first-time user walked the whole app (new session through report, then the demo) and found it hard to tell what to do next and what the screens meant. Observed on 2026-12-04 at 1366×768:

1. Three stage vocabularies at once: the tabs (Workspace, Analysis, Interventions, Report), the step bar (1. Independent thinking … 6. Synthesis) and the analysis timeline (Independent, Explored, AI-refined, Final). Pressing step 4, 5 or 6 changes the step but stays on the workspace.
2. After independent thinking ends, nothing says ideas must be grouped into themes. An ungrouped session's analysis shows "—" for every measure and no way forward.
3. With nothing grouped, "What disappeared" said every idea is "still represented … in its own direction", which is false.
4. Own sessions reach "No interventions yet" with no way to see what interventions are.
5. "Reset demo" sits in the header inside the user's own session.
6. Cards carry five or six actions with overlapping meanings (Keep, Set aside, Parked/Underexplored marks, and "Set aside on purpose" on directions), with no explanation.
7. "Viewing as" is how you play simulated teammates, but nothing says so near the control. A new session defaulted to 5 people.

## Scope (Tier 1: additive, ships before submission)
No existing visible label or accessible name changes: the e2e specs and the recorded DV-11 video depend on them.

- Workspace "Next step" panel: one sentence and at most one action per step and state (write and submit; group into themes; refine; open the analysis, interventions or report).
- Viewing-as hint when writing as a teammate.
- Hover explanations on Keep, Set aside and Move or mark.
- New session defaults to 3 people.
- Analysis with no themes: a "Next step" box linking back to the workspace. With themes: a one-line reading guide.
- "What disappeared" with no themes says there is nothing to compare yet.
- Interventions empty state links to the demo's interventions.
- "Reset demo" hidden inside the user's own sessions.

## Out of scope (Tier 2: build phase)
One stage vocabulary (merge step bar and tabs), "direction" everywhere instead of "theme", fewer card actions, a guided demo tour, Reset demo only on demo pages. Each needs e2e selectors and the video beats updated.

## Acceptance criteria
- Every workspace step shows one "Next step" line with at most one primary action.
- An own session with no themes: the analysis explains how to group and links to the workspace; "What disappeared" no longer claims ideas are represented.
- No existing e2e selector changes; the full e2e suite passes.
- typecheck, lint, unit tests, rule gate and build pass.

## Tests
New e2e specs `tests/e2e/guidance-workspace.spec.ts` and `tests/e2e/guidance-analysis.spec.ts`; full `npm run test:e2e`; screenshots of each screen checked by eye.

## Risks and rollback
More text on screen: each hint is kept to one line. Static frontend only, no new dependencies, nothing in protected paths. Rollback: revert the single DV-18 merge commit.
