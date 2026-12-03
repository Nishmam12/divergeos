# Team roster (edit this file when the team changes)

> When you change this table, also update the roster table in `templates/memory/WHO_IS_WORKING.md`, then re-run `init.sh` in each repo (see SKILL.md, "Updating the skill or the roster").

The skill reads this file to work out who is running the session. It matches `git config user.name` (and the commit author) against the **Git identities** column. If nothing matches, ask the user which member they are. Do not guess.

| Member | Role | Git identities (aliases) | Machine / GPU | Good for |
|---|---|---|---|---|
| Nishmam | **Lead**: plans, owns the protected core, reviews and merges every PR, does owner actions (registration, secrets, submission) | `Nishmam12` | Windows 11, RTX 4070 Ti Super (16 GB) | Core/security code, reviews, local-model work, video rendering |
| Daniel | Member 2: product surface, story and docs | `capitalD10`, `capitalD` | RTX 5060 (8 GB) | Frontend, deck, technical document, evaluation runs, tests |
| Afnan Mojumder | Member 3: integrations, evidence and demo | `afnan-mojumder`, `afnan`, `Afnan Mojumder` | RTX 2070 Super (8 GB) | Integrations/adapters, evidence export, demo video, tests |

GPU matters only when a task runs local models or renders video. Hosted-API work runs on every machine, so assign by skill and load, not by GPU.

Lead GitHub account: `Nishmam12` (repos usually live under it, branch `main`).

## Defaults when assigning work
- The lead keeps the design of the protected core, the reviews and merges, and the owner actions. Everything else goes to Members 2 and 3 by default, so the lead isn't the bottleneck.
- Member 2 gets the UI, the user-facing story (deck, docs) and the evaluation numbers.
- Member 3 gets integrations and external systems, the evidence or exports, and the demo video.
- When one of the protected-core exceptions goes to a member, it needs its own branch, a claim, and the lead's review plus an Opus review before merge.

## Communication
- Briefs to teammates are Markdown files under `docs/handover/` named `<MEMBER>_<TOPIC>.md`. Each starts with "**For <name>.** `git pull` on `main`, then paste the section below the line into Claude Code (repository root)."
- Secrets (DB passwords, API keys) are shared **privately**, never through the repo or group chat history.
- If someone is blocked for more than 30 minutes, they write it under *Notes / blockers* in their presence-board section and ping the lead.
