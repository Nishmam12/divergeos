# Phase plan format (lead, Opus)

A phase plan splits the next block of work across the three members. Write it at the start of the project and again whenever a milestone lands early or late. Save it as `docs/plans/PHASE<N>_PLAN.md`, add its tasks to `memory/TASK_BOARD.md`, and link it from `ONBOARDING.md` section 4.

## Required sections, in this order

1. **Why.** Two to three sentences: what changed, what the extra time or the squeeze goes into, and what the top priority is (the thing that must ship even if everything else is cut).
2. **Rules that still apply.** Repeat the few that bite in this phase:
   - who may edit the protected paths
   - branch + PR
   - nothing done without test output
   - **build cutoff in UTC**, and what the last day is reserved for (submission or release pack only)
3. **New features.** One table per owner group with the columns: ID | Feature | Closes (which risk or requirement) | Design in one paragraph. The paragraph must be concrete enough that the member's Claude can build it without asking: fields, endpoints, error codes, the invariant it protects.
4. **Contract freeze.** If members build against something the lead is changing (an API shape, a schema, a component library), the lead pushes **the shape first**, on a stated UTC date. Until then, members treat new fields as optional. Write down the exact field names, defaults and response additions. *This one step prevents most cross-member rework.*
5. **Who does what.** One subsection per member. Each subsection names:
   - the task IDs, in order
   - the owned paths
   - what the task is blocked on (keys from the lead, an endpoint from another member) and who unblocks it
6. **Ownership exceptions.** Any protected-path task given to a member, and the extra gate it needs: its own branch, a claim, the lead's review **and** an Opus review, and a reserved migration number.
7. **Timeline.** Day-by-day per member, with dates. End it at the freeze, not the deadline.
8. **Cut order.** For each member, what to drop first if late (e.g. "Playwright smoke test, then PWA polish, then config D"). Mark the items that are **never cut**.
9. **Owner actions (lead).** Registration, sharing secrets privately, credential rotation, the final submission. These are easy to forget because no branch carries them.

## Allocation defaults (from team.md)
- **Lead:** protected-core design, contract freeze, review and merge, final security pass, owner actions. Once the lead has built the foundation, move the remaining work toward the members.
- **Member 2 (Daniel):** UI screens and checks; the user-facing story (deck, technical document); live evaluation numbers.
- **Member 3 (Afnan):** integrations and external systems; evidence or export scripts; the demo video.
- Pair work that tells one story (the deck and the technical document) with the same owner.

## After writing it
- Add every new ID to `TASK_BOARD.md` with the owner and the acceptance criteria.
- Write one handover brief per member (see [handover-brief.md](handover-brief.md)) that points at the plan.
- Run `sync` (Sonnet).
