# Review gate format (lead, Opus)

Every member PR passes a review gate before merge. PRs that touch protected core paths get an **Opus** review: in a session on Opus, or through the `planner` subagent with a fresh context. Run the gate in two passes.

## 1. Before the review: the review brief (for risky or large changes)
For a change the lead wrote, or for any change worth a hostile read, write `docs/handover/<TOPIC>_REVIEW_BRIEF.md` first, then give it to the reviewer. The reviewer is a fresh Opus context, another model, or a teammate.

```markdown
# Review brief: <change> (for the Opus pass)
Plan: <link>. Commits: <sha list>.

## Files
<grouped: migrations, backend modules, tests (with counts), frontend, checks>

## Claims to try to break
1. **<invariant in bold>.** Where it is enforced, and the specific ways it could leak (other code paths, races, error paths).
2. …

## Known and accepted (do not re-raise unless you disagree with the reasoning)
<limits the team chose on purpose>

## How to run it
<env vars, test commands, manual checks>
```

"Claims to try to break" is the key section. It turns a vague "please review" into falsifiable statements.

## 2. The review itself
1. `git fetch` and check out the branch. `git diff main...<branch> --stat`: does it stay inside the member's claim? Any change outside it is a finding.
2. Read the diff against the invariants in `AGENTS.md` and the brief.
3. **Re-run the evidence yourself.** That means the full suite, the member's checks, and any external proof (a transaction hash, a deployed URL, a screenshot at the stated widths). Verify on-chain or live claims independently.
4. Classify each finding:
   - **must fix**: safety, correctness, data loss, security
   - **should fix**: robustness, operability
   - **nit**: style, naming; can merge without it

## 3. The findings brief (lead → member)
Save it as `docs/handover/<MEMBER>_REVIEW.md` and push it. The member pastes it into their session on the same branch.

```markdown
# Review of `<member>/<task-id>-<slug>` (<Opus review gate>, <date>)

**For <Member>.** `git pull` on `main`, then paste the section below the line into Claude Code (repository root) on your branch.

---

You are working with <Member> on the branch `<branch>`. The lead's review gate has finished.
**Verdict: <approve | approve after N small fixes | changes required>.** <One line on overall soundness.>
What is right (keep it): <bullet list of the specific things done well, so the fixes don't undo them>.
<Independently verified evidence, e.g. "the first real transfer 0x2c56…9090 was verified over the public RPC".>

Fix the items below on the same branch, each with a test, then push and tell the lead. The lead merges after a green full suite.

## F1 (must fix, <category>): <one-line title>
<Where: file + function. What goes wrong, as a concrete failing scenario (inputs → wrong outcome).>
**Fix:** <exact change; a code sketch if it helps>.
**Test:** <the test that fails now and passes after the fix, including the edge variant>.

## F2 (should fix): …
## N1 (nit): …
```

Rules for findings:
- Number them `F1…` in severity order. Every F has a **Fix** and a **Test**. Nits carry no test.
- Give a failing scenario, not an opinion: "re-org drops the reverted tx, same bytes re-mine and succeed → double spend".
- Say what to keep. Members' Claude sessions otherwise "improve" correct code while fixing something else.

## 4. After the fixes
The member pushes and tells the lead. The lead re-runs the suite on the branch, checks that each F has its test, and runs `merge`. In the task-board row, note "Opus reviewed; F1–F3 fixed".
