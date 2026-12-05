# Sylva in DivergeOS: implementation guide

This guide covers porting the Sylva design language (from Tessera) into the DivergeOS repo. Read it with the copy-paste prompts in `CLAUDE_CODE_PROMPTS.md`.

- **Prototype:** `G:\aethermind ccomp\sylva-preview` (static HTML). Run it with `python -m http.server 8766 --directory "G:\aethermind ccomp\sylva-preview"`, then open http://localhost:8766.
- **Design system artifact:** "DivergeOS · Sylva" on claude.ai, with the component previews and READMEs.
- **Target repo:** `G:\aethermind ccomp\divergeos`, written against `main` at `112a437`.

---

## 1. Rules that come before the design

These come from `AGENTS.md`. Breaking any of them costs more than the redesign is worth.

| Rule | What it means here |
|---|---|
| Rule gate until **2026-12-11 06:00 UTC** | CSS, fonts and components only. No backend, no AI calls, no new packages. |
| No new dependencies | Lexend ships as a local `woff2` through `next/font/local`, which is built into Next. Icons stay `lucide-react`. The live three.js scene (`three` plus `@designcodeio/threeui`) waits until after the gate. The pollen canvas and the pre-rendered film need no package and may ship now (§6). |
| Protected paths | `src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`. A restyle never needs them. If a step seems to, stop. |
| Lead-owned file | `src/components/ui/index.tsx`. Only the lead edits it. Anyone else writes a handover in `docs/handover/`. |
| Labels and accessible names are frozen | The e2e tests and the DV-11 video find controls by name. Change classes, never text, `aria-label`s or roles. |
| Demo data stays labelled | Every analysis view keeps `DemoDataBanner`. Restyle it, but keep its words. |
| User text is plain text | Render it as `{text}` in JSX. The prototype's `innerHTML` (icons only) does not come across. |
| No per-person scores | No change. |
| Design v2 is approved (DV-17) | Sylva supersedes it, so write an ADR marked **proposed**. It becomes accepted only when the lead signs off. Restore point: tag `design-v2` before merging (and `design-v1` already exists). |

**What stays the same:** every screen, control, route, the threads story, the idea map, the desk's drag and keyboard behaviour, "Bring back", and print. Sylva changes the material, not the product.

---

## 2. How the two themes map onto the repo

The repo already has a two-theme system: `:root` holds the light palette, `:root.dark` inside `@media screen` holds the dark one, `ThemeToggle` flips the `dark` class, and `tokens.test.ts` checks both palettes. **Keep all of it.** Only the values change:

| Repo selector | Becomes | Why |
|---|---|---|
| `:root { … }` | **Paper** | Print always uses `:root`, because `.dark` is screen-only. That is exactly Sylva's rule ("Paper for print"). |
| `@media screen { :root.dark { … } }` | **Sylva** | The dark olive look. |
| `THEME_SCRIPT` default | **Sylva** | Add `dark` unless `localStorage.theme === "light"`. Stop following `prefers-color-scheme`. |

`ThemeToggle` keeps the accessible name **"Dark mode"** and `aria-pressed`. Sylva is the dark theme, so no label changes. Only `tests/e2e/dark-mode.spec.ts` changes: the page now starts *with* `dark`, and the first click removes it.

### 2.1 `tokens.test.ts` constraints (don't break the parser)

The test finds the palette with `css.indexOf(':root {')`, reads `--name: #rrggbb` pairs, then overlays `:root.dark {`. So:

1. Exactly **one** bare `:root {` block, and it comes first. Spacing, radius and easing go in `@theme inline`, **not** a second `:root {`. The prototype's `tokens.css` has a second `:root {`; don't copy that pattern.
2. Every tested token is a **6-digit hex**. Translucent Sylva values (panel, overlays, lines) get **new names** and are not tested by hex.
3. Keep the existing names and give them flattened solid values. The test pairs stay the same, so the test file needs no change except new pairs (§2.3).

### 2.2 Token values

Existing names (tested), with values checked against the test's pairs:

| Token | Paper (`:root`) | Sylva (`:root.dark`) | Role |
|---|---|---|---|
| `--surface` | `#f2f3ef` | `#383b34` | Page ground |
| `--paper` | `#fbfcf8` | `#282d24` | Solid panel |
| `--ink` | `#23261f` | `#e3e4e3` | Body text |
| `--muted` | `#5a5f54` | `#b3b5b2` | Secondary text (`dim`) |
| `--wash` | `#e7e9e2` | `#2a2f26` | Banner and inset ground |
| `--line` | `#c9cdc0` | `#5a5e55` | Solid rule (non-text) |
| `--coral` | `#9b4a2e` | `#e3a58a` | Errors and the next-step cue (Sylva "clay") |
| `--desk` | `#383b34` | `#2f332b` | Workspace desk (olive in both) |
| `--tray` | `#2a2f26` | `#23271f` | Tray |
| `--desk-line` | `#90918d` | `#90918d` | Desk rules |
| `--desk-ink` | `#f2f3ef` | `#f2f3ef` | Text on the desk |

These pass every pair the test checks: ink/surface 13.77 and 8.94, muted/surface 5.89 and 5.52, muted/wash 5.36 and 6.63, coral/surface 5.52 and 5.43, desk-ink/tray 12.29 and 13.64, desk-ink/desk 10.22 and 11.56, desk-line/desk 3.59 and 4.06.

New names (same in both themes unless shown):

| Token | Paper | Sylva |
|---|---|---|
| `--ink-bright` | `#1b1e18` | `#ffffff` |
| `--prose` | `#4d5247` | `#c7c8c6` |
| `--faint` (non-text only) | `#8b8f86` | `#90918d` |
| `--panel` | `#fbfcf8` | `rgba(34,40,31,.86)` |
| `--panel-border` | `#dfe2d8` | `rgba(255,255,255,.11)` |
| `--overlay` (hover and selected) | `rgba(35,38,31,.04)` | `rgba(255,255,255,.04)` |
| `--overlay-hover` | `rgba(35,38,31,.07)` | `rgba(255,255,255,.075)` |
| `--inset` | `#e7e9e2` | `rgba(20,24,17,.62)` |
| `--line-soft` | `rgba(35,38,31,.10)` | `rgba(255,255,255,.08)` |
| `--line-strong` | `rgba(35,38,31,.18)` | `rgba(255,255,255,.14)` |
| `--card` | `#ffffff` | `#f2f3ef` |
| `--card-ink` | `#23261f` | `#23261f` |
| `--card-label` | `#666b61` | `#666b61` |
| `--card-field` | `#eef0ea` | `#e7e9e2` |
| `--card-rule` | `#dfe2d8` | `#dfe2d8` |
| `--lichen` `--mist` `--heather` `--fern` | `#5d6833` `#2f6b61` `#5a5590` `#2a6f35` | `#c9d3a8` `#a9c9c2` `#bdbbd8` `#9fd1a4` |
| `--cluster-1..4` | `#2a78d6` `#d75a22` `#178f64` `#4a3aa7` | `#94c4ee` `#e8915a` `#e4ecb2` `#9a8ae2` |
| `--cluster-other` | `#6b6f76` | `#a3a69e` |

The repo's `--surface` is solid, and so is `--line`. The prototype's `--surface` and `--line` are translucent overlays, which this guide renames to `--overlay` and `--line-soft`. Translate as you port.

**Cluster colours move into the themes.** Today `--color-cluster-1..3` are hard-coded hex in `@theme inline` and only cluster-4 is themed. Point all five at `var(--cluster-n)`. The idea-map floor is `--inset`, because clusters 2 and 4 drop below 3:1 on the lit scene. Text never sits on a cluster colour, and every cluster is named in text.

Shared, in `@theme inline`:

```css
--font-sans: var(--font-lexend), system-ui, sans-serif;
--radius-sm: 8px; --radius-md: 12px; --radius-lg: 18px;   /* restyles every rounded-* at once */
--radius-card: 36px; --radius-pill: 999px;
--shadow-panel: 0 8px 22px rgb(10 14 8 / .3), inset 0 1px rgb(255 255 255 / .06);
--shadow-card: 0 30px 70px rgb(16 21 13 / .3);
--ease-sylva: cubic-bezier(.22,.61,.36,1);
--ease-sylva-out: cubic-bezier(.16,1,.3,1);
```

Map the new tokens into Tailwind the same way the existing ones are (`--color-panel: var(--panel)` and so on), so components can use `bg-panel`, `text-card-ink`, `border-line-strong`.

### 2.3 New test pairs to add

Add to the `it.each` in `tokens.test.ts`. They pass with the values above:

`['card-ink','card']` 13.77 · `['card-label','card']` 4.91 (Sylva) and 5.47 (Paper) · `['prose','surface']` 6.78 and 7.21 · `['muted','paper']` 6.82 and 6.37 · `['coral','paper']` 6.72 and 5.97.

---

## 3. Global levers (do these first: biggest change for least code)

| Lever | File | Effect |
|---|---|---|
| Token values (§2.2) | `globals.css` | Recolours every screen |
| `--radius-sm/md/lg` 3/4/6px → 8/12/18px | `globals.css` `@theme` | Every `rounded-sm/md/lg` softens |
| `h1,h2,h3` weights 800/700 → 300/400, `letter-spacing:-.02em` | `globals.css` | Lexend Light headings |
| `--font-sans` → Lexend | `layout.tsx` and `globals.css` | All text |
| `:focus-visible` ring | `globals.css` | `rgb(255 255 255 / .55)` on Sylva and `--ink` on Paper. The desk keeps `desk-ink`. |
| `.held-card` | `globals.css` | Hard offset shadow → `0 30px 70px rgb(16 21 13 / .36)` lift, keeping the tilt |
| World backdrop | `globals.css` and `SessionFrame` / `AppHeader` | `body` gets the scene gradient and the 3 faint vertical guides (`pages.css` `.world-fixed`, `.dv-world`), screen-only |

### Font

1. Copy `sylva-preview/assets/lexend-latin.woff2` to `src/app/fonts/lexend-latin.woff2`. Lexend is OFL-licensed, so committing it is fine.
2. **First read** `node_modules/next/dist/docs` on `next/font/local` (AGENTS.md: this Next has breaking changes).
3. In `layout.tsx`, replace `Schibsted_Grotesk` with `localFont({ src: "./fonts/lexend-latin.woff2", variable: "--font-lexend", weight: "100 900", display: "swap" })`.
4. Remove the old comment about tabular full stops on `::marker` only if Lexend doesn't need it (check a numbered list).

---

## 4. Component mapping

Prototype class (in `sylva-preview/assets/components.css`) → repo component. Port the **CSS values**, not the class names. Tailwind utilities are fine, and so is a small set of `@layer components` classes in `globals.css` for the materials (panel, card, pill, dock).

| Repo | File | Sylva treatment (prototype ref) |
|---|---|---|
| `buttonClass` / `Button` | `ui/index.tsx` | `dv-btn`: rounded-md, 300 weight. Primary = cream `--card` on Sylva, ink on Paper. Secondary = overlay plus `line-strong`. Quiet = text only. Danger = coral. |
| `Panel` | `ui/index.tsx` | `dv-panel`: `bg-panel`, sheen gradient, `border-panel-border`, rounded-lg, `shadow-panel`. Drops `border-t-2 border-ink`. |
| `Tag` | `ui/index.tsx` | `dv-badge`: pill, 11.5px, tinted fill plus edge per tone. |
| `OriginTag` | `ui/index.tsx` | Human = fern badge plus user icon, AI-assisted = heather plus sparkles, AI-generated = solid heather plus bot. Keep `ORIGIN_LABEL` words. |
| `Segmented` | `ui/index.tsx` | `dv-seg` (on cream) or `dv-seg-dark` (on panels): pill track, pressed = cream pill. Add `overflow-x-auto` on narrow screens. |
| `StageBar` | `ui/index.tsx` | `dv-stages`: tiles on a panel. Current = cream tile, done = check, first = lock. Keep `aria-label="Session stage"`, titles and order. |
| `EmptyState` | `ui/index.tsx` | `dv-empty`: dashed `line-strong`, icon tile, centred. |
| `DemoDataBanner` | `ui/index.tsx` | `dv-demo-note`: inset strip with a lichen "Sample data" badge **before** the existing sentence. The sentence is unchanged. |
| `MetricTile` | `ui/index.tsx` | `dv-kpi`: panel tile, uppercase 12px label, 28px/500 value, optional `dv-meter`. Drops `font-extrabold`. |
| `Field` / `inputClass` | `ui/index.tsx` | `dv-field`/`dv-input`: rounded-md, overlay fill. Inside a cream card: `card-field` and `card-ink` (`.dv-card .dv-input`). |
| `NextStep` | `ui/NextStep.tsx` | `dv-next`: cream capsule, ink knob with arrow, ink pill action. Keep its text. |
| `Modal` / `Drawer` | `ui/dialog.tsx` | `dv-card`: cream card, radius-card, `shadow-card`, `::backdrop rgb(16 21 13/.55)`. Ink-pill primary, text Cancel. |
| `clusterColor` | `ui/cluster.ts` | No code change. The vars it returns become themed (§2.2). |
| `AppHeader` | `shell/AppHeader.tsx` | `dv-header`: sticky, `--header` fill, mark tile plus name plus sub-line. Nav = quiet buttons, current = secondary plus `aria-current`. |
| `SessionFrame` | `shell/SessionFrame.tsx` | Kicker, Light title, problem in prose, then the **dock** (`dv-dock`): a capsule with tabs, current tab = cream, badges for counts. Same links and names. |
| `ThemeToggle` | `shell/ThemeToggle.tsx` | Same name and behaviour. Sun or Moon icon, secondary small button. |
| Desk / Tray / IdeaCard | `workspace/*` | Lanes = dashed `line-strong` on the olive desk, rounded-lg. Card = `dv-idea` (overlay fill, rounded-md); held = cream with tilt plus lift (`data-held`). Selected = lichen ring. Tray = panel strip. All drag, keyboard and button paths unchanged. |
| `GuardModal` | `workspace/GuardModal.tsx` | Prototype `#dlg-guard`: two option tiles inside the cream card, "keeps its direction" tile with ink border. |
| `IdeaMap` | `analysis/IdeaMap.tsx` | `dv-stage-map`: inset floor, dashed AI-zone ellipse with a small caps label, points with a ground-colour stroke, clay rings for lost starting ideas. |
| `Threads` / `ThreadsHero` | `threads/*`, `landing/*` | Lines in `line-strong`, nodes in cluster vars, square AI node kept. Background `--inset`. |
| Landing `Sections` | `landing/Sections.tsx` | Field-guide layout (`dv-guide-section`: index number rail plus body), `dv-kicker`, `dv-display`, pills. Optional hero: §6. |
| Report | `report/ReportView.tsx` | Panel sheet on screen. Print = Paper automatically (`:root`). Keep `no-print`. |

Files with hard-coded heavy styles to sweep: `AnalysisView`, `SessionList`, `Sections`, `ReportView`, `AppHeader`, `dialog.tsx`, `ui/index.tsx`, `IdeaCard`, `Tray` (`font-extrabold`, `border-2 border-ink`).

---

## 5. Per-screen notes

The prototype pages show the intended result. Open each in both themes, using the sun button in the header.

- **Sessions** (`sessions.html`): KPI row, panel list with session rows, empty state.
- **New session** (`new.html`): Light headline on the left, cream form card on the right.
- **Workspace** (`workspace.html`): frame, dock, stage bar, next step, toolbar, olive desk lanes, tray, dialogs.
- **Analysis** (`analysis.html`): banner, headline, map plus directions, KPI tiles, changes plus indicators, next step. One stage control still drives threads and map.
- **Interventions** (`interventions.html`): panel per suggestion, status dots, ink-primary actions.
- **Report** (`report.html`): sheet, print button.
- **Landing** (`index.html`): field guide below the hero.

---

## 6. Optional: the landing hero and Tessera's motion

The prototype's hero is a **CSS-only** copy of Tessera's 1600 × 880 stage. It uses `--u: calc(100vw/1600)` positioning, a ghost word, a dock, two cream hero cards, stats and a scroll cue (`pages.css` `.hero*`).

Tessera's motion came in three layers. The prototype restores the first two, with **no packages**:

| Layer | In Tessera | In the prototype and the port | Rule gate |
|---|---|---|---|
| Film | Pre-rendered loop of the 3D moss scene: intro once, then loop. Poster as the still. | `assets/film/` (h264 desktop and narrow, posters, ~5.8 MB) plus `.hero-film`. Logic in `app.js`. | OK: static assets only |
| Pollen | ~48 motes on a 2D canvas, ~30 fps, paused in hidden tabs | `.world-motes`, drawn by `app.js` | OK: plain canvas |
| Forest floor / understory | `horizon.webp` along the world's bottom edge; `understory.webp` under the hero | `.world-floor`, `.understory` | OK |
| Live 3D scene | `three` plus `@designcodeio/threeui` (MIT), with a frame-rate check that falls back to the film | Not ported | **After 2026-12-11 06:00 UTC** (new dependencies) |

All motion is Sylva-only (Paper hides it), off under `prefers-reduced-motion` (the poster stays), and hidden in print. In Next: put the film files in `public/sylva/film/` and port `app.js`'s film and pollen blocks as two small client components with `useEffect`, copied from Tessera's `SylvaBackdrop.tsx` (film tier) and `SylvaWorld.tsx` in `G:\webmcp hack\src\components\sylva\`.

Keep `ThreadsHero` and every landing label the e2e tests use ("Explore the demo", "Start a session", "Open the full analysis", the section headings and the demo-data label). Text over the film is white on a dark scene in Sylva only.

## 7. Acceptance checks (every phase)

Run from **PowerShell** (Git Bash gives "no tests" on this team's machines):

```
npm run typecheck
npm run lint
npm test
npm run rule-gate
npm run build
npm run test:e2e
```

Pass means:
- `tokens.test.ts` is green in both palettes. Known exception: one Node 26 store test, recorded on the task board.
- e2e results match `main`, apart from the deliberate `dark-mode.spec.ts` change.
- No label diff: `git diff main -- src | grep -E '^[-+].*(aria-label|>[A-Z][a-z]+ )'` shows only class changes.
- Manual pass: every screen in Sylva and Paper, 375px wide, keyboard-only through the desk, reduced motion, print preview of the report (Paper, no world backdrop).

## 8. Rollback

- Before the first merge: `git tag design-v2 main` and push the tag.
- Each phase is its own PR, so revert the PR.
- Full rollback: deploy tag `design-v2` (see `docs/DEPLOY.md`).

## 9. Risks

| Risk | Guard |
|---|---|
| The DV-11 video and deck screenshots go stale | Agree with the lead before Phase 3. The hold was lifted 12-03, so Sylva re-imposes it. |
| A label changes and e2e breaks | Classes only. Run the label diff above. |
| Cluster colours wash out on olive | Map floor = `--inset`. The colours are already CVD-checked (min ΔE 12.9). |
| Translucent panels over moving content cost GPU | No `backdrop-filter` (Sylva never uses it). |
| Work runs past 12-11 06:00 UTC | Phases merge independently. Stop after any phase and the site still holds together. |
