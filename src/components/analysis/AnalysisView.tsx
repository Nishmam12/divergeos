"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import {
  Button, DemoDataBanner, EmptyState, MetricTile, OriginTag, Panel, SNAPSHOT_LABEL, Segmented, Tag, buttonClass,
} from "@/components/ui";
import { NextStep } from "@/components/ui/NextStep";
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

  // Neutral change marker against the start: direction of the number only, no good/bad wording.
  const was = (text: string, delta = 0): ReactNode => {
    if (!compare) return "The starting point.";
    const Icon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : null;
    return (
      <>
        {Icon && <Icon aria-hidden className="mr-1 inline size-4 align-text-bottom" />}
        {Icon && <span className="sr-only">{delta > 0 ? "Higher" : "Lower"} than at the start. </span>}
        Start: {text}.
      </>
    );
  };
  const diff = (now: number | null, then: number | null) => (now === null || then === null ? 0 : now - then);

  const evenVal = (s: typeof snapshot) => (s.evenness.kind === "value" ? s.evenness.value : null);
  const directions = (s: typeof snapshot) => (s.directions ? `${s.directions.represented} of ${s.directions.total}` : "—");
  const share = (n: number | null) => (n === null ? "—" : percent(n));

  return (
    <div className="space-y-5">
      <DemoDataBanner isDemo={session.isDemo} />

      <div className="space-y-3">
        <h2 aria-live="polite" className="max-w-3xl text-[1.625rem] font-light leading-tight tracking-tight text-ink-bright sm:text-[2.5rem]">
          {headline(session, snapshot)}
        </h2>
        {!snapshot.directions && (
          <NextStep action={<Link href={sessionHref(session)} className={buttonClass("primary")}>Group ideas in the workspace</Link>}>
            group ideas into themes in the workspace. Directions, shares and what disappeared are counted from themes.
          </NextStep>
        )}
        {snapshot.directions && (
          <div className="no-print text-sm text-muted">
            <p className="font-medium text-ink">How to read this</p>
            <ol className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
              {["Start with the headline", "Compare the map with the directions", "Check What disappeared, then follow the threads below"].map((text, i) => (
                <li key={text} className="flex items-center gap-2">
                  <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full border border-line-strong text-xs text-lichen">{i + 1}</span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <Panel
          title="Idea map"
          className="lg:col-span-8"
          action={
            <div className="no-print flex max-w-full flex-wrap items-center gap-2">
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
          }
        >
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
        <Panel title="Directions" className="lg:col-span-4" action={<Tag>{SNAPSHOT_LABEL[stage]}</Tag>}>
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
        <MetricTile label="Starting directions represented" value={directions(snapshot)} meter={snapshot.directions && snapshot.directions.represented / snapshot.directions.total} detail={was(directions(start), diff(snapshot.directions?.represented ?? null, start.directions?.represented ?? null))} />
        <MetricTile label="Largest direction" value={share(snapshot.topClusterShare)} meter={snapshot.topClusterShare} detail={was(share(start.topClusterShare), diff(snapshot.topClusterShare, start.topClusterShare))} />
        <MetricTile
          label="Evenness across remaining directions"
          value={evennessText(snapshot.evenness)}
          meter={evenVal(snapshot)}
          detail={<>{was(evennessText(start.evenness), diff(evenVal(snapshot), evenVal(start)))} Ignores directions that are gone.</>}
        />
        <MetricTile
          label="Starting ideas retained"
          value={snapshot.retention ? `${snapshot.retention.retained} of ${snapshot.retention.total}` : "—"}
          meter={snapshot.retention && snapshot.retention.retained / snapshot.retention.total}
          detail="Counts an idea that lives on in a changed form."
        />
        {session.aiZone && (
          <MetricTile
            label="Ideas inside the AI default zone"
            value={share(snapshot.aiOverlap)}
            meter={snapshot.aiOverlap}
            detail={<>{was(share(start.aiOverlap), diff(snapshot.aiOverlap, start.aiOverlap))} The zone is illustrative.</>}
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
        <Panel title="Indicators">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th scope="col" className="py-1.5 pr-2 font-medium">Indicator</th>
                <th scope="col" className="py-1.5 pr-2 text-right font-medium">{SNAPSHOT_LABEL.baseline}</th>
                {compare && <th scope="col" className="py-1.5 text-right font-medium">{SNAPSHOT_LABEL[stage]}</th>}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Directions kept", directions],
                  ["Share of the largest", (s) => share(s.topClusterShare)],
                  ["Evenness", (s) => evennessText(s.evenness)],
                  ["Inside the AI zone", (s) => share(s.aiOverlap)],
                ] as [string, (s: typeof snapshot) => string][]
              ).map(([label, value]) => (
                <tr key={label} className="border-b border-line-soft">
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal">{label}</th>
                  <td className="py-1.5 pr-2 text-right tabular-nums">{value(start)}</td>
                  {compare && <td className="py-1.5 text-right tabular-nums">{value(snapshot)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm text-muted">
            Convergence is not always a problem. These indicators show where it happened so the team can decide.
          </p>
        </Panel>
      </div>

      <WhatDisappeared session={session} snapshot={snapshot} />

      <Panel title="Where each starting idea went">
        <Threads session={session} stage={stage} onSelect={setSelectedId} />
      </Panel>

      {snapshot.directions && (
        <NextStep
          action={<Link href={sessionHref(session, "interventions")} className={buttonClass("primary")}>Go to the interventions</Link>}
        >
          see how the team could reopen the directions it moved away from.
        </NextStep>
      )}

      <Drawer open={methodOpen} onClose={() => setMethodOpen(false)} title="How this is computed">
        <Method session={session} />
      </Drawer>
    </div>
  );
}
