# DV-26 Sylva design language: execution plan

Status: on 2026-12-05 the lead said "continue on full speed" after being asked about timing, the Phase 3 shell restyle and the go-ahead. That was read as a yes to all three; Phase 3 has no separate explicit yes. Written against `main` 112a437. Nothing is merged or published without a further instruction.

**Goal:** port the Sylva look from `../sylva-preview` without changing screens, routes, controls, labels or behaviour.

**Spec:** `docs/design/sylva/IMPLEMENTATION_GUIDE.md` and `CLAUDE_CODE_PROMPTS.md` (copied from `../sylva-preview`; the prompts still say DV-22). The per-phase prompts hold the detailed steps; this file records scope, order and the corrections to them.

## Constraints

- No new dependencies. No backend, AI or external calls (rule gate until 2026-12-11 06:00 UTC).
- Protected paths untouched: `src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`.
- Visible text, `aria-label`s and roles unchanged. The one addition is the "Sample data" badge.
- Paper = `:root` (and print). Sylva = `:root.dark`, the default on screen.
- Exactly one bare `:root {` block, first. Tested tokens are 6-digit hex; translucent ones are `rgba()`, never 8-digit hex (the test would read the first 6 digits).
- All checks run from PowerShell: `typecheck`, `lint`, `test`, `rule-gate`, `build`, `test:e2e`.

## Corrections to the prompts

1. **Task ID is DV-26, not DV-22.** DV-22 to DV-25 are in git history, though the task board stops at DV-21. Use DV-26 in the claim, branches (`nishmam/DV-26-sylva-N`), PRs and board.
2. **Lint will see the reference JavaScript.** Add `docs/design/sylva/reference/**` to `globalIgnores` in `eslint.config.mjs` (add that file to the claim).
3. **Cream surfaces need their own tokens.** In Sylva `--ink` and `--muted` are light, so text in a cream dialog, held card or Next step box would be unreadable. Add one `.on-cream` scope in `globals.css` that redefines `--ink`, `--muted`, `--surface`, `--paper`, `--wash`, `--line`, `--coral` and `color-scheme: light` for its children.
4. **Paper + olive desk breaks idea cards.** The guide keeps the desk olive in Paper but makes cards a faint overlay, which puts dark text on olive. Fix: a screen-only `.on-desk` scope that uses the Sylva values in both themes. Cream cards on the desk use `.on-cream`. Print stays plain.
5. **Stacked PRs.** Each phase PR targets the previous phase branch until that one merges.
6. **2026-12-11 06:00 UTC is when the build phase opens, not a confirmed submission deadline.** Memory still says the deadline is TBD. Confirm it before spending days on this.
7. **The lead gate in Phase 2 passes** (`git config user.name` = Nishmam12). No handover doc needed.

## Phases

Each is one branch and one PR. The site stays coherent after any of them.

| Phase | Scope | Done when | Est. |
|---|---|---|---|
| 0 Setup | Claim, reference files, font file, ADR-0004 (proposed), board row, lint ignore. Record a baseline of all six checks on `main`. | Draft PR; lint green | 15 min |
| 1 Tokens | Both palettes, cluster vars, radii, headings, focus ring, Lexend, Sylva default, new contrast pairs, `.on-cream` and `.on-desk` scopes | Checks match baseline apart from `dark-mode.spec.ts`; every screen viewed in both themes and print | 45 min |
| 2 UI kit | `ui/index.tsx`, `NextStep.tsx`, `dialog.tsx` | No text or aria diff; 375 px and desktop viewed | 1 h |
| 3 Shell | Header, session frame, dock, backdrop. **Needs the lead's explicit yes** | Keyboard ring visible in both themes | 45 min |
| 4 Workspace | Desk, tray, cards, guard dialog. `drag.ts`, `rules.ts`, `labels.ts` untouched | `workspace.spec` and `guidance-workspace.spec` unchanged and green; drag and button paths tried by hand | 1 h |
| 5 Other screens | Analysis, interventions, report, sessions, new session, landing sections, thread colours | Content, analysis, landing, judge-path and routes specs unchanged and green; report print is Paper | 1 h |
| 7 QA | Full checks, contrast, keyboard, reduced motion, 375 px, print, label diff, Opus review, memory | PR ready; tag `design-v2` on `main` pushed before the first merge | 45 min |
| 6 Hero (optional) | Landing stage, film (5.8 MB), pollen | Only after 1 to 5 are merged and with time left | 1.5 h |
| 8 Live 3D | New dependencies | Not before 2026-12-11 06:00 UTC; own ADR | later |

Order: 0, 1, 2, 3, 4, 5, 7, then 6 if wanted. About 5.5 h without 6 and 8.

For Phase 2, `tests/e2e/content.spec.ts` finds "Illustrative demo data." by text: keep that paragraph as it is and add the badge beside it.

## Review focus (not covered by tests)

1. Text inside cream dialogs, drawers and held cards, including inputs and selects, in Sylva.
2. Idea cards, tray and focus rings on the desk in Paper.
3. A visitor whose system is light and who has no saved choice now gets Sylva; a saved "light" stays Paper.
4. Report printed while Sylva is on: Paper colours, no backdrop.
5. A long unbroken idea title in the new cards and dock at 375 px.

## Knock-on effects

Merging Phase 1 or later makes these show the old design: the DV-11 demo take, the DV-23 deck screenshots and the DV-25 pitch render. Either re-shoot them after Phase 5 or keep Sylva unmerged until after submission. Branch work alone changes nothing live.

## Risks and rollback

- Time: freeze is proposed for 2026-12-10 18:00 UTC. Stop after any merged phase.
- A changed label breaks e2e and the video script: classes only.
- Rollback: revert the phase PR, or deploy tag `design-v2` (`docs/DEPLOY.md`).

## 2026-12-05, second pass: match the prototype

The lead found that the first pass recoloured the old screens instead of matching the prototype, and chose "match everywhere". Branch `nishmam/DV-26-sylva-6`, stacked on `-5`. This replaces the "labels unchanged" goal above.

- Added: landing hero with the film of the moss scene (`public/sylva/film`, 5.8 MB), pollen, forest backdrop, field guide; the prototype's layout on the session frame, workspace, analysis, interventions, report, sessions and new session.
- No new dependencies. A live three.js scene still needs packages: after 2026-12-11 06:00 UTC, own ADR.
- Control names were mostly kept, so the browser tests and the DV-11 recorder selectors still apply. Test changes: landing h1, new-session h1, "How a session runs". The recorder itself was not re-run.
- The take, deck screenshots and pitch render show the old look and need re-shooting.
- Merge: retarget the PR for `-6` to `main` and merge once; it holds the whole stack.
- Contrast measured against rendered pixels at 1440 px, both themes, seven screens, first viewport only: nothing under 4.5:1 (3:1 for large text) after two fixes.
- Still different from the prototype: workspace keeps "Viewing as", the search and filter row, card action icons and status tags; the analysis keeps five tiles, its own headline, a square map, and the threads and "What disappeared" panels; scroll reveal is not ported.
- DV-11 recorder: beat 1 clicks "Play the session", which is now far below the hero, so the take would jump-scroll. `scripts/video/**` is claimed by Afnan.
- Merged to `main` on 2026-12-05 at the lead's request. Not published.
- DV-27 (2026-12-05): light mode removed on screen (print unchanged); Lenis wheel glide added.
