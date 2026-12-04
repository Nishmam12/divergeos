"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import {
  Button, DemoDataBanner, EmptyState, MetricTile, OriginTag, Panel, SNAPSHOT_LABEL, Segmented, buttonClass,
} from "@/components/ui";
import { Drawer } from "@/components/ui/dialog";
import { analyze, availableStages } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import { Threads } from "@/components/threads/Threads";
import type { SnapshotStage } from "@/types";
import { WhatChanged, WhatDisappeared } from "./Changes";
import { Directions } from "./Directions";
import { IdeaMap } from "./IdeaMap";
import { Method } from "./Method";
import { evennessText, headline, ideaNumber, mapModel, percent } from "./model";

const STEP_MS = 1800;

export function AnalysisView() {
  const { session, update } = useCurrentSession();
  const [picked, setPicked] = useState<SnapshotStage | null>(null);
  const [playing, setPlaying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [methodOpen, setMethodOpen] = useState(false);

  const stages = availableStages(session);
  // Falls back to the latest stage, also after "Reset demo" removes the picked one.
  const stage = picked && stages.includes(picked) ? picked : session.snapshotStage;

  useEffect(() => {
    if (!playing) return;
    const all = availableStages(session);
    const next = all[all.indexOf(stage) + 1];
    const timer = setTimeout(() => (next ? setPicked(next) : setPlaying(false)), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, stage, session]);

  if (session.ideas.length === 0) {
    return (
      <EmptyState
        title="Nothing to analyse yet"
        action={<Link href={sessionHref(session)} className={buttonClass("primary")}>Add ideas in the workspace</Link>}
      >
        The analysis compares the ideas people started with against what the team has now.
      </EmptyState>
    );
  }

  const snapshot = analyze(session, stage);
  const start = analyze(session, "baseline");
  const compare = stage !== "baseline";
  const map = mapModel(session, stage);
  const hasMap = Boolean(session.aiZone) || map.points.length > 0;
  const selected = session.ideas.find((i) => i.id === selectedId);
  const shownSelected =
    selected && (map.points.some((p) => p.idea.id === selected.id) || !hasMap) ? selected : undefined;

  const was = (text: string) => (compare ? `Start: ${text}.` : "The starting point.");
  const directions = (s: typeof snapshot) => (s.directions ? `${s.directions.represented} of ${s.directions.total}` : "—");
  const share = (n: number | null) => (n === null ? "—" : percent(n));

  return (
    <div className="space-y-5">
      <DemoDataBanner isDemo={session.isDemo} />

      <div className="space-y-3">
        <h2 aria-live="polite" className="max-w-3xl text-[1.625rem] font-extrabold leading-tight sm:text-[2.5rem]">
          {headline(session, snapshot)}
        </h2>
        {!snapshot.directions && (
          <div aria-label="Next step" role="region" className="space-y-2 border-l-4 border-ink bg-wash px-3 py-2 text-sm">
            <p><strong>Next step:</strong> group ideas into themes in the workspace. Directions, shares and what disappeared are counted from themes.</p>
            <Link href={sessionHref(session)} className={buttonClass("primary", "no-print")}>
              Group ideas in the workspace
            </Link>
          </div>
        )}
        <div className="no-print flex flex-wrap items-center gap-2">
          {stages.length > 1 ? (
            <>
              <Segmented
                label="Stage"
                value={stage}
                onChange={(value) => {
                  setPlaying(false);
                  setPicked(value);
                }}
                options={stages.map((value) => ({ value, label: SNAPSHOT_LABEL[value] }))}
              />
              <Button
                onClick={() => {
                  if (!playing) setPicked(stages[0]);
                  setPlaying(!playing);
                }}
              >
                {playing ? "Stop" : "Step through stages"}
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted">Only the starting ideas exist so far. Comparisons appear after exploration.</p>
          )}
          <Button variant="quiet" onClick={() => setMethodOpen(true)}>
            How this is computed
          </Button>
        </div>
        {snapshot.directions && (
          <p className="no-print text-sm text-muted">
            How to read this: start with the headline, follow each starting idea in the threads below, then check What disappeared at the bottom.
          </p>
        )}
      </div>

      <Panel title="Where each starting idea went">
        <Threads session={session} stage={stage} onSelect={setSelectedId} />
      </Panel>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Panel title="Idea map" className="lg:col-span-7">
          {hasMap ? (
            <IdeaMap session={session} stage={stage} selectedId={shownSelected?.id} onSelect={setSelectedId} />
          ) : (
            <p className="text-sm text-muted">
              Ideas added in this prototype have no map position. The build phase places them from their meaning.
            </p>
          )}
          <div aria-live="polite" className="mt-3 min-h-16 border-t border-line pt-3 text-sm">
            {shownSelected ? (
              <>
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  <span>
                    {ideaNumber(session, shownSelected.id)} {shownSelected.title}
                  </span>
                  <OriginTag origin={shownSelected.originType} />
                </p>
                <p className="text-muted">{shownSelected.description}</p>
              </>
            ) : (
              <p className="text-muted">{hasMap ? "Select a point or a listed idea to read it." : "Select a listed idea to read it."}</p>
            )}
          </div>
        </Panel>
        <Panel title="Directions" className="lg:col-span-5">
          <Directions
            session={session}
            snapshot={snapshot}
            latest={stage === session.snapshotStage && compare}
            selectedId={shownSelected?.id ?? null}
            onSelect={setSelectedId}
            update={update}
          />
        </Panel>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricTile label="Starting directions represented" value={directions(snapshot)} detail={was(directions(start))} />
        <MetricTile label="Largest direction" value={share(snapshot.topClusterShare)} detail={was(share(start.topClusterShare))} />
        <MetricTile
          label="Evenness across remaining directions"
          value={evennessText(snapshot.evenness)}
          detail={`${was(evennessText(start.evenness))} Ignores directions that are gone.`}
        />
        <MetricTile
          label="Starting ideas retained"
          value={snapshot.retention ? `${snapshot.retention.retained} of ${snapshot.retention.total}` : "—"}
          detail="Counts an idea that lives on in a changed form."
        />
        {session.aiZone && (
          <MetricTile
            label="Ideas inside the AI default zone"
            value={share(snapshot.aiOverlap)}
            detail={`${was(share(start.aiOverlap))} The zone is illustrative.`}
          />
        )}
      </div>
      {snapshot.illustrativeSpread !== null && (
        <p className="text-sm text-muted">
          Semantic spread: {snapshot.illustrativeSpread.toFixed(2)} at this stage
          {compare && start.illustrativeSpread !== null && `, ${start.illustrativeSpread.toFixed(2)} at the start`}. A hand-written
          sample value, not computed.
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <WhatChanged session={session} stage={stage} />
        <WhatDisappeared session={session} snapshot={snapshot} />
      </div>

      <Drawer open={methodOpen} onClose={() => setMethodOpen(false)} title="How this is computed">
        <Method session={session} />
      </Drawer>
    </div>
  );
}
