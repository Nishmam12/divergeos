# Design v2 Implementation Plan (DV-17)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the first design with threads (landing, analysis) and a green desk (workspace), add "bring back", and publish once.

**Architecture:** Restyle through the existing tokens and `components/ui` first, so every screen stays usable between tasks. New logic is pure and tested (`session`, `threads/layout`, desk and drop rules); components only draw it and call existing operations.

**Tech stack:** Next.js 16.5 static export, React 19.3, Tailwind v4, Zustand, Vitest, Playwright. No new packages.

**Spec:** [DESIGN_V2.md](DESIGN_V2.md) (approved 2026-12-03). Read both.

## Global constraints
- Round 1 rule gate: static frontend only. No `package.json` change.
- No change to `src/types`, `src/data/demo`, `src/lib/metrics`. `src/lib/session` changes only in Task 2. If anything else seems to need it, stop and ask the lead.
- Read `node_modules/next/dist/docs/app/` before writing Next code (this version differs).
- Every role and name used in `tests/e2e/*.spec.ts` stays, as do `Keep <title>` and `Set aside <title>`. Playwright matches names as substrings: no second region whose name contains "Ideas", and no second text "Starting directions represented" on Analysis.
- `judge-path` finds "What disappeared" and each intervention card by `section` plus heading: they stay `<section>`s, never inside another `<section>`. On the landing page "Start a session" and "Open the full analysis" each appear once.
- Idea text is untrusted: render as React text. Never port `innerHTML` from the mockups.
- Colours: white `#ffffff`, ink `#101114`, muted `#4c5058`, wash `#f3f4f6`, rule `#c9ccd2`, desk `#2d4740`, tray `#21352f`, desk line `#8fb0a5`, clusters `#2a78d6 #eb6834 #1baf7a #4a3aa7`. No text on a cluster colour.
- Font: Schibsted Grotesk only, via `next/font/google`. Sizes 14, 16, 20, 26, 40, 56.
- Corners 3 to 6 px; no shadows except under a held card. No fade-in on scroll, no hover lift. Respect reduced motion.
- No per-person scores. Analysis views keep the demo-data banner near the top.

## Review focus
1. A browser-made session (no themes, no map positions, one idea): threads and desk still make sense. (Tasks 3, 5)
2. Bring back at the same stage as the set-aside: the thread must show it was set aside and returned, not look unbroken. (Task 3)
3. A column emptied by search must not say the direction is empty. (Task 5)
4. A long title with no spaces at 390 px: no sideways scroll. (Tasks 5, 7)
5. Swiping on a phone scrolls the page; only the card's strip drags. (Task 6)

## Every task
- Branch `nishmam/DV-17-<n>-<slug>` from fresh `main`. End with `gh pr create` (check output in the body), then `gh pr merge --merge`, so each task stays one merge commit that can be reverted. "Merge" below means this. Members don't edit `src` meanwhile.
- Checks, from PowerShell, with nothing already serving port 3000 and `$env:CI='1'`, `$env:PLAYWRIGHT_BROWSERS_PATH='G:\dev-cache\ms-playwright'`: `cmd /c "npm run typecheck"`, `lint`, `test`, `build`, `rule-gate`, `test:e2e`. All must pass; keep the output.
- UI tasks: screenshot the changed screens at 1366 and 390 px and **look at them** before merging. Scripts go in the session scratchpad.
- Commits end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- First, merge `nishmam/DV-17-design` (these two documents) into `main` the same way.

---

### Task 1: Type, colour, shared pieces, shell

**Files:** `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/{index.tsx,dialog.tsx}`, `src/components/shell/{AppHeader,SessionFrame}.tsx`, every file using `font-serif`. Test: `src/components/ui/tokens.test.ts`.

**Produces:** colour utilities `wash`, `rule`, `desk`, `tray`, `desk-line`, `desk-ink` (`#f3f6f2`, text on the desk). Old names keep working with new values: `paper` white, `surface` white, `ink`, `muted`, `line` = rule, `accent` ink, `accent-soft` wash, `coral` `#a32d1f` (errors only), `coral-soft` wash. `Tag` gains `tone="ai"` (ink fill, white text), used by `OriginTag` for both AI origins. Exports of `ui/index.tsx` keep their names and props.

- [ ] Write `tokens.test.ts`: read `globals.css`, parse `--color-*`, assert contrast ≥ 4.5 for ink/white, muted/white, muted/wash, coral/white, white/ink, white/tray, desk-ink/desk; ≥ 3 for desk-line/desk.
- [ ] Run `npm test`: the new test fails (no `wash`, `desk`).
- [ ] Set tokens; swap Geist and Source Serif for `Schibsted_Grotesk`; headings weight 800 (h1) and 700; remove `--font-serif` and its uses.
- [ ] Buttons: 2 px ink border, primary ink fill. Focus: 2 px ink outline, offset 2; white inside `.on-desk`. `Panel`: no card box by default, a 2 px ink top rule. Header: heavy ink rule. Print stays white.
- [ ] Checks and screenshots of all routes (nothing should be unreadable, even where not yet redesigned). Merge.

### Task 2: Bring back (protected path)

**Files:** `src/lib/session/index.ts`, `src/lib/session/session.test.ts`, `src/components/report/ReportView.tsx` (timeline line), `src/components/analysis/Changes.tsx`, `src/components/workspace/IdeaDetail.tsx` (history wording).

**Produces:**
- `setAsideIdeas(session: ThinkingSession): Idea[]`: ideas that are the source of a `drop` record and of no record with a result, in session order.
- `bringBack(session: ThinkingSession, ideaId: string, input: { id: string; evolutionId: string; timestamp: string }): ThinkingSession`: returns the same object when refused (not in `setAsideIdeas`, or `input.id` taken).

- [ ] Add the failing tests:

```ts
describe('bring back', () => {
  const ids = { id: 'i-back', evolutionId: 'e-back', timestamp: '2026-01-12T12:00:00Z' };

  it('lists the demo ideas that were set aside', () => {
    expect(setAsideIdeas(demo).map((i) => i.id)).toEqual(['i-shadowing', 'i-datasets']);
  });

  it('closes the gap and raises retention through lineage', () => {
    const after = analyze(bringBack(demo, 'i-shadowing', ids), 'final');
    expect(after.gapIdeaIds).toEqual(['i-datasets']);
    expect(after.retention?.retained).toBe(7);
    expect(after.directions?.represented).toBe(3);
  });

  it('adds a new copy and keeps the history', () => {
    const next = bringBack(demo, 'i-shadowing', ids);
    const old = demo.ideas.find((i) => i.id === 'i-shadowing')!;
    const copy = next.ideas.find((i) => i.id === 'i-back')!;
    expect(copy).toMatchObject({
      title: old.title, description: old.description, clusterId: 'c-peer', position: old.position,
      originType: old.originType, originParticipantId: old.originParticipantId,
      status: 'new', preserved: false, introducedAt: 'final',
    });
    expect(copy.retiredAt).toBeUndefined();
    expect(next.evolutions.at(-1)).toMatchObject({
      changeType: 'revive', source: 'discussion', sourceIdeaIds: ['i-shadowing'], resultingIdeaId: 'i-back', stage: 'final',
    });
    expect(next.evolutions.filter((e) => e.changeType === 'drop')).toHaveLength(2);
  });

  it('refuses a second time, a merged idea, an active idea, an unknown id and a taken id', () => {
    const once = bringBack(demo, 'i-shadowing', ids);
    expect(bringBack(once, 'i-shadowing', { ...ids, id: 'i-two', evolutionId: 'e-two' })).toBe(once);
    for (const id of ['i-portal', 'i-collab-platform', 'nope']) expect(bringBack(demo, id, ids)).toBe(demo);
    expect(bringBack(demo, 'i-datasets', { ...ids, id: 'i-portal' })).toBe(demo);
  });

  it('can be set aside again, and then the copy is the one offered', () => {
    const again = dropIdea(bringBack(demo, 'i-shadowing', ids), 'i-back', change('again'));
    expect(setAsideIdeas(again).map((i) => i.id)).toEqual(['i-datasets', 'i-back']);
  });

  it('works either side of the intervention', () => {
    const after = completeIntervention(demo, HERO_INTERVENTION_ID);
    expect(setAsideIdeas(after).map((i) => i.id)).toEqual(['i-datasets']);
    const both = completeIntervention(bringBack(demo, 'i-shadowing', ids), HERO_INTERVENTION_ID);
    expect(both.ideas.map((i) => i.id)).toEqual(expect.arrayContaining(['i-back', 'i-shadowweeks']));
  });
});
```

- [ ] Run: fails, `bringBack` not defined.
- [ ] Implement with `applyEvolution`, `changeStage`, and note `Brought back by the team.` Delete `retiredAt` from the copy.
- [ ] Run: passes. **If the gap or retention test fails, stop: a metrics change is the lead's decision.**
- [ ] History wording: where a `revive` result has the same title as its source, show "<title> brought back" (report timeline, "What changed", idea history), not the title twice.
- [ ] **Opus review of the diff (advisor)**, then checks and merge. Record the review in the commit message.

### Task 3: Threads layout and Analysis

**Files:** create `src/components/threads/{layout.ts,layout.test.ts,Threads.tsx}`; modify `src/components/analysis/AnalysisView.tsx`.

**Produces:**

```ts
export interface ThreadPoint { ideaId: string; band: number; ai: boolean } // ai: originType !== 'human'
export interface Thread {
  key: string;                 // `${rootId}:${firstIdeaOfThisLine}`
  rootId: string;
  number: number;              // ideaNumber(session, rootId), same as the map
  label: string;               // the number; a root's second line gets "5b". Shown on phones
  clusterId?: string;          // the root's theme: sets the colour
  points: (ThreadPoint | null)[];  // one per stage; null = nothing living
  stoppedAt?: SnapshotStage;
  returnedAt?: SnapshotStage;
  sentence: string;
}
export interface ThreadsModel { stages: SnapshotStage[]; bands: { clusterId?: string; name: string }[]; threads: Thread[] }
export function threadsModel(session: ThinkingSession): ThreadsModel
export function Threads(props: { session: ThinkingSession; stage: SnapshotStage; onSelect?: (ideaId: string) => void })
```

Rules the types don't decide:
- Roots: baseline ideas, then later ideas with no parent. Stages: `availableStages`. A point's band is the theme of the idea living at that stage; bands are every theme, then "Not grouped" if used. Any count shown comes from `analyze`.
- At each stage, living = ideas in `[root, ...descendantIds]` that `isActive`. The line keeps to the one descended from (or equal to) its previous point, else the first in session order. Each extra living one gets its own line, with `null` before it appears.
- `returnedAt` comes from the records, not from gaps: the stage of a `revive` record whose result is in this root's lineage.
- Nulls before the first living point mean "not yet". `stoppedAt` is set only when nothing is living at the last stage: the first stage after the last living point.
- A line that is never living (added and set aside at the same stage): all points null, `stoppedAt` = the root's `retiredAt`, and a bar is drawn in that column in the root's band.
- Sentences, with `<n>. "<root title>"` first: `is still as it was written.` / `became "<title>".` / `was merged into "<title>".` (another root's line holds the same idea) / `stops at <stage>. Not represented is not the same as rejected.` / `was set aside and brought back at <stage>.` (same title) / `was brought back as "<title>" at <stage>.` / `was added and set aside at <stage>.` / `was set aside, brought back and set aside again at <stage>.` (`returnedAt` equals `stoppedAt`). A stopped line's sentence ends "Not represented is not the same as rejected."

- [ ] Write `layout.test.ts` and see it fail:
  - demo: stages `baseline, explored, refined, final`; 8 threads; 4 bands, no "Not grouped";
  - `i-shadowing`: `points[3]` null, `stoppedAt: 'final'`, sentence contains "not the same as rejected";
  - `i-portal` and `i-matching`: both end on `i-collab-platform`;
  - `i-mentoring`: band 1 at baseline, band 0 and `ai: true` at refined;
  - after `completeIntervention`: 5 stages; shadowing `returnedAt: 'post_intervention'`, last point `i-shadowweeks`, band 1;
  - after `bringBack` of shadowing: `returnedAt: 'final'`, `stoppedAt` undefined, sentence contains "brought back" (review focus 2);
  - `bringBack` then `completeIntervention`: 9 threads, unique keys;
  - new session, one idea without theme: one band "Not grouped", one thread; no ideas: no threads;
  - three ideas merged: three lines share the final `ideaId`;
  - new session, idea added at `explored` and set aside at once: `points` all null, `stoppedAt: 'explored'`, sentence "added and set aside";
  - demo, `bringBack` then set the copy aside: `returnedAt` and `stoppedAt` both `'final'`, sentence "set aside again";
  - the 9-thread case has unique labels.
- [ ] Implement `layout.ts`; tests pass.
- [ ] `Threads.tsx`: SVG with 7 px lines on `wash` bands, circle = human, ink square = AI, bar = stopped, dashed segment into `returnedAt`. Columns after `stage` are not drawn. Hover, focus and tap trace one line (others at 0.12 opacity) and show "Started as" and "Became" below. Each line is keyboard reachable and named by its sentence; the sentences also form a screen-reader list. Under 700 px show numbers, with names listed below. Line drawing animates only without reduced motion.
- [ ] Analysis order: banner, headline, stage control, panel "Where each starting idea went" (`Threads`), Directions with idea map, figures, change lists. The one `stage` state drives both. Existing "Nothing to analyse yet" stays.
- [ ] Checks (judge path unchanged), screenshots including a browser-made session, merge.

### Task 4: Landing

**Files:** create `src/components/landing/ThreadsHero.tsx`; delete `AnalysisPreview.tsx`; modify `src/app/page.tsx`, `src/components/landing/Sections.tsx`.

**Consumes:** `Threads`, `analyze(demoSession, …)`.

- [ ] Hero: `h1` "Eight ideas went in. Where did they go?" (fixed copy about the demo), "Think together. Don't think alike.", "Explore the demo", "Start a session", demo-data banner, stage buttons, "Play the session" (1.8 s a step, "Stop" while playing), `Threads`, "Open the full analysis", and the prototype sentence. Every other count comes from `analyze`.
- [ ] Restyle the other sections; the three headings and the footer's illustrative-data line stay. No three-identical-cards row.
- [ ] Checks, screenshots, merge. **Checkpoint: Tasks 1 to 4 merged by 2026-12-05 00:00 UTC, else start cutting.**

### Task 5: Workspace desk and tray

**Files:** create `src/components/workspace/{Desk.tsx,Tray.tsx}`; modify `Workspace.tsx`, `IdeaCard.tsx`, `rules.ts`, `rules.test.ts`. Test: `tests/e2e/workspace.spec.ts` (new).

**Consumes:** `setAsideIdeas`, `bringBack`.
**Produces:** `deskColumns(session: ThinkingSession, shown: Idea[]): { clusterId?: string; name: string; ideas: Idea[]; total: number; startedWith: number }[]`. Every theme in session order, then "Not grouped" if it has active ideas. `total` counts ideas active at `session.snapshotStage`, ignoring the filter; `startedWith` counts baseline ideas of that theme.

- [ ] Failing tests in `rules.test.ts`: demo gives 4 columns even where empty, with `total` `[4, 0, 1, 0]` and `startedWith` `[3, 2, 2, 1]`; `shown = []` leaves each `total` unchanged (review focus 3); a session with no themes gives one "Not grouped" column.
- [ ] Implement; pass.
- [ ] Failing browser test (both widths), on the demo after "Reset demo": the "Set aside" region lists both set-aside titles and region "Ideas" does not contain "Research shadowing programme"; "Bring back Research shadowing programme" moves it into region "Ideas" and the heading count rises by one; "Keep <title>" disables "Set aside <title>"; unkeep, set aside, and it appears in the tray; reload keeps both changes.
- [ ] Desk: white toolbar (session step, "Viewing as", "Add an idea", "New theme", "Merge selected (N)", search and filters, mock notes) over a desk-coloured area with `.on-desk`. Column header: a white tab with the cluster colour bar and "<name> (n)". `total === 0`: "Nothing here now. This direction started with N." `total > 0` and none shown: "No matches here." Columns wrap after four; one column on phones. In print the area is white.
- [ ] Card: 24 px colour strip without text, title, origin, status, "Kept on purpose", author, two-line description, merge checkbox; Details, Edit, Keep, Set aside, "Preview an AI rewrite"; a "Move or mark <title>" disclosure holding the selects "Theme for <title>" and "Mark <title>". `break-words` everywhere.
- [ ] Tray: its own section after the Ideas section, not inside it, `aria-label="Set aside"`, heading "Set aside (N)", each with "Bring back <title>"; the reason recorded in the drop shows under the title.
- [ ] Independent thinking: submit panel, then one column of the viewer's ideas. No tray, theme or merge controls.
- [ ] Checks; screenshots of demo, independent stage, empty session, 390 px with a 120-character unbroken title. Merge.

### Task 6: Dragging

**Files:** create `src/components/workspace/{drag.ts,drag.test.ts,useCardDrag.ts}`; modify `Desk.tsx`, `Tray.tsx`, `IdeaCard.tsx`, `Workspace.tsx`, `tests/e2e/workspace.spec.ts`.

**Produces:**

```ts
export type DropTarget = { kind: 'column'; clusterId?: string } | { kind: 'card'; ideaId: string } | { kind: 'tray' };
export type DropAction =
  | { kind: 'none' } | { kind: 'move'; clusterId: string | undefined } | { kind: 'merge'; ids: [string, string] }
  | { kind: 'set_aside' } | { kind: 'refused'; reason: string };
export function dropAction(session: ThinkingSession, draggedId: string, target: DropTarget): DropAction
```

- [ ] Failing tests: own column and own card → `none`; other column → `move`; "Not grouped" → `move` with `undefined`; other active card → `merge` `[target, dragged]`; inactive or unknown id → `none`; tray → `set_aside`; tray with a kept idea → `refused`, "Stop keeping this idea first."
- [ ] Implement; pass.
- [ ] `useCardDrag`: pointer events on the strip only, `touch-action: none` there and nowhere else (review focus 5); starts after 6 px; Escape and `pointercancel` cancel; scrolls within 80 px of an edge; card wins over column when both are under the pointer. While held: 2 degree tilt, scale 1.03, hard offset shadow; a "Drop here to set aside" bar docks at the bottom.
- [ ] Actions reuse the page's own: `move` → `assignCluster`; `merge` → select exactly those two and open the merge form; `set_aside` → the confirmation dialog; `refused` → the notice line. Never write `position`. Off during independent thinking and for a viewer who cannot edit.
- [ ] Browser tests (desktop project only): each of the three drops, plus the kept refusal.
- [ ] Touch emulation by script: swiping a card body scrolls; dragging the strip moves it. Checks, merge.

### Task 7: Remaining screens

**Files:** `src/components/interventions/InterventionsView.tsx`, `report/ReportView.tsx`, `dashboard/*.tsx`, `workspace/{IdeaForm,ThemeForm,IdeaDetail,GuardModal}.tsx`, `analysis/{Directions,Changes,Method,IdeaMap}.tsx`, `src/app/{not-found.tsx,app/error.tsx,app/page.tsx,app/new/page.tsx}`.

- [ ] Restyle only: same content, controls and names. Replace boxed card grids with ruled lists and tables.
- [ ] Print the report to A4 PDF and read every page.
- [ ] Every route at 390 and 1366 px: no sideways scroll (`scrollWidth <= innerWidth`). Checks, merge.

### Task 8: Check, publish, release

- [ ] Full checks from a clean `npm ci`. Keyboard-only pass of the judge path, set aside and bring back; reduced-motion pass.
- [ ] **Opus review of the whole change** (`design-v1..main`).
- [ ] Publish per `docs/DEPLOY.md`, from the folder outside the repository. Check the live site: routes, judge path, bring back, no console errors, requests only to its own host.
- [ ] Update `memory/` (TASK_BOARD, CURRENT_STATE, CHANGELOG, NEXT_ACTIONS, WHO_IS_WORKING): DV-17 done, DV-11 hold released, real-phone check listed as not done unless someone did it.

## If late
Cut in this order: drag to merge; all dragging (Task 6); "Play the session"; report restyle. Never: threads on Analysis and landing, desk columns, bring back.
