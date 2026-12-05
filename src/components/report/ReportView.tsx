"use client";

import Link from "next/link";
import { WhatChanged, WhatDisappeared } from "@/components/analysis/Changes";
import { IdeaMap } from "@/components/analysis/IdeaMap";
import { evennessText, percent } from "@/components/analysis/model";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import {
  Button, DemoDataBanner, EmptyState, ORIGIN_LABEL, OriginTag, Panel, SNAPSHOT_LABEL, Tag, buttonClass,
} from "@/components/ui";
import { activeIdeas, analyze, participation } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import type { AnalysisSnapshot, EvolutionSource, InterventionStatus, ThinkingSession } from "@/types";
import { eventTitle, informedConvergence, originCounts, preservedOriginals, reportStages, timeline } from "./model";

const SOURCE_LABEL: Record<EvolutionSource, string> = {
  human_edit: "Human edit",
  ai_rewrite: "AI rewrite",
  merge: "Merge",
  discussion: "Discussion",
  intervention: "Intervention",
};

const STATUS_LABEL: Record<InterventionStatus, string> = {
  suggested: "Suggested, not taken up",
  accepted: "Accepted",
  active: "In progress",
  completed: "Completed",
  dismissed: "Dismissed",
};

// Each section stays whole on a printed page where it fits.
const SECTION = "print:break-inside-avoid";

const clusterName = (session: ThinkingSession, id?: string) =>
  session.clusters.find((c) => c.id === id)?.name ?? "Not grouped";

function Comparison({ snapshots }: { snapshots: AnalysisSnapshot[] }) {
  const rows: { label: string; value: (s: AnalysisSnapshot) => string }[] = [
    { label: "Active ideas", value: (s) => String(s.activeCount) },
    { label: "Starting directions represented", value: (s) => (s.directions ? `${s.directions.represented} of ${s.directions.total}` : "—") },
    { label: "Largest direction", value: (s) => (s.topClusterShare === null ? "—" : percent(s.topClusterShare)) },
    { label: "Evenness across remaining directions", value: (s) => evennessText(s.evenness) },
    { label: "Starting ideas retained", value: (s) => (s.retention ? `${s.retention.retained} of ${s.retention.total}` : "—") },
    { label: "Ideas inside the AI default zone", value: (s) => (s.aiOverlap === null ? "—" : percent(s.aiOverlap)) },
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-muted">
            <th scope="col" className="py-1.5 pr-2 font-medium">Measure</th>
            {snapshots.map((s) => (
              <th key={s.stage} scope="col" className="py-1.5 pl-2 text-right font-medium">{SNAPSHOT_LABEL[s.stage]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line">
              <th scope="row" className="py-1.5 pr-2 text-left font-normal">{row.label}</th>
              {snapshots.map((s) => (
                <td key={s.stage} className="py-1.5 pl-2 text-right">{row.value(s)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReportView() {
  const { session } = useCurrentSession();

  if (session.ideas.length === 0) {
    return (
      <EmptyState
        title="Nothing to report yet"
        action={<Link href={sessionHref(session)} className={buttonClass("primary")}>Add ideas in the workspace</Link>}
      >
        The report summarises how the team&apos;s ideas changed, so it needs ideas first.
      </EmptyState>
    );
  }

  const stages = reportStages(session);
  const latest = session.snapshotStage;
  const snapshots = stages.map((stage) => analyze(session, stage));
  const start = snapshots[0];
  const end = snapshots[snapshots.length - 1];
  const finalIdeas = activeIdeas(session, latest);
  const kept = preservedOriginals(session, latest);
  const origins = originCounts(session, latest);
  const parked = informedConvergence(session, latest);
  const balance = participation(session);
  const events = timeline(session);
  const hasMap = Boolean(session.aiZone) || session.ideas.some((i) => i.position);

  return (
    <article className="report-sheet panel-surface space-y-5 p-5 sm:p-10 print:space-y-4 print:text-[11pt]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="kicker">Session report{session.isDemo ? " · Demo" : ""}</p>
          <h2 className="mt-2 text-[1.625rem] font-light leading-tight text-ink-bright sm:text-[2.5rem] print:text-xl">{session.title}</h2>
          <p className="mt-1 text-sm text-muted">
            {session.participants.length} people · {session.participants.map((person) => person.name).join(", ")}
          </p>
        </div>
        <Button variant="primary" className="no-print" onClick={() => window.print()}>
          Print or save as PDF
        </Button>
      </div>
      <DemoDataBanner isDemo={session.isDemo} />

      <Panel title="Summary" className={SECTION}>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          <div><dt className="font-medium">Objective</dt><dd className="text-muted">{session.objective || "—"}</dd></div>
          <div><dt className="font-medium">Participants</dt><dd className="text-muted">{session.participants.length}</dd></div>
          <div>
            <dt className="font-medium">Starting ideas</dt>
            <dd className="text-muted">{start.activeCount}, submitted independently</dd>
          </div>
          <div>
            <dt className="font-medium">Ideas now ({SNAPSHOT_LABEL[latest]})</dt>
            <dd className="text-muted">{end.activeCount}</dd>
          </div>
        </dl>
        {start.directions && end.directions && (
          <p className="mt-3 text-sm">
            The team started with {start.directions.total} {start.directions.total === 1 ? "direction" : "directions"} and ends with {end.directions.represented} of them
            represented. {start.retention && end.retention && `${end.retention.retained} of ${end.retention.total} starting ideas live on, unchanged or in a changed form.`}
          </p>
        )}
      </Panel>

      <Panel title="Original and final landscape" className={SECTION}>
        {hasMap ? (
          <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2 print:[&_svg]:max-w-[6cm]">
            <div>
              <h3 className="mb-1 font-medium">{SNAPSHOT_LABEL.baseline}</h3>
              <IdeaMap session={session} stage="baseline" />
            </div>
            <div>
              <h3 className="mb-1 font-medium">{SNAPSHOT_LABEL[latest]}</h3>
              <IdeaMap session={session} stage={latest} />
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Ideas added in this prototype have no map position. The build phase places them from their meaning.
          </p>
        )}
      </Panel>

      <Panel title="Diversity comparison" className={SECTION}>
        <Comparison snapshots={snapshots} />
        <p className="mt-2 text-sm text-muted">
          These describe how ideas are spread across directions, not how creative or good they are.
        </p>
      </Panel>

      <Panel title="How ideas evolved" className={SECTION}>
        {events.length === 0 ? (
          <p className="text-sm text-muted">No changes have been recorded yet.</p>
        ) : (
          <ol className="space-y-2.5 text-sm">
            {events.map((e) => (
              <li key={e.id} className="border-l border-line-strong pl-3">
                <p className="font-medium">{eventTitle(session, e)}</p>
                <p className="text-muted">
                  {SNAPSHOT_LABEL[e.stage]} · {SOURCE_LABEL[e.source]} · {e.description}
                </p>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      <div className="grid items-start gap-4 lg:grid-cols-2 print:grid-cols-1">
        <Panel title="Starting ideas that were kept" className={SECTION}>
          {kept.length === 0 ? (
            <p className="text-sm text-muted">No starting idea is represented any more.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {kept.map(({ idea, livesOnIn }) => (
                <li key={idea.id}>
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {idea.title} <OriginTag origin={idea.originType} />
                    {idea.preserved && <Tag tone="accent">Marked to keep</Tag>}
                  </p>
                  <p className="text-muted">
                    {livesOnIn.length === 0
                      ? "Still in the set as submitted."
                      : `Lives on in ${livesOnIn.map((i) => i.title).join(", ")}.`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className={SECTION}>
          <WhatDisappeared session={session} snapshot={end} />
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2 print:grid-cols-1">
        <Panel title="AI contribution" className={SECTION}>
          <p className="text-sm">
            Of the {finalIdeas.length} {finalIdeas.length === 1 ? "idea" : "ideas"} now: {origins.human} {ORIGIN_LABEL.human.toLowerCase()},{" "}
            {origins.ai_assisted} {ORIGIN_LABEL.ai_assisted}, {origins.ai_generated} {ORIGIN_LABEL.ai_generated}.
          </p>
        </Panel>
        <div className={SECTION}>
          <WhatChanged session={session} stage={latest} />
        </div>
      </div>

      <Panel title="Interventions" className={SECTION}>
        {session.interventions.length === 0 ? (
          <p className="text-sm text-muted">No interventions were suggested for this session.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {session.interventions.map((i) => (
              <li key={i.id}>
                <p className="font-medium">{i.title}</p>
                <p className="text-muted">
                  {STATUS_LABEL[i.status]}.
                  {i.status === "completed" && i.outcome && ` Added "${i.outcome.idea.title}".`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {parked.length > 0 && (
        <Panel title="Informed convergence" className={SECTION}>
          <p className="mb-2 text-sm text-muted">Directions the team chose to set aside, and why.</p>
          <ul className="space-y-2 text-sm">
            {parked.map((p) => (
              <li key={p.clusterId}>
                <p className="font-medium">{clusterName(session, p.clusterId)}</p>
                <p className="text-muted">{p.reason}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Participation balance" className={SECTION}>
        <p className="mb-2 text-sm text-muted">
          Starting ideas per person, in the order people joined. This shows balance only; it is not a ranking or a score.
        </p>
        <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          {balance.map(({ participantId, count }) => (
            <li key={participantId} className="flex justify-between gap-2 border-b border-line py-1">
              <span>{session.participants.find((p) => p.id === participantId)?.name ?? "Unknown"}</span>
              <span className="tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Final concepts" className={SECTION}>
        {finalIdeas.length === 0 ? (
          <p className="text-sm text-muted">No ideas are active at the end.</p>
        ) : (
          <ul className="space-y-2.5 text-sm">
            {finalIdeas.map((idea) => (
              <li key={idea.id}>
                <p className="flex flex-wrap items-center gap-2 font-medium">
                  {idea.title} <OriginTag origin={idea.originType} />
                </p>
                <p className="text-muted">{idea.description}</p>
                <p className="text-muted">Direction: {clusterName(session, idea.clusterId)}.</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <p className="border-t border-line pt-3 text-xs text-muted">
        Generated by DivergeOS from the session record. No individual scores are shown.
      </p>
    </article>
  );
}
