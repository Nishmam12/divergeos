# Design v2: threads and a desk (DV-17)

**Status:** APPROVED by the lead and published 2026-12-03. Written on Sonnet; Opus review through the advisor.
**Restore point:** tag `design-v1` (how to go back: `docs/DEPLOY.md`).

## Why
The first design reads as a template (cream page, serif headlines, terracotta accent, stacked rounded cards) and the workspace is a stack of forms. The new one should look made by people, respond to the hand, and show the product's one idea: ideas that start apart, drift together, and sometimes disappear.

**Not goals:** new product features beyond "bring back"; dark mode; a free-form canvas; a rewrite of the logic.

**It has failed if:** a screen loses something it can do today; a control works only by dragging; mock data stops being labelled; a person gets scored or ranked.

## Approaches considered
| | Approach | Trade-off |
|---|---|---|
| A | Threads: each starting idea is a line through the stages | Tells the story in one picture; needs a computed layout |
| B | Survey chart: ideas drift over a contour map | Striking, but only the demo has map positions |
| C | Working desk: cards moved by hand | Tactile; on its own it explains little |
| **A + C** | Threads for the story, a desk for the work | **Chosen by the lead, with the green desk and "bring back"** |

Mockup the lead chose from (throwaway, not in the repo): A's lines, type and four columns; C's pick-up cards, tray and green surface.

## Look
- **Type:** Schibsted Grotesk only, through `next/font`. 800 for headlines, 600 for labels. Sizes 14, 16, 20, 26, 40, 56.
- **Colour:** white `#ffffff`, ink `#101114`, muted `#4c5058`, wash `#f3f4f6`, rule `#c9ccd2`. Desk `#2d4740`, tray `#21352f`, desk line `#8fb0a5`. Cluster colours unchanged (already checked for colour blindness).
- **Colour rules:** text is never set on a cluster colour. On the desk, cluster colour only appears against white (cards, and a white header tab on each column), because green and purple vanish into the desk.
- **Shape:** 2 px ink borders, 3 to 6 px corners. No shadows except a hard offset one under a held card.
- **Origin:** "AI-assisted" is an ink label with words; a square node on a thread. Never colour alone.
- **Motion:** lines draw as the stage changes; a held card tilts. Nothing fades in on scroll, nothing lifts on hover. Both respect reduced motion.
- **Print:** white; the desk colour never prints.
- **Focus:** a visible ring, ink on white and white on the desk. Not blue: blue means "Discovery".

## Screens
**Header and session frame.** Same links and "Reset demo", ink on white with a heavy rule underneath.

**Landing.** Headline "Eight ideas went in. Where did they go?", the tagline, then the demo's threads with the stage buttons and "Play the session". Tracing a line shows two cards: what it started as and what it became. "Explore the demo", "Start a session", "Open the full analysis", the three section headings and the demo-data label all stay.

**Analysis.** Demo-data banner, headline, stage control, **threads**, then Directions, the **idea map with the AI default zone**, the figures and the change lists as now, restyled. One stage control drives threads and map.

**Workspace.** A white toolbar (session step, "Viewing as", "Add an idea", "New theme", "Merge selected (N)", search and filters, notes about what is mock) above a green desk.
- One column per theme, plus "Not grouped" when it has ideas. An emptied theme stays and says how many ideas it started with. More than four themes wrap to a second row.
- Card: coloured strip (the drag handle), title, origin, status, "Kept on purpose", author, two lines of description, merge checkbox. Actions: Details, Edit, Keep, Set aside, "Preview an AI rewrite" where it exists. "Move or mark" opens the Theme and Mark selects (no existing test uses them).
- Tray under the columns: set-aside ideas, each with **"Bring back"**.
- Independent thinking: one column with only the viewer's ideas, the submit panel above it. No tray, no dragging, nothing hidden shown.

**Dragging** (pointer events; an extra, never the only way):
| Drop on | Result | Same thing without dragging |
|---|---|---|
| Another column | `assignCluster` | Theme select |
| Another card | Opens the existing merge form for the two | Checkboxes, then "Merge selected" |
| Tray (a bar docked to the screen's bottom edge while holding) | Opens the existing set-aside confirmation; a kept idea is refused with the reason | "Set aside" button |

Escape cancels. The page scrolls when the card nears an edge. Never writes `position`. Only offered where the matching button is offered.

**Sessions, new session, interventions, report, dialogs, 404, error.** Restyle only; same content and controls.

## Bring back (protected path: `src/lib/session`)
`bringBack(session, ideaId, { id, evolutionId, timestamp })`:
- Allowed only for an idea that was set aside and has nothing descended from it (not already brought back or revived).
- History is added to, never erased: the `drop` record stays, and a `revive` record (source `discussion`) creates a new copy with the same text, origin, author, theme and map position.
- The copy's status is "new", as the code already treats any revival, and it is not marked "Kept on purpose". Old "parked" or "underexplored" marks are not carried; they can be set again. Comments stay on the original.
- So the analysis stops listing it as a gap, "What changed" counts it as brought back, and the report timeline says "Brought back" instead of showing the same title twice.
- The demo starts with two set-aside ideas (shadowing, open dataset challenges), so a judge sees this without setting anything up.
- Order with the "Revisit research shadowing" intervention: if the intervention is completed first, shadowing is already revived and leaves the tray. If it is brought back first, the intervention can still be completed and adds its own new idea.
- The existing figures follow lineage, so no metrics change is expected. The first test asserts that the gap closes and retention rises. If it fails, stop and ask the lead before touching `src/lib/metrics`.

## Threads layout
A pure function in `src/components/threads/` (`session` in, geometry and sentences out), tested on its own, reading only ideas, evolutions and themes.
- A column per stage reached. A band per theme, plus "Not grouped".
- A line per starting idea, and per idea added later with no parent. Colour is the starting theme.
- A line moves band when its living version does; merged lines run together; a line with nothing living ends in a bar; a revival continues it as a dashed segment. A second descendant starts its own line.
- Counts come from `src/lib/metrics`.
- Text version: one sentence per line, readable without the picture.
- Under 700 px, names become numbers; tap or tab to read.
- Works for browser-made sessions too.

## Constraints
- Round 1 rule gate. No new packages. No change to `src/types`, `src/data/demo`, `src/lib/metrics`.
- Every role and name used in `tests/e2e/*.spec.ts` stays, as do `Keep <title>` and `Set aside <title>`.
- Analysis views keep the demo-data banner near the top. No per-person scores.

## Build order
Each is a branch and a `--no-ff` merge, so any can be reverted. The live site is updated **once**, after all of them.
1. Type, colour, shared pieces, header and session frame.
2. Bring back, with tests and an Opus review.
3. Threads layout and Analysis.
4. Landing.
5. Workspace desk, tray, then dragging.
6. Interventions, report, sessions, forms.
7. Checks, publish, then release the video hold (DV-11).

**Checkpoint:** if steps 1 to 4 are not merged by **2026-12-05 00:00 UTC** (06:00 Dhaka), start cutting.

**If late (target: published 2026-12-06), cut in this order:** drag-to-merge; all dragging (columns and selects remain); "Play the session"; report restyle. **Never cut:** threads on Analysis and landing, the desk columns, bring back.

## Done means
- typecheck, lint, unit tests, build, rule gate, existing browser tests: pass.
- New tests: threads layout, bring back, keep and set aside and bring back in a browser, each drag target and a kept idea refused.
- Checked at 390 and 1366 px, with the keyboard only, with reduced motion, and by touch emulation. A real phone check is the team's, and is listed if not done.
- Text contrast at least 4.5:1, controls and lines at least 3:1 or labelled in text.
- Report printed to A4 and read.
- Live site checked after publishing.

## Left to the builder
Exact spacing, column widths, line curves, and the wording of empty states.
