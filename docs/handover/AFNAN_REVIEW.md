# Review of DV-07, DV-08, DV-09 (Opus review gate, 2026-12-03)

**For Afnan.** All three are merged. `git pull` on `main`, then paste the section below the line into Claude Code (repository root).

---

You are working with Afnan. The lead's review gate has finished.
**Verdict: approved and merged. Fix the items below as DV-15 on a new branch `afnan/DV-15-followups`, before DV-11.** Claim DV-15 on the board first.

What is right (keep it):
- Completing an intervention goes only through `completeIntervention`, and completing it twice adds nothing.
- Participation balance is in join order, with no ranking or score.
- The Playwright suite fails on console errors and runs the judge path at both widths; the rule-gate script has its own planted-violation test.

Verified by the lead on the merged tree: `npm ci`, `npm test` 82/82, typecheck, lint, build, rule gate and its 2 tests, `npm run test:e2e` 24 passed and 2 skipped (the skip is F1).

The lead added `npm run rule-gate`, and fixed the missing legend colours in the printed report (the cause was a missing print rule in the lead's `globals.css`, not your report).

## F1 (should fix): turn the skipped landing test back on
DV-04 is merged. Replace the `test.fixme` in `tests/e2e/judge-path.spec.ts` with a test that opens `/`, follows `getByRole('link', { name: 'Explore the demo', exact: true })` and expects the demo session heading.

**Test:** `npm run test:e2e` reports 0 skipped.

## N1 (nit): report wording
- "Of the 1 ideas at the end" needs a singular form.
- "Ideas at the end (Explored)" reads wrongly while a session is still running; "Ideas now" fits.
- Under "Final concepts", a description without a full stop runs into "Direction:". Put the direction on its own line.

## N2 (nit): interventions card
The kind label is uppercase with letter spacing. Use sentence case.

## N3 (nit): printed report page breaks
On A4 the first page is two thirds blank because the map panel cannot split and does not fit. Smaller maps in print would let it follow the summary.
