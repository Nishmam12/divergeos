# Review of DV-04, DV-05, DV-06 (Opus review gate, 2026-12-03)

**For Daniel.** All three are merged. `git pull` on `main`, then paste the section below the line into Claude Code (repository root).

---

You are working with Daniel. The lead's review gate has finished.
**Verdict: approved and merged. Fix the items below as DV-14 on a new branch `daniel/DV-14-workspace-followups`, before DV-10.** Claim DV-14 on the board first.

What is right (keep it):
- No other person's idea text shows on any screen before independent thinking ends: workspace, analysis, interventions, report and dashboard were checked.
- Later edits and merges add history records, and the earlier versions stay in the lineage.
- Independent thinking cannot be reopened, and ending it names who has not submitted.
- Landing copy quotes no research statistics. Metric figures come from `src/lib/metrics`.

Verified by the lead on the merged tree: `npm ci`, `npm test` 82/82, typecheck, lint, build, rule gate, `npm run test:e2e` 24 passed and 2 skipped; no sideways overflow at 390 px; no console errors; every request stayed on the same host.

Each F needs a test. Run `npm run typecheck && npm run lint && npm test && npm run build && npm run rule-gate` before pushing, then open a PR.

## F1 (should fix, spec): no way to keep an idea or set one aside
The spec asks for preservation controls and for marking ideas preserved or discarded. `setPreserved` and `dropIdea` exist in `src/lib/session`, but nothing in the interface calls them. This was missing from your brief; the omission is the lead's.

Effects: the "Kept on purpose" and "Marked to keep" tags can never appear, and in a session made in the browser "No longer represented" can never list anything.

**Fix:** on `IdeaCard`, after independent thinking only:
- a keep toggle calling `setPreserved`
- a "Set aside" button, with a confirmation, calling `dropIdea` with `{ evolutionId: newId("e"), timestamp: now(), note }`

Editing a kept idea must stay kept: pass `preserved: idea.preserved` in the fields given to `refineIdea`, which otherwise resets it.

**Test:** setting an idea aside adds a `drop` record and the idea is listed as a gap by `analyze`; a kept idea is still kept after an edit.

## F2 (should fix, spec): no way to delete a session
The spec says users control deleting their ideas. The store has `remove(sessionId)` (it refuses the demo), and no screen calls it.

**Fix:** a "Delete" button with a confirmation on each browser-created session in `SessionList`.

**Test:** the demo row has no delete control; deleting another row removes it after a reload.

Deleting a single draft idea needs a new helper in `src/lib/session`, which is lead-owned. Ask the lead if you want it.

## F3 (should fix, correctness): clearing notes does not clear them
During independent thinking, edit an idea that has notes, empty the notes and save. The old notes stay: `parseIdea` omits an empty `notes`, and `updateIdea` merges the patch over the old idea.

**Fix:** in the in-place edit path of `Workspace.save`, send `{ notes: undefined, ...fields }`.

**Test:** the case above, asserting the notes are gone.

## F4 (should fix, honesty of history): saving without changes records a new version
Open Edit after independent thinking and press Save without typing. A `refine` / `human_edit` record is added, so the report shows "Night service → Night service".

**Fix:** if the parsed fields match the idea's current fields, close the form without calling `refineIdea`.

**Test:** an unchanged save adds no evolution.

## F5 (should fix, claims): the dashboard promises more than a new session gets
`SampleAnalytics` says "Your own sessions get the same view once ideas are submitted." They get no map, no AI default zone and no interventions, and direction figures only after ideas are grouped into themes.

**Fix:** "In your own sessions, direction counts appear once ideas are grouped into themes. The map, AI default zone and interventions are demo-only in this prototype."

**Test:** none (copy).
