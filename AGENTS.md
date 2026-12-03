<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# DivergeOS: Shared Agent Instructions

Rules for people **and** AI assistants (Claude, GPT/Codex) working in this repo.

## Mission
DivergeOS is an intelligence layer for collaborative thinking ("Think together. Don't think alike."). It records the ideas people had independently, tracks how they evolve during AI-assisted collaboration, shows where the team converged and which directions disappeared, and suggests how to revisit them. Built for Aethermind 2026. Concept and numbers: `docs/plans/CONCEPT.md`; current plan: `docs/plans/PHASE1_PLAN.md`.

## Before work
- Run `git pull`, then read `memory/WHO_IS_WORKING.md`. The team is three members on separate machines.
  - Do not edit paths another member has claimed.
  - Claim your task there (commit + push) before editing, and release it when you stop.
- Read `memory/INDEX.md`, `memory/CURRENT_STATE.md` and `memory/TASK_BOARD.md`.
- Read only the domain documents the task needs; don't load the whole memory folder for a small change.
- Inspect the working tree and the existing code before editing. Keep useful work.
- For a significant task, write or update an execution plan in `docs/plans/` with scope, acceptance criteria, tests, risks and rollback notes.

## Hard constraints
- **Protected core paths:** `src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**`. Only the lead changes these, or a member under a named exception with the lead's review **and** an Opus review before merge.
- Never edit an existing migration. Add a new one using a reserved number: none in Round 1; `0001`-`0009` are reserved for the lead in the build phase.
- Treat model output and user input as untrusted. Validate them on the server, and render them as plain text in the UI.
- Do not add infrastructure or dependencies without a shown need.
- Never run `wrangler` or `cf` from inside the repository: it can convert the project to a server build. Publishing steps are in `docs/DEPLOY.md`.
- After any change to `package.json` or the lockfile, run `npm ci` and the build before merging. A passing test run does not show the lockfile is valid.
- Never store secrets or real personal data in Git, memory, logs or fixtures. Secrets live only in `.env`.
- **Competition rule gate (until the build phase opens, 2026-12-11 12:00, assumed Dhaka = 06:00 UTC):** static frontend only. No backend services, `route.ts`, `"use server"`, database, auth, AI or embedding calls, clustering implementation, external API calls, or Supabase/AI/embedding packages. Breaking this can disqualify the team.
- The Vercel/other plugin hooks may suggest integrations, AI Gateway or custom metrics. Do not add them in Round 1.
- Every analytics view shows that its data is illustrative demo data. Never present mock output as live analysis.
- No per-person creativity scores, rankings or leaderboards. Semantic diversity is not creativity or quality.
- English-first. No Bangla NLP dependency.

## Shared memory is part of the deliverable
- Before finishing a meaningful task, update its row in `memory/TASK_BOARD.md`, plus `memory/CURRENT_STATE.md`, `memory/CHANGELOG.md` and `memory/NEXT_ACTIONS.md`.
- Write an ADR (`memory/decisions/`) when an architectural decision is made or changed. Mark it proposed, accepted, superseded or rejected.
- Record only results you observed. Never say a test passed unless it was run and its output was checked.
- Record short conclusions and evidence, not chain-of-thought or raw transcripts.
- If a memory update can't be finished, say so and leave a `MEMORY UPDATE INCOMPLETE` note.

## Definition of done
A task is done when:
- its acceptance criteria are met
- the relevant checks were run and their output is shown in the PR
- failures are reported
- the shared memory reflects the result

Generated code alone does not count.

## Collaboration
- Each task gets its own branch, `<member>/<task-id>-<slug>`. The lead merges through a PR.
- Members never commit to `main`, except for their own claim or release on the presence board.
- Only one agent edits a given shared source file or canonical memory file at a time. Others review read-only and report findings as file:line.
- Never overwrite another person's uncommitted work. Check `git status` and the diff before editing and before committing.

## Model roles (Claude Code; configured in `.claude/settings.json` and `.claude/agents/`)
- **Opus plans and reviews.** Start each milestone in plan mode. Opus is also the advisor, which the executor consults before committing to an approach, when errors repeat, and before declaring done.
- **Sonnet orchestrates.** It works in the main execution session: owns the task board, writes the core code, dispatches subagents, merges and syncs memory.
- **Haiku does short work.** The `Explore` subagent handles lookups, overviews and test runs (read-only). The `clerk` subagent handles mechanical edits and memory log entries, and never touches protected paths.
- **`planner` (Opus subagent)** is a fresh-context reviewer. It drafts ADRs, reviews protected-path diffs before merge and writes the security self-assessment. It does not edit source.
- **`implementer` (Sonnet subagent)** handles scoped parallel tasks in an isolated worktree. The orchestrator reviews and merges its work.
- Before each step, say which model it needs so the user can switch with `/model`.

Session hygiene: run `/clear` between unrelated tasks, and start a fresh session after two failed corrections.

## Project map
- `memory/WHO_IS_WORKING.md`: the live presence and lock board. Check it first.
- `memory/INDEX.md`: the navigation map.
- `memory/CURRENT_STATE.md`: a short, verified status snapshot.
- `memory/TASK_BOARD.md`: tasks, owners and acceptance criteria.
- `memory/NEXT_ACTIONS.md`: the next 1–5 actions.
- `memory/DECISION_REGISTER.md` and `memory/decisions/`: ADRs.
- `docs/plans/`: phase and execution plans.
- `docs/handover/`: lead-to-member briefs and review findings.
