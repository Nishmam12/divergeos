---
name: team-workflow
description: Use when working in a repository shared by the lead (Nishmam) and teammates (Daniel, Afnan) on separate machines, or when starting a new team project. Covers setting up the repo, starting or stopping a work session, claiming a task, splitting work into a phase plan, writing a handover brief for a teammate, reviewing or merging a teammate's branch, and syncing shared memory. Triggers include "/team-workflow", "set up the team workflow", "claim", "who is working", "hand this to Daniel/Afnan", "review Afnan's branch", "merge the PR", "phase plan", "memory sync", "release my claim", and starting a session in a repo that has memory/WHO_IS_WORKING.md.
---

# Team workflow (lead + 2 members, one repo, one Claude session each)

## Core idea
Everyone, human or AI, works from **the repository, not the chat**. Git is the sync layer:
- A pushed claim on `memory/WHO_IS_WORKING.md` is the lock.
- Each task gets its own branch, and the lead merges it through a PR.
- Shared Markdown memory (`memory/`) is part of the deliverable.
- A task is **done** only when its checks were run and their output is shown, not when the code looks right.

Roster, roles, git aliases and GPUs are in [team.md](team.md). Read it first in every mode.

## Step 0, every time: who, what, when
1. **Who is calling.** Run `git config user.name` and match it against the aliases in `team.md`. If nothing matches, ask. Lead modes (`plan`, `handover`, `review`, `merge`) are refused for members; tell them to ask the lead.
2. **Which mode.** Take it from the arguments (`/team-workflow start`) or from the request. If it's still unclear, `start` is the default.
3. **The time, in UTC.** Session hooks may stamp local time under a misleading label (in Dhaka, "BST" means UTC+6, not British time). Before quoting deadlines or time left, check with `date -u` (or `[DateTime]::UtcNow`). Write deadlines in UTC and add local time in brackets.
4. **Name the model before each step.** For example: "Step 2: Sonnet". The user switches with `/model`. Say when to switch back.
   - **Opus**: plans, ADRs, review gates and hard bugs. It is also the advisor.
   - **Sonnet**: orchestrates. It writes the code and the canonical memory, and it merges.
   - **Haiku**: subagents for lookups, test runs, log summaries and mechanical edits.

## Modes

| Mode | Who | What it does | Details |
|---|---|---|---|
| `init` | Lead | Scaffold the workflow into a new or existing repo | below |
| `start` | Anyone | Pull, read the board and state, claim a task, branch | below |
| `stop` | Anyone | Push the work, set the status, release or pause the claim, open a PR | below |
| `plan` | Lead | Phase plan: who does what, contract freeze, timeline, cut order | [references/phase-plan.md](references/phase-plan.md) |
| `handover` | Lead | Write a paste-ready brief for a teammate's Claude session | [references/handover-brief.md](references/handover-brief.md) |
| `review` | Lead | Review gate on a member's branch: verdict plus F1/F2/F3 findings brief | [references/review-gate.md](references/review-gate.md) |
| `merge` | Lead | Merge a reviewed branch after the checks pass, then update the board | below |
| `sync` | Anyone (canonical files: the writer of record) | Memory sync at a milestone or at the end of a session | [templates/memory/MEMORY_PROTOCOL.md](templates/memory/MEMORY_PROTOCOL.md) |
| `status` | Anyone | Read-only summary: claims, open PRs, stale claims, next actions | below |

### `init`: set up a repo for the team
1. Ask the lead, all in one message: the project name, the repo URL, the task ID prefix (e.g. `BK`), the deadline in UTC, the build-freeze time, the **protected core paths** (security- or money-critical code that only the lead or a reviewed exception may change), and the reserved migration numbers, if any.
2. Run `bash ~/.claude/skills/team-workflow/scripts/init.sh <repo-root>`. It copies `templates/` into the repo **without overwriting** existing files (it lists what it skipped). It also vendors this skill into `<repo>/.claude/skills/team-workflow/`, so teammates get it on `git pull`.
3. Replace every `{{SLOT}}` in the copied files with the answers. Then check none are left: `grep -rn --exclude-dir=skills "{{" AGENTS.md CLAUDE.md ONBOARDING.md memory .claude`. **Never fill in the slots inside the vendored `.claude/skills/team-workflow/templates/`.** Those stay as templates.
4. Merge, don't clobber. If the repo already has `AGENTS.md`, `CLAUDE.md` or `.claude/settings.json`, add the team sections to it rather than replacing it. Settings: add the SessionStart hook and keep the existing keys.
5. Fill the roster table in `memory/WHO_IS_WORKING.md` from `team.md`.
6. Commit as `team: workflow scaffold` (including `.claude/skills/`), push, and tell the lead to send teammates `ONBOARDING.md`. Teammates must open Claude Code **in the repo root** so the hook, the agents and the skill load.

### `start`: begin a work session
1. `git status`. If there are uncommitted changes, stop and ask; never overwrite them. Then `git pull`.
2. Read `memory/WHO_IS_WORKING.md`, `memory/CURRENT_STATE.md`, `memory/NEXT_ACTIONS.md`, and your rows in `memory/TASK_BOARD.md`. Check `docs/handover/` for a brief addressed to you. Read only the domain docs the task needs.
3. **Pick a task.** Take one assigned to you on the board or in a brief. If its paths overlap another member's live claim, choose a different task or agree it with them first.
4. **Claim.**
   - Edit only your own section: status `ACTIVE`, task ID, branch, claimed paths, UTC time.
   - Commit only that file as `claim: <member> <task-id>` and push to `main`. This is the only direct commit to `main` a member ever makes.
   - If the push is rejected, pull, re-check for overlap and push again.
5. **Branch.** Create `<member>/<task-id>-<slug>` from the freshly pulled `main`.
6. **Report.** Summarise what you read, name the acceptance criteria, propose the first concrete step and its model. Then build in small tested increments, and stay inside your claimed paths.

### `stop`: end or pause a session
1. Run the task's checks and **keep the actual output**.
2. Review `git diff`: only files inside your claim, no secrets, no stray debug files.
3. Commit on your branch and push. Then open a PR to `main`:
   - Use `gh pr create`.
   - Paste the check output into the PR body.
   - List what you did not do and why. Use a "Not done / why / fix" table, like the one in [references/handover-brief.md](references/handover-brief.md).
4. **Update your section of the board.**
   - Set the status: `REVIEW` (PR open), `PAUSED` (claim kept), `IDLE` (claim cleared) or `DONE`.
   - Push it as `release: <member> <task-id>`.
5. Members don't edit canonical memory directly. Put the memory changes in the PR, or list them for the lead; the lead resolves conflicts at merge.

### `merge` (lead)
1. A merge needs an approved review gate. Protected core paths always get an Opus review first.
2. Check out the branch, merge in `main`, and run the full suite plus the member's checks yourself. A green run on their machine is not enough.
3. Merge (`git merge --no-ff` or through the PR) and push. Then update the task row: `DONE`, the commit, and what was verified ("looked at 1366 and 390 px", "suite 366 passed").
4. Set the member's board section to `DONE (reviewed and merged <sha>)` and write down their next task.
5. Then `sync`.

### `status`
Read-only; a Haiku `Explore` subagent is enough. Report:
- each member's status, task and branch
- claims with no update for **12 h or more**, which the lead may release with a note
- open PRs (`gh pr list`)
- the top 3 items in `NEXT_ACTIONS.md`
- time to the next freeze or deadline, in UTC

## Rules that do not bend
| Rule | Why |
|---|---|
| Claim before editing; a claim counts only once it's pushed | It is the lock between machines |
| Edit only your own board section | Avoids merge conflicts on the lock file |
| Never commit to `main` except your claim/release | The lead merges everything else |
| Protected core paths: lead only, or a named exception with lead review **and** Opus review | That code is what the team is judged on |
| Never edit an existing migration; take a new reserved number | Shared databases already ran the old one |
| Paste real test output in every PR; never write "should work" | Evidence before "done" |
| Every number in docs, deck or UI comes from a recorded result or the API | Judges and reviewers check |
| Secrets live only in `.env`; share them privately; each member has their own test DB schema | Leaked keys and test runs clobbering each other cost hours |
| Model or user text is untrusted: validate it server-side and render it as plain text | Standard trust boundary |
| `/clear` between unrelated tasks; start a fresh session after two failed corrections | Context rot |

## Red flags: stop and fix
- About to edit a file outside your claim: **stop**. Re-claim or ask.
- About to write "done", "passing" or "verified" without running the check in this session: **run it**.
- About to push to `main` with anything but the board file: **stop**. Use a branch.
- About to change a protected path as a member, or without an Opus review as the lead: **stop**.
- A teammate's claim is stale, but under 12 h: **don't release it**. Ask them.
- A date or time is quoted from the hook label: **re-check it in UTC**.

## Writer and reviewer when two AIs share a task
The model doing the implementation is the **writer**. A second model (an Opus `planner`, or GPT/Codex) reviews only: it reports file:line findings with reproducible tests, and it does not edit canonical files. Before switching, the writer fills `memory/AGENT_HANDOFF.md`. A review summary does not count as verified until the writer reproduces each finding or rules on it.

## Updating the skill or the roster
- The canonical copy is `~/.claude/skills/team-workflow/` on the lead's machine. Each repo carries a vendored copy.
- After you edit the canonical copy or `team.md`, re-run `init.sh` in each repo. It skips existing project files and refreshes only the vendored skill. Then commit `.claude/skills/`.
- A roster change also needs a hand edit to the "Team roster" table in that repo's `memory/WHO_IS_WORKING.md`, and in `templates/memory/WHO_IS_WORKING.md`.

## Files this skill ships
- `team.md`: the roster (edit it here; `init` copies it into the repo).
- `scripts/init.sh`: scaffolds without overwriting.
- `templates/`:
  - `AGENTS.md`, `CLAUDE.md`, `ONBOARDING.md`
  - `memory/`: the presence board, memory protocol, index, state, board, next actions, changelog, decision register, handoff, and plan/ADR/session templates
  - `.claude/settings.json`, `.claude/hooks/show-presence.sh`
  - `.claude/agents/`: Explore (Haiku), clerk (Haiku), planner (Opus), implementer (Sonnet, worktree)
- `references/`: the phase plan, the handover brief and the review gate formats, each with a real-shaped example.
