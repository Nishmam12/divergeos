# DV-28: protected-path findings for the lead

From Afnan's audit, 2026-12-05, on `main` at 39dedc9. These fixes are in `src/lib/**`, so they need the lead's review and an Opus review. None is fixed in DV-28. Each was reproduced by calling the real functions in a scratch test (not committed).

## 1. A stale "set aside on purpose" reason reattaches to a later loss
- Where: `parkDirection` keeps its entry after the direction is revived. `informedConvergence` (`src/components/report/model.ts:49`) and `Directions.tsx:65` read it again later.
- Repro (demo data): park "Peer pathways" with a reason, complete the shadowing intervention (adds `i-shadowweeks` to `c-peer`), then set that idea aside. The report shows the old reason as a deliberate choice about the new loss.
- Suggested fix: when an active idea enters a parked cluster (add, revive, completed intervention, move), drop that cluster's `parkedDirections` entry, in `src/lib/session`.

## 2. A human edit after independent thinking removes the author
- Where: `src/lib/session/index.ts:180`, `derive` sets `originParticipantId: null` for refines as well as merges.
- Repro: edit your own idea during exploration; the new version has no author, so the name disappears from the card.
- Suggested fix: keep `first.originParticipantId` when `changeType === 'refine'` and the source is `human_edit`.

## 3. Originals edited before grouping drop out of direction coverage
- Where: `directionCoverage` (`src/lib/metrics/index.ts:80`) reads `clusterId` from the retired originals, but only active ideas get cards to group.
- Repro: two ideas, move to exploration, edit both, then group the new versions. Coverage is `null` ("no ideas are grouped"); if only some are edited, their directions are left out silently.
- This is a design choice: (a) ask for grouping before ideas can be edited, merged or set aside; (b) copy a theme assigned to a version back to its retired originals; or (c) compute the baseline through lineage.
