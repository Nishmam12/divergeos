# DivergeOS

**Think together. Don't think alike.**

When a team refines its ideas with the same AI tools, those ideas can drift toward each other, and the unusual ones can quietly drop out. DivergeOS keeps the ideas people had on their own, records how each one changes, shows where the team has narrowed and what disappeared, and suggests ways to go back to it.

Built for Aethermind 2026.

## Where the project stands

This is the **Round 1 static prototype**. It has no backend, database, accounts or AI. Everything runs in the browser on hand-written sample data.

| Screen | Route | Status |
|---|---|---|
| Landing | `/` | Working |
| Sessions and new session | `/app/`, `/app/new/` | Working; sessions are saved in this browser and can be deleted |
| Session workspace | `/app/session/demo-research-access/` | Working; ideas can be moved, merged, kept, set aside and brought back |
| Analysis | `/app/session/demo-research-access/analysis/` | Working |
| Interventions | `/app/session/demo-research-access/interventions/` | Working on the demo session |
| Final report | `/app/session/demo-research-access/report/` | Working; print or save as PDF |

Sessions created in the browser use `/app/session/local/` with `?id=` in the address. They have no map, AI default zone or interventions; those are part of the demo only.

## Try the demo

Live: https://divergeos.nabilishmam3.workers.dev

The sample session asks: *how might universities make research opportunities more accessible to undergraduates across departments?* Five fictional participants submit eight ideas, which the team then narrows to five concepts.

On the analysis screen, press **Step through stages**:

- The idea map shows ideas moving into a grey "AI default zone", with lines from each starting idea to what it became.
- Rings mark ideas that are no longer represented.
- "What changed" lists every move and drop with its source.
- "Set aside on purpose" records why the team let a direction go, because narrowing can be the right call.

Then open **Interventions**, accept "Revisit research shadowing" and complete it. The analysis shows that direction again (3 of 4), and the **Report** adds an "After intervention" column. In the workspace, "Preview an AI rewrite" shows what a rewrite would do before it is accepted.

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
npm run rule-gate   # no server code, external calls or AI/database packages
npm run test:e2e    # first time: npx playwright install chromium
```

## Limits to know about

- Changes are saved only in the current browser (`localStorage`). **Reset demo** restores the sample.
- "Private" independent ideas are hidden by the interface only. There are no accounts, so this is not access control.
- Direction counts depend on how ideas were grouped. With few ideas, one regrouping changes the figures noticeably.
- Diversity of ideas is not creativity, originality, quality or usefulness. DivergeOS does not score or rank people.

## License

MIT. See [LICENSE](LICENSE).

## AI and third-party tools

AI coding assistants helped write the code, tests, documentation and pitch deck. The tool is Claude Code (Anthropic). Commit trailers name Claude Opus 5.5 and Claude Sonnet 5.5. No other AI tool appears in the commit history.

The demo data in `src/data/demo` is fictional and hand-labelled. It is not real participant data.

Open-source tools used, from `package.json`:

- Next.js: framework
- React and React DOM: user interface
- Framer Motion: animation
- Lucide React: icons
- Zustand: state
- Tailwind CSS and @tailwindcss/turbopack: styling and build
- TypeScript, with @types/node, @types/react and @types/react-dom: language and types
- ESLint and eslint-config-next: linting
- Vitest: unit tests
- Playwright: browser tests
- serve: static preview server

Tools outside the project dependencies:

- pptxgenjs, sharp, lucide-react: pitch deck generation (`scripts/deck`, its own package.json)
- Remotion: the 3-minute pitch video (`scripts/video/pitch`, its own package.json)
- ffmpeg: video trimming and adding the voiceover
- LibreOffice: deck PDF export

The prototype makes no external API calls. `npm run rule-gate` checks the source for this.

## More

- [Architecture and build-phase plan](docs/ARCHITECTURE.md)
- [Concept](docs/plans/CONCEPT.md)
- Working on the project: [ONBOARDING.md](ONBOARDING.md) and [AGENTS.md](AGENTS.md)
