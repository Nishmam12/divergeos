# Handover brief format (lead → member's Claude session)

A handover brief is a Markdown file the member pastes as the **first message** of a fresh Claude Code session opened in the repo root. It must stand on its own: the member's Claude has none of the lead's chat context.

Save it as `docs/handover/<MEMBER>_<TOPIC>.md` (e.g. `DANIEL_UI.md`, `AFNAN_PHASE3.md`). Commit and push it to `main` together with the board update (lead commit). Then tell the member the file name.

## Shape

```markdown
# <Topic>: <one-line goal> (<Member name>)

**For <Member>.** `git pull` on `main`, then paste everything below the line into Claude Code (repository root).
<If it is a first-time brief: "Finish setup first (ONBOARDING.md section 1). Replace <NAME> with your name in lowercase.">

---

You are working with <Member>, Member <N> of a 3-person team, on **<Project>**. <One sentence on the goal of this
piece of work.> The freeze is **<UTC time> (<local>)**; open the PR by <UTC time> so there is time to fix.

## Read first, in this order
1. `AGENTS.md` and `CLAUDE.md`
2. <the plan or spec section that defines this work>
3. <the 1-3 existing files to copy the pattern from>, e.g. "Read MandateView.tsx and AskView.tsx as the examples"
4. `memory/WHO_IS_WORKING.md`: check nobody else claims these paths

## Rules that are not negotiable
- Claim first: edit only your section of the board, commit as `claim: <name> <task-id>` and push to `main`.
- One branch: `<name>/<task-id>-<slug>`. PR with the check output pasted in. The lead merges.
- Hands off: <protected paths, plus files the lead owns in this round>. If the task seems to need them, stop and ask.
- Secrets only in `.env`; your own test schema `<…>_<name>`.
- Untrusted text is rendered as plain text. Numbers come from the API or a recorded result.
- Ask, don't guess, when a decision belongs to the lead.

## Your tasks, in order
1. **<ID> <title>** (paths: `…`). What to build, in concrete terms: endpoints, fields, components, error codes.
   Acceptance: <observable criteria>. Test: <the exact test that proves it>.
2. …

## Check before you push (paste the output in the PR)
```
<exact commands, from the right directory, with the setup they need>
```
<What "pass" looks like, e.g. "must print ALL CHECKS PASS", plus a manual look ("then look at it at 1366 and 390 px").>

## Behaviour to keep
<Anything that must not change while restyling or refactoring: the same endpoints, the same permission checks.>

## If you are behind
Cut in this order: <a>, <b>, <c>. Never cut: <x>.

## How to work with me
Start by summarising what you read and proposing the first concrete step. Build in small tested increments. Before
calling anything done, run it and show me the output.
```

## What makes a brief good (lessons from earlier rounds)
- **Name the example files** to copy from. This cuts style drift more than any written rule does.
- **Give the exact check commands and their pass string.** A member who can't run the check will mark work done without it.
- **List which files the lead owns this round** (shared shell, design tokens, the API client), not only the permanent protected paths.
- **State the freeze in UTC, plus a PR time some hours earlier.**
- When two members build in parallel, put a **"Who builds what" table** at the top: owner | files/screens | branch.

## The member's report back (the reverse direction)
When a member's session can't finish something, it writes `docs/handover/<MEMBER>_REPORT.md` or puts the same content in the PR body:

| Branch | Task | check 1 | check 2 | build |
|---|---|---|---|---|

followed by a **Not done / Why / Fix** table. Every row has to say who or what unblocks it. Stacked branches list their merge order.
