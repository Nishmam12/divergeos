# DivergeOS: novelty review, sharpened concept, and team plan

> Approved concept (2026-12-03). For tasks, owners and dates, `PHASE1_PLAN.md` and `memory/TASK_BOARD.md` win over sections 5-6 below.

## Context
Aethermind 2026 entry. `g:\aethermind ccomp` is empty: no code and no git repo. Round 1 is a **static, interactive Next.js prototype** built on mock data. Backend, database, AI and embedding work is not allowed until **Dec 11, 2026 12:00** (assumed Dhaka = 06:00 UTC; to be confirmed against the rulebook). The lead (Nishmam, `Nishmam12`) asked for four things: a novelty and feasibility review, improvements, and a team workflow under `/team-workflow`. The deadline is set aside for now, so the timeline below is in relative days, gated on the Dec 11 build-phase opening.

---

## 1. Novelty verdict

**The problem is real and has evidence behind it. That is the pitch's strongest asset.**
- Meincke, Nave and Terwiesch (*Nature Human Behaviour*, 2025): ChatGPT-assisted brainstorming produced narrower idea sets, with the drop significant in 37 of 45 comparisons.
- Kumar et al. (CHI 2025): LLM help reduced the diversity of ideas.
- Anderson, Shah and Kreminski (2024): LLM homogenization in human ideation.
- **Counterpoint, Ashkinaze et al. (2025):** heavy AI exposure *raised* collective diversity. So the honest framing is **"measure convergence, don't assume it"**. That is a better pitch anyway, and it matches the spec's "convergence isn't always bad".

**The parts are not new; the combination is.**

| Spec capability | Prior art |
|---|---|
| Independent ideas first, then group work | Brainwriting / Nominal Group Technique (1970s) |
| Semantic map of the solution space | IdeaHound (UIST 2016) |
| Embedding distance used to steer people toward diverse ideas | Directed Diversity (CHI 2021) |
| AI clustering of sticky notes | Miro AI, FigJam AI |
| Embedding + clustering diversity metrics | Several 2024–25 arXiv frameworks |

No commercial tool I found does **provenance-aware convergence tracking across stages**. That is the gap.

The weakness of the spec as written: it is mostly a dashboard that looks back afterwards. A judge's first question will be "Miro already clusters stickies, what's different?"

## 2. Sharpened concept (lead's choice: all three)

These three features are now the differentiators. The static prototype mocks them; the build phase implements them.

1. **AI Default Zone (the wow visual).**
   - Before the session, sample around 30 answers from three or more different LLMs on the same problem statement.
   - Embed them. The zone is their centroid plus a radius at the 80th-percentile distance.
   - The idea map shows the AI's default answers as a grey region, and the team's ideas *drift into it* stage by stage.
   - It turns "AI makes everyone think alike" into something you can see.
   - Metric: **AI-default overlap**, the share of the team's active ideas inside the zone.
   - **Team level only, never per person.** Labelled "distance from the generic AI answer", not originality.
2. **Convergence Attribution.**
   - Every evolution event carries a source: `human_edit | ai_rewrite | merge | discussion | intervention`.
   - Each event's Δ team spread (mean pairwise cosine distance of the active idea set) is credited to its source.
   - Output: "Most of the lost spread came from AI rewrites; merges were neutral."
   - It answers the core claim directly, and only provenance tracking makes it possible. That is the moat.
3. **Diversity Guard (live, not afterwards).**
   - When someone accepts an AI rewrite, show a preview first: "this rewrite moves Idea 6 into the dominant cluster; team spread −X".
   - Offer a **divergent rewrite**: an LLM call constrained away from the dominant cluster centroid, in the style of Directed Diversity.
   - Human-AI collaboration then becomes the product, not just an analytics layer.
4. **Supporting change: suggested lineage, human-confirmed.** Embeddings propose "Final concept F3 descends from Ideas 2 and 6"; a person confirms or rejects. This cuts the friction of manual lineage, which the retention metric depends on.

**Honesty guardrails (these are pitch strengths, not caveats):**
- A session has fewer than 20 ideas, so every metric is shown as an *indicator* with a "how it's computed" drawer.
- Build-phase clustering is agglomerative with a distance threshold, not k-means on 8 points.
- No per-person scores.
- A deliberate-convergence control: "Team chose to converge; parked X because…". It shows in the report as **informed convergence**.

## 3. The demo story (one scenario, used on every page)
Problem: "How might universities make research opportunities more accessible to undergraduates across departments?"

**Five fictional participants** from mixed departments (CSE, Biochemistry, Architecture, Economics, Physics).

**Baseline: 8 original ideas in 4 hand-labelled clusters**

| Cluster | Ideas |
|---|---|
| Discovery & matching | portal, lab map, matching system |
| Peer pathways | mentoring network, shadowing programme |
| New project formats | short interdisciplinary projects, open dataset challenges |
| Faculty access | office hours |

**Final concept set after AI-assisted refinement**
- Four of the five final concepts fall in the Discovery & matching cluster:
  - the platform
  - an in-platform lab map
  - mentoring, rewritten by AI as a "mentor-matching module"
  - office hours, rewritten by AI as a "booking feature"
- The fifth is interdisciplinary micro-projects.

**Fixture targets.** The frontend computes these, and a test asserts them:

| Metric | Baseline | Final |
|---|---|---|
| Cluster sizes | 3/2/2/1 | 4/1 |
| Normalized entropy | 0.953 | 0.722 |
| Top-cluster concentration | 37.5% | 80% |
| AI-default overlap | 25% | 80% |

- **Retention:** 6/8 = 75% (lineage paths exist).
- **Representation gaps:** open dataset challenges, and shadowing.
- **Absorbed:** peer mentoring survived only as a feature; its peer-led mechanism was lost.
- **Attribution:** only two ideas change cluster (mentoring, office hours), and both moved into the dominant cluster by `ai_rewrite`.
- **Metric caveat:** the spec's normalized entropy divides by *non-empty* clusters, so lost directions don't lower it by themselves. Label it "evenness" and always show "directions represented" (4/4 → 2/4) beside it.
- **Open items:** confirm the deadline and build-phase time from the rulebook; read the cited studies directly before the pitch (findings came from search summaries); search commercial competitors more deeply.
- **Lead doc copy:** https://claude.ai/artifact/T2mGBAdS4VEKEoSkzTipQF
- **AI Default Zone:** about 7 hand-authored "generic AI answers" (labelled illustrative). Nearly all are portal or matching variants, and the final set sits mostly inside the zone.

**Interventions, grounded in this data**
1. **Constraint inversion:** "Every final concept needs a software platform. Solve it with no platform."
2. **Underrepresented direction:** revisit research shadowing (the hero intervention).
3. **Alternative user:** design for postgraduates or faculty instead of students.

Accepting #2 creates a new idea, "Cross-department shadowing weeks", which restores a lost direction. Post-intervention: clusters 4/1/1, entropy 0.790, directions 3/4, top-cluster share 66.7%, retention 7/8.

**The 90-second judge path:** landing → demo session → map animates baseline → refined → final, drifting into the AI zone → "what disappeared" → accept the intervention → the map recovers → report.

## 4. Round 1 architecture (static, rule-safe)

**Stack:** Next.js (latest stable, App Router) + TypeScript + Tailwind v4, Framer Motion (restrained), lucide-react, and Zustand (in-memory plus `localStorage` for sessions a user creates). It deploys to Vercel as a normal Next app with **zero server code**.

**Charts and visuals**
- The idea map is a hand-built SVG scatter that uses 2D coordinates from the fixtures.
- Bar and entropy charts use Recharts or plain SVG.

**Report export:** print-styled `/report` plus `window.print()`, so PDF export stays client-side.

**Layout**
```
src/types/          domain types (Participant, ThinkingSession, Idea, IdeaEvolution{source}, IdeaCluster, Intervention, AnalysisSnapshot, AiDefaultZone)   [PROTECTED]
src/data/demo/      the single demo fixture: participants, ideas, evolutions, clusters, snapshots, interventions, AI-zone points                      [PROTECTED]
src/lib/metrics/    pure TS: normalizedEntropy (k=1 handled), concentration, retention (lineage graph), gaps, attribution sums                    [PROTECTED]
src/store/          Zustand session store (local only)
src/components/ui/  design system: tokens, Button, Panel, Tag, StageBar, Drawer, Modal, EmptyState, DemoDataBanner
src/components/     IdeaCard, IdeaDetail, LineageView, IdeaMap, ClusterBars, MetricTile, InterventionCard
src/app/            /  /app  /app/new  /app/session/[id]  .../analysis  .../interventions  .../report
```

**Rule-compliance gates, checked in CI and by hand before every merge**
- No `route.ts` files and no `"use server"`.
- No `fetch(` to external hosts.
- No `.env` keys.
- No Supabase, AI or embedding packages in `package.json`.
- Every analytics view shows a `DemoDataBanner`: "Illustrative demo data. Live analysis arrives in the build phase."

**Design tokens**
- Colours: warm off-white `#F7F5F0`, ink `#16181A`, muted `#6B6F76`, accent green `#4F7A3A` (or a restrained lime), coral `#D9734E`, plus a colour-blind-safe set for the 4–5 cluster colours.
- Type: one editorial serif for headings and Inter or Geist for the UI.
- Spacing scale: 4 px.

## 5. Team workflow setup (Step 1, Sonnet, after approval)
1. **Fix `~/.claude/skills/team-workflow/team.md`** and `templates/memory/WHO_IS_WORKING.md`: Daniel has the **RTX 5060 (8 GB)**, Afnan the **RTX 2070 Super (8 GB)**.
2. **Create the repo:** `git init`, then `gh repo create Nishmam12/divergeos --private`, on branch `main`.
3. **Run `init.sh`**, then fill the slots:

   | Slot | Value |
   |---|---|
   | Project | DivergeOS |
   | Task prefix | `DV` |
   | Deadline / freeze | TBD (left as `TBD`, stated once) |
   | Protected paths | `src/types/**`, `src/data/demo/**`, `src/lib/metrics/**`, `src/lib/session/**` |
   | Migrations | none in Round 1; `0001–0009` reserved for the lead in the build phase |
4. **Scaffold Next.js**, then commit `team: workflow scaffold` and push.
5. **Save project memory:** the Aethermind rule gate, the sharpened concept, and the corrected GPUs.

## 6. Phase plan: Round 1, the static prototype (`docs/plans/PHASE1_PLAN.md`)

**Contract freeze, Day 1 (lead pushes first).** `src/types`, the full demo fixture, `src/lib/metrics` with tests, the design tokens and UI primitives, and the app shell and navigation. Members build only against these. A new field starts out optional.

| ID | Owner | Task |
|---|---|---|
| DV-01 | Nishmam (Opus plans → Sonnet) | Types + demo fixture + metrics with Vitest assertions on the §3 targets |
| DV-02 | Nishmam | Design system primitives + app shell + DemoDataBanner |
| DV-03 | Nishmam | **Analysis dashboard**: IdeaMap with AI Default Zone and stage scrubber, entropy/concentration comparison, attribution chart, gaps list, explanation text. *This is the wow; never cut.* |
| DV-04 | Daniel | Landing page (`/`), with a static preview of the analysis map |
| DV-05 | Daniel | `/app` dashboard + `/app/new` (create session into the local store) |
| DV-06 | Daniel | Session workspace: StageBar, independent-submission view ("hidden until stage ends", n/5 submitted), idea cards, search/filter, detail drawer, lineage view, status marking, add/edit idea, merge, Diversity Guard preview modal (mock) |
| DV-07 | Afnan | `/interventions`: cards with why / related ideas / activity, accept → active → completed, dismiss, "start exploration round" adds the new idea and the post-intervention snapshot |
| DV-08 | Afnan | `/report`: summary, original vs final landscape, timeline, preserved and underexplored ideas, AI contribution overview, interventions, informed-convergence note, print/PDF |
| DV-09 | Afnan | Playwright smoke: full judge path at 1366 and 390 px, console-error check, rule-compliance grep script |
| DV-10 | Daniel | Pitch deck + `docs/claims.md` (every claim, with its citation or "illustrative") |
| DV-11 | Afnan | 90-second demo video of the judge path |
| DV-12 | Nishmam | Review gates, merges, final rule-compliance pass, submission |

**Order of work**
- **Days 1–2:** DV-01 and DV-02. Members start on the fixture branch, using only the types.
- **Days 2–5:** DV-03 through DV-08 in parallel.
- **Day 6:** DV-09 and the fixes.
- **Day 7:** DV-10, DV-11 and the freeze.

**Cut order, if late**

| Owner | Cut first → last | Never cut |
|---|---|---|
| Daniel | landing polish → `/app` team-activity panel → mobile polish of the workspace | submission + workspace core |
| Afnan | video polish → print styling | intervention accept flow |
| Lead | stage-scrubber animation | AI Zone map + attribution |

## 7. Phase 2: the build phase (after Dec 11 12:00; outline, planned in detail later)

**Data and backend**
- Supabase Postgres with pgvector, plus auth.
- Migrations: lead only, numbers `0001+`.

**Analysis service (lead owns the design; Afnan does the integration work)**
- A Python service:
  - Embeddings: `bge-small` / `all-MiniLM`, runs on CPU.
  - Metrics: mean pairwise cosine distance, agglomerative clustering, entropy, and retention through the lineage graph plus a similarity threshold.
  - The AI-zone construction.
- Every number is computed deterministically; LLMs are used only for explanations, divergent rewrites and intervention wording.

**Multi-model AI Default Zone**
- Hosted models, plus local models on the lead's 4070 Ti Super (16 GB).
- 8 GB cards (Daniel's 5060, Afnan's 2070 Super) can run 7–8B models (quantized) for extra zone samples and eval runs.

**Evaluation (Daniel)**
- A pilot with 3 or more real student teams, using the recorded metrics.
- Agreement between suggested and human-confirmed lineage.
- Only recorded numbers go into the deck.

**Other work**
- Diversity Guard live.
- Real PDF export.

## 8. Verification (Round 1)
1. `npm run typecheck`, `npm run lint`, `npm run build`: all clean, with output pasted into each PR.
2. `vitest`: metric functions, plus fixture assertions (0.953 / 0.722, 75% retention, the 2 gaps, attribution counts). The numbers in the UI can't drift from the ideas.
3. Playwright smoke (DV-09):
   - Every route loads.
   - The judge path completes.
   - No console errors.
   - Screenshots at 1366 and 390 px.
4. Rule grep:
   - No `route.ts` and no `use server`.
   - No external `fetch`.
   - No AI, Supabase or embedding dependencies.
5. A manual pass on the deployed Vercel preview before merging to `main`.
