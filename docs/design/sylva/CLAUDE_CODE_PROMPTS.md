# Claude Code prompts: Sylva port, phase by phase

Paste one prompt per Claude Code session, opened in `G:\aethermind ccomp\divergeos`. Each prompt is self-contained: it names its model, the files it may touch and when to stop. Background for every prompt: `docs/design/sylva/IMPLEMENTATION_GUIDE.md`, which Phase 0 copies into the repo.

**Order:** 0 → 1 → 2 → 3 → 4 → 5 → 7. Phase 6 (hero) is optional, and Phase 8 (3D) is for after the rule gate. Each phase is one branch and one PR, and the site stays coherent after any of them. Stop whenever the deadline (2026-12-11 06:00 UTC) gets close.

**Models:** start each phase in **Opus plan mode** (`/model opus`, then Shift+Tab to plan), approve the plan, then switch to **Sonnet** (`/model sonnet`) to execute. Use the advisor before declaring done.

**Task ID:** the board ends at DV-21, so these prompts use **DV-22**. Change it if someone has taken that number.

---

## Phase 0: set up, claim, ADR, reference files (Sonnet, ~15 min)

```
/team-workflow start

Task: DV-22 "Sylva design language". Phase 0 only: setup, no UI changes.

1. git pull. Read memory/WHO_IS_WORKING.md, INDEX.md, CURRENT_STATE.md, TASK_BOARD.md. Confirm who I am from `git config user.name` against the roster. If anyone has claimed src/app/**, src/components/** or docs/design/**, stop and tell me.
2. Claim DV-22 in my section of WHO_IS_WORKING.md (paths: src/app/globals.css, src/app/layout.tsx, src/app/fonts/**, src/components/**, tests/e2e/dark-mode.spec.ts, docs/design/sylva/**, docs/plans/SYLVA.md). Commit and push the claim alone to main, as the workflow allows.
3. Create branch <member>/DV-22-sylva-tokens from main.
4. Copy the reference set from my machine into the repo:
   - G:\aethermind ccomp\sylva-preview\docs\IMPLEMENTATION_GUIDE.md  -> docs/design/sylva/IMPLEMENTATION_GUIDE.md
   - G:\aethermind ccomp\sylva-preview\docs\CLAUDE_CODE_PROMPTS.md   -> docs/design/sylva/CLAUDE_CODE_PROMPTS.md
   - G:\aethermind ccomp\sylva-preview\docs\tokens.json             -> docs/design/sylva/tokens.json
   - G:\aethermind ccomp\sylva-preview\assets\components.css        -> docs/design/sylva/reference/components.css
   - G:\aethermind ccomp\sylva-preview\assets\pages.css             -> docs/design/sylva/reference/pages.css
   - G:\aethermind ccomp\sylva-preview\*.html                       -> docs/design/sylva/reference/ (all 7 pages)
   - G:\aethermind ccomp\sylva-preview\assets\app.js, tokens.css, divergeos-mark-sylva.svg -> docs/design/sylva/reference/assets/
   - G:\aethermind ccomp\sylva-preview\assets\lexend-latin.woff2    -> docs/design/sylva/reference/assets/ AND src/app/fonts/lexend-latin.woff2
   The reference pages are documentation, not app code: make sure nothing under docs/ is imported or built.
5. Write memory/decisions/ADR-0004-sylva-design-language.md, status PROPOSED: supersedes the Design v2 look (docs/plans/DESIGN_V2.md) but keeps its screens, threads, desk and "Bring back". Record: Paper = :root (and print), Sylva = :root.dark and the default on screen, Lexend via next/font/local, no new packages, labels frozen. Add it to DECISION_REGISTER.md.
6. Write docs/plans/SYLVA.md: the phase list from CLAUDE_CODE_PROMPTS.md with scope, acceptance, tests, risks and rollback (tag design-v2 before the first merge).
7. Add a DV-22 row to TASK_BOARD.md (IN PROGRESS). Commit, push the branch, open a draft PR to main titled "DV-22 Sylva: phase 0 (ADR, plan, reference)".
Stop after the draft PR. Don't touch src/ except the font file.
```

---

## Phase 1: tokens, theme default, font (Opus plan → Sonnet, ~45 min)

```
Task DV-22, phase 1: tokens, theme default and font. Branch: continue <member>/DV-22-sylva-tokens (or a new <member>/DV-22-sylva-1 from main if phase 0 is merged).

Read first: docs/design/sylva/IMPLEMENTATION_GUIDE.md sections 1-3. Then read node_modules/next/dist/docs on next/font/local before editing layout.tsx (AGENTS.md says this Next has breaking changes).

Files you may change: src/app/globals.css, src/app/layout.tsx, src/components/shell/ThemeToggle.tsx (THEME_SCRIPT only), src/components/ui/tokens.test.ts (add pairs only), tests/e2e/dark-mode.spec.ts.

Do:
1. globals.css: give :root the Paper values and :root.dark (inside the existing @media screen) the Sylva values from guide 2.2. Keep every existing token name as 6-digit hex. Add the new tokens from 2.2 (translucent ones are fine because the test ignores non-hex). Move cluster-1..4 and cluster-other into both blocks and point @theme's --color-cluster-* at them. Map the new tokens in @theme inline (--color-panel, --color-card, --color-card-ink, --color-card-label, --color-prose, --color-ink-bright, --color-line-strong, --color-overlay, --color-inset, --color-lichen, --color-mist, --color-heather, --color-fern …).
   HARD RULE: exactly one bare ":root {" block, placed first. Spacing, radius, easing and shadows go in @theme inline, never a second ":root {". tokens.test.ts finds the palette with indexOf(':root {').
2. @theme: --radius-sm 8px, --radius-md 12px, --radius-lg 18px, plus the radius, shadow and easing tokens in guide 2.2. --font-sans: var(--font-lexend), system-ui, sans-serif.
3. Base styles: h1-h3 weight 300/400 with letter-spacing -0.02em. Focus ring as in guide section 3. .held-card gets the soft lift shadow (keep the tilt and the reduced-motion rule). body gets the Sylva scene background on screen only (see docs/design/sylva/reference/pages.css .world-fixed / .dv-world). Print stays plain Paper.
4. layout.tsx: replace Schibsted_Grotesk with next/font/local loading src/app/fonts/lexend-latin.woff2 as --font-lexend, weight "100 900", display swap.
5. THEME_SCRIPT: add "dark" unless localStorage "theme" === "light". Stop following prefers-color-scheme. Keep the toggle's accessible name "Dark mode" and aria-pressed.
6. tests/e2e/dark-mode.spec.ts: the page now starts with class dark, the first click removes it, and the choice survives a reload. Change only the expectations, not the selectors.
7. tokens.test.ts: add the pairs from guide 2.3. Don't change the parser.

Don't touch any component's markup or text in this phase. Protected paths stay untouched.

Checks (PowerShell): npm run typecheck; npm run lint; npm test; npm run rule-gate; npm run build; npm run test:e2e. Paste the real summary lines. Then open `npm run dev`, look at /, the demo workspace and the analysis in both themes, and the report's print preview. Say what you saw.
Stop when the checks pass. Commit "DV-22 phase 1: Sylva tokens, Lexend, Sylva default", push, update the draft PR body with the outputs. Ask the advisor before declaring done.
```

---

## Phase 2: shared UI kit (lead only; Opus plan → Sonnet, ~1 h)

```
Task DV-22, phase 2: restyle the shared UI kit. Branch <member>/DV-22-sylva-2 from the latest DV-22 branch or main.

GATE: src/components/ui/index.tsx is lead-owned. Check `git config user.name` against memory/WHO_IS_WORKING.md. If I'm not the lead (Nishmam12), DON'T edit it. Instead, write docs/handover/DV-22-ui-kit.md with the exact class changes below as a diff proposal, push it, and stop.

Read: docs/design/sylva/IMPLEMENTATION_GUIDE.md section 4 (the table) and docs/design/sylva/reference/components.css for exact values. Look at docs/design/sylva/reference/*.html to see each part in use.

Files: src/components/ui/index.tsx, src/components/ui/NextStep.tsx, src/components/ui/dialog.tsx, and src/app/globals.css only to add a few @layer components classes for materials (panel sheen, cream card, pill, dock) if Tailwind utilities get unwieldy.

For each export (buttonClass/Button, Panel, Tag, OriginTag, Segmented, StageBar, EmptyState, DemoDataBanner, MetricTile, Field/inputClass, NextStep, Modal, Drawer): change classes only. Keep every prop, every visible string, every aria-* and role, and the order of children. DemoDataBanner adds a "Sample data" badge before the unchanged sentence; the sentence and its role stay. Segmented gets overflow-x-auto. No lucide icon removed; new icons only from lucide-react.

Checks: typecheck, lint, test, rule-gate, build, test:e2e (PowerShell, paste outputs). Label guard: `git diff main -- src/components/ui` must show no changed visible text or aria value. Say so explicitly. Manual: the sessions page, a dialog and the analysis tiles in both themes at 375px and desktop.
Stop when green. Commit, push, PR "DV-22 phase 2: UI kit". Advisor before done.
```

---

## Phase 3: shell (header, frame, dock, stage bar, backdrop) (Sonnet, ~45 min)

```
Task DV-22, phase 3: app shell. Branch <member>/DV-22-sylva-3.
Before starting, tell me: re-styling the shell changes every screen in the DV-11 video and the deck. Has the lead OK'd that? If I haven't said yes in this chat, ask me and wait.

Read: guide section 4 rows AppHeader, SessionFrame, ThemeToggle. Reference: docs/design/sylva/reference/assets/app.js (the header and session-frame markup it builds) and components.css (.dv-header, .dv-dock, .dv-stages).
Files: src/components/shell/AppHeader.tsx, SessionFrame.tsx, ThemeToggle.tsx (styling only), PlannedScreen.tsx.
- Header: sticky, --header fill, mark tile plus name plus sub-line. Nav = quiet buttons, current = secondary with aria-current. Same links, same "Reset demo".
- SessionFrame: kicker, Lexend Light title, problem in prose, then the dock capsule with the same tabs (current = cream tab, keep the count badges and names). StageBar placement as now.
- Screen-only world backdrop with the 3 vertical guides behind content (aria-hidden, pointer-events none, hidden in print).
Same checks as phase 2, plus keyboard Tab through the header and dock with a visible ring in both themes. Commit, push, PR, advisor.
```

---

## Phase 4: workspace (Opus plan → Sonnet, ~1 h)

```
Task DV-22, phase 4: workspace. Branch <member>/DV-22-sylva-4.
Read: guide section 4 rows Desk/Tray/IdeaCard and GuardModal. Reference page: docs/design/sylva/reference/workspace.html (open it in a browser through a static server). Also read docs/plans/DESIGN_V2.md "Workspace" and "Dragging": behaviour stays exactly as written there.
Files: src/components/workspace/*.tsx (not drag.ts, rules.ts or labels.ts: those are logic), and globals.css only for card or desk material classes.
- Desk: olive --desk surface. Lanes = rounded-lg, dashed line-strong; header with cluster dot plus name plus count badge. "Not grouped" and emptied-theme notes stay.
- IdeaCard: overlay fill, rounded-md, Light title, meta row (cluster dot, name, author, OriginTag). Held = cream with tilt plus lift. Selected/merge-checked = lichen ring. All actions, checkboxes and their names unchanged.
- Tray: panel strip, "Bring back" unchanged. DropBar: cream capsule.
- GuardModal and forms: cream card dialogs (from phase 2).
Never change pointer, keyboard or Escape handling. Checks as before. workspace.spec.ts and guidance-workspace.spec.ts must pass unchanged. Manually drag a card between lanes, onto a card and onto the tray, then do the same with buttons only. Commit, push, PR, advisor.
```

---

## Phase 5: analysis, interventions, report, sessions, landing sections (Sonnet, ~1 h)

```
Task DV-22, phase 5: remaining screens. Branch <member>/DV-22-sylva-5.
Reference pages: analysis.html, interventions.html, report.html, sessions.html, new.html, index.html (field guide part only) in docs/design/sylva/reference/.
Files: src/components/analysis/*.tsx, interventions/*.tsx, report/*.tsx, dashboard/*.tsx, landing/Sections.tsx, threads/Threads.tsx (colours and stroke only). Don't touch any model.ts, layout.ts or tests' expectations.
- IdeaMap: --inset floor, dashed AI-zone ellipse with a small-caps label, ground-colour point stroke, clay rings for lost starting ideas. Point positions and maths unchanged.
- Threads: lines in line-strong, cluster vars for nodes, square AI node kept. Legend wording unchanged.
- KPI tiles via MetricTile. Directions list with Represented / Not represented badges (only if the words already exist; otherwise keep current wording).
- Interventions: panel per suggestion, status dots, primary actions in the phase-2 style.
- Report: panel sheet on screen. Print preview must be plain Paper with no backdrop (check it).
- Sessions and new session: KPI row, session rows on a panel, the cream form card.
- Landing Sections: field-guide rail (index number plus heading) and body. Every heading and button label unchanged.
Checks as before. content.spec, guidance-analysis.spec, landing.spec, judge-path.spec and routes.spec pass unchanged. Commit, push, PR, advisor.
```

---

## Phase 6 (optional): landing hero, film and pollen (Sonnet, ~1.5 h)

```
Task DV-22, phase 6: landing hero. Branch <member>/DV-22-sylva-6. Do this only if phases 1-5 are merged and there's time before 2026-12-11 06:00 UTC.
Reference: docs/design/sylva/reference/index.html and pages.css (.hero, .stage, --u: calc(100vw/1600), stacking below 860px).
Files: src/components/landing/*.tsx, globals.css (hero classes).
Build the stage: guides, ghost word "DIVERGE", the dock, the existing headline and tagline, the existing CTAs ("Explore the demo", "Start a session") styled as pills, two cream hero cards linking to the method section and the analysis, and a scroll cue. Keep ThreadsHero (move it below the hero or into card B, whichever keeps landing.spec green). No new packages, no canvas or WebGL. Respect reduced motion. Mobile at 375px: stacked, no horizontal scroll.
Then the motion (guide section 6), no packages:
- Copy G:\aethermind ccomp\sylva-preview\assets\film\* to public/sylva/film/ (h264 mp4s and webp posters, horizon, understory).
- HeroFilm client component behind the stage: poster <img>, an intro <video> played once, then the loop (muted, playsInline, loop on the second). Pause on visibilitychange. Nothing plays under prefers-reduced-motion. Hidden in Paper (:root without .dark) and print. Model it on G:\webmcp hack\src\components\sylva\SylvaBackdrop.tsx (BackdropFilm) and the film block in docs/design/sylva/reference/assets/app.js.
- WorldMotes client component: a fixed 2D canvas with ~48 pollen motes at ~30 fps, paused in hidden tabs, off under reduced motion, skipped on the workspace and in Paper. Model it on G:\webmcp hack\src\components\sylva\SylvaWorld.tsx.
- Forest floor (horizon.webp) on the world backdrop; understory band under the hero.
Check the network tab: the film loads only on the landing page, and three.js is never requested.
Checks as before plus landing.spec. Commit, push, PR, advisor.
```

---

## Phase 7: QA and wrap-up (Opus review, ~45 min)

```
Task DV-22, phase 7: QA before merge. Use Opus.
1. On the combined DV-22 branch (or main after merges): npm ci; npm run typecheck; npm run lint; npm test; npm run rule-gate; npm run build; npm run test:e2e. Paste the real outputs.
2. Contrast: tokens.test.ts green in both palettes. Spot-check in the browser: a cream card's label text, a badge on a panel and the desk text, in both themes.
3. Accessibility: keyboard-only through header, dock, stage bar, desk (move, merge and set aside with buttons), dialogs (focus trapped, Escape closes). Reduced motion on: no tilt or animation.
4. 375px wide on every route: no horizontal page scroll.
5. Print preview of the report: Paper colours, no backdrop, nothing cut.
6. Grep the diff against main for any changed visible text, aria-label or role. List anything found.
7. The planner agent reviews the whole diff. Fix only real problems.
8. Update memory: TASK_BOARD (DV-22 DONE with outputs), CURRENT_STATE, CHANGELOG, NEXT_ACTIONS, and the ADR-0004 status (stays PROPOSED until the lead accepts). Release my claim in WHO_IS_WORKING.md.
9. Before the lead merges: `git tag design-v2 main` and push the tag. Then mark the PR ready for review.
```

---

## Phase 8 (after the rule gate, optional): Tessera's 3D scene

Only from **2026-12-11 06:00 UTC** onward, and only with the lead's OK. This phase adds `three` and `@designcodeio/threeui` (MIT), both new dependencies that need a shown need. Port Tessera's `SylvaBackdrop.tsx` tiering (`src/lib/sylva/scene-tier.ts`): the live scene lazy-loads on capable desktops and drops to the Phase 6 film if it can't hold its frame rate. Phones, weak machines and reduced motion keep the film. It gets its own ADR and its own PR.

---

## If something goes wrong

- **The test throws "no --ink in globals.css":** there's a second `:root {` before the palette. Merge it into `@theme inline`.
- **e2e can't find a button:** a label or role changed. Revert that text.
- **Fonts look wrong in the build:** check the `next/font/local` path is relative to `layout.tsx`, and re-read the Next docs.
- **Two failed fixes in a row:** `/clear`, then start a fresh session with the same phase prompt.
