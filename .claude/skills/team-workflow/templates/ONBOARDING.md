# Team Onboarding: {{PROJECT}}

Repo: {{REPO_URL}} · Deadline: **{{DEADLINE_UTC}} UTC** · Build freeze: **{{FREEZE_UTC}} UTC**.
Read `AGENTS.md` (rules for people **and** AI assistants) and `memory/WHO_IS_WORKING.md` before touching anything.

## 1. Set up
You need: Git (with Git Bash on Windows), the GitHub CLI `gh` (logged in), and {{TOOLCHAIN}}.

```bash
git clone {{REPO_URL}}
cd {{REPO_DIR}}
git config user.name "<your GitHub name>"     # the presence board and the skill identify you by this
cp .env.example .env                           # then fill it in; never commit it
{{INSTALL_COMMANDS}}
```

**`.env`:**
- Ask the lead for shared secrets **privately**, not in the repo and not in chat history you can't delete.
- If tests use a shared database, set your **own** test schema/database name (e.g. `TEST_SCHEMA=test_<yourname>`). Two people sharing one will break each other's runs.

**Check it works:** `{{SMOKE_TEST_COMMAND}}`

**Using Claude Code:** open the **repository root** (the folder containing `AGENTS.md`), never its parent. Otherwise the project's settings, agents, hooks and the `team-workflow` skill won't load. On start you should see the team-presence printout. Type `/team-workflow start` to begin.

## 2. How we work together
1. `git pull`, then read `memory/WHO_IS_WORKING.md`.
2. **Claim your task.**
   - Fill in *your own section only*: status ACTIVE, task ID, branch, paths.
   - Commit only that file as `claim: <name> <task-id>` and push to `main`.
   - If the push is rejected, pull and re-check for overlap.
3. Work on a branch named `<name>/<task-id>-<slug>`. Never commit directly to `main`; the claim file is the only exception.
4. When your acceptance criteria are met, open a PR **with the check output pasted in**. The lead reviews and merges.
5. When you stop, set your status to IDLE, PAUSED, REVIEW or DONE and push it (`release: <name> <task-id>`).

**Hands off without lead review:** {{PROTECTED_PATHS}}. Never edit an existing migration; reserved numbers: {{RESERVED_MIGRATIONS}}.

**Briefs from the lead** arrive as `docs/handover/<YOURNAME>_<TOPIC>.md`. Pull, then paste the part below the line into a fresh Claude Code session in the repo root.

**Definition of done:** acceptance criteria met, the checks you ran are passing (output in the PR), and nothing changed outside your claimed paths.

## 3. What is already built
| Area | Where | Notes |
|---|---|---|
| {{AREA}} | `{{PATH}}` | {{NOTES}} |

## 4. Starting tasks
See `docs/plans/{{CURRENT_PHASE_PLAN}}` for your tasks, the timeline and the cut order.

## 5. Who to ask
Anything touching protected paths, merging, or shared secrets: ask the lead. If you are blocked for more than 30 minutes, write it under *Notes / blockers* in your section of `WHO_IS_WORKING.md` and ping the lead.
