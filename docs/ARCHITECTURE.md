# Architecture

Two parts: what is built now (Round 1), and what is planned once the competition's build phase opens. Nothing in the second part exists yet.

## Built now: a static prototype

Next.js (App Router), TypeScript, Tailwind CSS and Zustand. `next build` produces plain files (`output: "export"`), so there is no server code.

```
src/data/demo        one hand-written sample session
        |
src/store            Zustand, saved to localStorage in this browser
        |
src/lib/session      pure state changes: add, merge, refine, drop, revive, set aside
src/lib/metrics      pure arithmetic over a session at a point on its timeline
        |
src/components, src/app     screens
```

| Folder | Holds |
|---|---|
| `src/types` | Data shapes used by the screens. Not a database schema |
| `src/data/demo` | The sample session |
| `src/lib/metrics` | Every analysis figure |
| `src/lib/session` | Every change to a session |
| `src/store` | Local state. Saved data is checked on load, and a session without the expected shape is discarded |
| `src/components` | Shared interface pieces and screen components |
| `src/app` | Routes |

### How history is kept

Refining, merging, dropping and reviving never overwrite an idea. The old idea is retired and a record is added naming its source ideas, the resulting idea (none for a drop), the kind of change and where it came from (human edit, AI rewrite, merge, discussion, intervention). Lineage, retention, attribution and "what disappeared" are all read from those records. Editing an idea's text, status or group is different: it updates the idea in place, and a change of group applies at every stage. An idea retired before anyone grouped it counts in the group of its nearest later version (`withHeirCluster` in `src/lib/metrics`). A direction set aside on purpose stops being set aside once it holds a current idea again.

### What the numbers mean

All are computed for one point on the timeline, over the ideas current at that point.

| Number | Definition |
|---|---|
| Directions represented | Of the groups the starting ideas covered, how many still hold a current idea |
| Largest direction | Share of grouped current ideas in the biggest group |
| Evenness | Normalised entropy over the groups that still have ideas, 0 to 1. A lost group does not lower it, so it is always shown beside directions represented |
| Retained | Starting ideas that are current, or have a current descendant |
| No longer represented | Starting ideas with neither |
| Survives only inside another direction | Starting ideas whose descendants all sit in a different group |
| Inside the AI default zone | Share of current, placed ideas within the zone's circle |

The competition rules keep AI, embedding and clustering work out of Round 1. Groups, map positions and the zone are therefore hand-made, and the interface says so.

## Planned for the build phase

This is the current intention. Models and services will be chosen after measuring latency, cost and quality.

| Part | Plan |
|---|---|
| Data and accounts | Supabase: Postgres with pgvector, and authentication |
| Analysis service | Python. Small sentence-embedding models that run on a CPU; agglomerative clustering with a distance threshold |
| Semantic spread | Mean pairwise cosine distance between current ideas |
| AI default zone | Sample answers to the same problem from several language models, then take their centre and a radius that covers most of them |
| Language model use | Explanations, divergent rewrites and intervention wording only. Numbers stay deterministic |
| Lineage | The system proposes that one idea descends from others; a person confirms or rejects |
| Diversity Guard | Before an AI rewrite is accepted, show how it would change the directions, next to an alternative that moves away from the dominant one |

Open questions we expect to test: whether groupings from short idea texts are stable enough to act on, how much the zone depends on which models are sampled, and whether teams find the interventions useful.

## Privacy and fair use

| Commitment | Now | Build phase |
|---|---|---|
| Independent ideas stay private until collection ends | Interface only; the full workspace is in progress | Enforced by access rules |
| AI contributions are distinguishable from human ones | Origin recorded and shown | Same, recorded at the source |
| No individual creativity scores or rankings | None exist | None planned |
| People can see how indicators are calculated | "How this is computed" on the analysis screen | Same |
| Users control deletion and export of their ideas | Sessions made in the browser can be deleted. No export, and no delete for a single idea. Data stays in their browser | Required before real use |
| Private brainstorming data is not used to train external models without consent | No data leaves the browser through the app | Required before real use |

Similarity between two ideas is not evidence of copying or of a lack of originality.
