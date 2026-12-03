# Claude Code Instructions: DivergeOS

@AGENTS.md

`AGENTS.md` is the shared project contract. This file holds only the Claude-specific entry steps.

At the start of project work, or run `/team-workflow start`:
0. Run `git pull` and read `memory/WHO_IS_WORKING.md`. Find out which member is working: match `git config user.name` against the roster, and ask if it is unclear. Stay within that member's claimed paths, and update their section on start and stop.
1. Read `memory/INDEX.md`, `memory/CURRENT_STATE.md` and the relevant `memory/TASK_BOARD.md` rows. Check `docs/handover/` for a brief addressed to this member.
2. Follow `memory/MEMORY_PROTOCOL.md`.
3. Inspect the repository state before editing, and protect uncommitted changes.

Name the model (Opus / Sonnet / Haiku) before each step. Quote times in UTC.

Before ending a meaningful session:
- persist what changed, what was tested (with real output), the remaining defects, the decisions made and the next concrete action
- do it through `/team-workflow stop`, or `sync` for the lead

Never store chain-of-thought.

Workflow reference: `.claude/skills/team-workflow/SKILL.md` (claim, branch, PR, handover, review gate, merge).
