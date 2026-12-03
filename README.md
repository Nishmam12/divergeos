# DivergeOS

**Think together. Don't think alike.**

When a team refines its ideas with the same AI tools, those ideas can drift toward each other, and the unusual ones can quietly drop out. DivergeOS keeps the ideas people had on their own, records how each one changes, shows where the team has narrowed and what disappeared, and suggests ways to go back to it.

Built for Aethermind 2026.

## Where the project stands

This is the **Round 1 static prototype**. It has no backend, database, accounts or AI. Everything runs in the browser on hand-written sample data.

| Screen | Route | Status |
|---|---|---|
| Analysis | `/app/session/demo-research-access/analysis/` | Working |
| Landing | `/` | Headline and a link to the demo; full page in progress |
| Sessions and new session | `/app/`, `/app/new/` | In progress |
| Session workspace | `/app/session/demo-research-access/` | In progress |
| Interventions | `/app/session/demo-research-access/interventions/` | In progress |
| Final report | `/app/session/demo-research-access/report/` | In progress |

Sessions created in the browser will use `/app/session/local/` with `?id=` in the address. There is no screen for creating one yet.

## Try the demo

The sample session asks: *how might universities make research opportunities more accessible to undergraduates across departments?* Five fictional participants submit eight ideas, which the team then narrows to five concepts.

On the analysis screen, press **Step through stages**:

- The idea map shows ideas moving into a grey "AI default zone", with lines from each starting idea to what it became.
- Rings mark ideas that are no longer represented.
- "What changed" lists every move and drop with its source.
- "Set aside on purpose" records why the team let a direction go, because narrowing can be the right call.

| Indicator | Independent | Final |
|---|---|---|
| Starting directions represented | 4 of 4 | 2 of 4 |
| Share in the largest direction | 37.5% | 80% |
| Evenness across remaining directions | 0.95 | 0.72 |
| Starting ideas retained | 8 of 8 | 6 of 8 |
| Ideas inside the AI default zone | 25% | 80% |

These figures describe the **sample data only**. They are not research findings. The automated tests check them against the data.

## What is sample data

| Item | In this prototype | Planned for the build phase |
|---|---|---|
| Participants, ideas, history | Fictional, written by hand | Real teams |
| Which direction an idea belongs to | Labelled by hand | Grouped from meaning, with people able to correct it |
| Position on the map | Placed by hand | Derived from embeddings |
| AI default zone and its example answers | Drawn and written by hand | Sampled from several language models |
| "Semantic spread" value | A written sample, never computed | Computed from embeddings |
| Interventions and AI rewrites | Written in advance | Suggested from the session's own history |

The counts, shares, evenness and retention **are** computed, by plain arithmetic over that hand-labelled data.

## Run it

You need Node.js 24 and npm.

```bash
npm ci
npm run dev        # http://localhost:3000
```

To run the static export as it would be deployed:

```bash
npm run build      # writes out/
npm start          # serves out/
```

Checks:

```bash
npm run typecheck
npm run lint
npm test
```

## Limits to know about

- Changes are saved only in the current browser (`localStorage`). **Reset demo** restores the sample.
- "Private" independent ideas are hidden by the interface only. There are no accounts, so this is not access control.
- Direction counts depend on how ideas were grouped. With few ideas, one regrouping changes the figures noticeably.
- Diversity of ideas is not creativity, originality, quality or usefulness. DivergeOS does not score or rank people.

## More

- [Architecture and build-phase plan](docs/ARCHITECTURE.md)
- [Concept](docs/plans/CONCEPT.md)
- Working on the project: [ONBOARDING.md](ONBOARDING.md) and [AGENTS.md](AGENTS.md)
