# Building a screen

Everything is a static export: no server code. Run `npm run dev`, or `npm run build && npm start` to serve the export.

## Inside a session page (`/app/session/[id]/...`)
```tsx
"use client";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import { analyze } from "@/lib/metrics";
import { mergeIdeas } from "@/lib/session";
import { newId, now } from "@/store";

const { session, update, viewerId, setViewer } = useCurrentSession();
const snapshot = analyze(session, session.snapshotStage); // always computed from live state
update((s) => mergeIdeas(s, [a, b], { id: newId("i"), evolutionId: newId("e"), timestamp: now(), note, fields }));
```
The frame already shows the title, problem statement and tabs, waits for browser storage, and handles unknown ids.

## Outside a session (`/app`, `/app/new`)
`useAppStore` from `@/store`: `sessions`, `create(input)` (returns the id), `remove(id)`, `resetDemo()`. Wait for `hydrated` before showing or changing anything.

## Links
Always use `sessionHref(session, view)` from `@/lib/routes`. Sessions created in the browser live at `/app/session/local/?id=...`.

## Shared pieces
- `@/components/ui`: `Button`, `buttonClass`, `Panel`, `Tag`, `OriginTag`, `Segmented`, `StageBar`, `EmptyState`, `DemoDataBanner`, `MetricTile`, `Field`, `inputClass`, `clusterColor`.
- `@/components/ui/dialog`: `Modal`, `Drawer`.
- Colors: `paper`, `surface`, `ink`, `muted`, `line`, `accent`, `coral`, `cluster-1..4`.

## Gotchas
- `/` is outside the app layout: no store and no header there. Use `demoSession` from `@/data/demo` for the landing page (it draws `Threads` from `@/components/threads/Threads`).
- Interactive pieces (`Button` with `onClick`, `Segmented`, `StageBar`, `Modal`, `Drawer`) only work in `"use client"` files.
- Analysis, Interventions and Report are closed by the frame while the stage is `independent`; do not repeat that check.
- New sessions get simulated teammates from `teamSize` (1-12); "You" is first.

## Rules that bite
- Hide others' ideas in the independent stage with `visibleIdeas(session, viewerId)`.
- Show `OriginTag` on every idea.
- Name a cluster in text wherever its color is used.
- Analysis-type views carry `DemoDataBanner`.
- Render user text as plain text; never `dangerouslySetInnerHTML`.

## Pieces from the analysis screen
- `<IdeaMap session={demoSession} stage="final" />` from `@/components/analysis/IdeaMap` draws the idea map. It needs no store, so the landing page can use it. Pass `onSelect` to make points selectable.
- `DemoDataBanner` takes `isDemo={session.isDemo}`; `SNAPSHOT_LABEL` and `ORIGIN_LABEL` give the display names.
- "Set aside on purpose" lives on the analysis tab and writes `session.parkedDirections`. A parked entry stays after its direction comes back, so show it only for directions with no current ideas.
