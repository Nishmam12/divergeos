// "What changed" and "what disappeared", read from the idea lineage.
import { CircleOff, GitMerge, Lightbulb } from "lucide-react";
import Link from "next/link";
import { OriginTag, Panel, buttonClass } from "@/components/ui";
import { activeIdeas, attribution, descendantIds, directionChanges } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import type { AnalysisSnapshot, EvolutionSource, SnapshotStage, ThinkingSession } from "@/types";
import { ideaNumber } from "./model";

const SOURCE_LABEL: Record<EvolutionSource, string> = {
  ai_rewrite: "AI rewrites",
  human_edit: "Human edits",
  merge: "Merges",
  discussion: "Discussion",
  intervention: "Interventions",
};

const title = (session: ThinkingSession, ideaId: string) => session.ideas.find((i) => i.id === ideaId)?.title ?? "Unknown idea";
const cluster = (session: ThinkingSession, clusterId?: string) =>
  session.clusters.find((c) => c.id === clusterId)?.name ?? "Not grouped";

export function WhatChanged({ session, stage }: { session: ThinkingSession; stage: SnapshotStage }) {
  const rows = attribution(session, stage);
  const changes = directionChanges(session, stage);
  const revivals = rows.some((row) => row.revived > 0);
  return (
    <Panel title="What changed the directions">
      {rows.length === 0 ? (
        <p className="text-sm text-muted">No ideas had been changed at this stage.</p>
      ) : (
        <>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left align-bottom text-muted">
                <th scope="col" className="py-1.5 pr-2 font-medium">Source of change</th>
                <th scope="col" className="py-1.5 pr-2 text-right font-medium">Moved to another direction</th>
                <th scope="col" className="py-1.5 text-right font-medium">Dropped</th>
                {revivals && <th scope="col" className="py-1.5 pl-2 text-right font-medium">Brought back</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.source} className="border-b border-line">
                  <th scope="row" className="py-1.5 pr-2 text-left font-normal">{SOURCE_LABEL[row.source]}</th>
                  <td className="py-1.5 pr-2 text-right tabular-nums">{row.moved}</td>
                  <td className="py-1.5 text-right tabular-nums">{row.dropped}</td>
                  {revivals && <td className="py-1.5 pl-2 text-right tabular-nums">{row.revived}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {changes.length > 0 && (
            <ul className="mt-3 space-y-2.5 text-sm">
              {changes.map((change) => (
                <li key={`${change.evolutionId}-${change.ideaId}`}>
                  <p className="font-medium">
                    {title(session, change.ideaId)}
                    {change.toIdeaId && title(session, change.toIdeaId) !== title(session, change.ideaId) && (
                      <> became {title(session, change.toIdeaId)}</>
                    )}
                  </p>
                  <p className="text-muted">
                    {change.kind === "moved" &&
                      `Moved from ${cluster(session, change.fromClusterId)} to ${cluster(session, change.toClusterId)}.`}
                    {change.kind === "dropped" && `Dropped from ${cluster(session, change.fromClusterId)}.`}
                    {change.kind === "revived" && `Brought back into ${cluster(session, change.toClusterId)}.`} Source:{" "}
                    {SOURCE_LABEL[change.source]}.
                  </p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-muted">
            These count what happened at each step. They do not prove that one source caused the group to narrow.
          </p>
        </>
      )}
    </Panel>
  );
}

export function WhatDisappeared({ session, snapshot }: { session: ThinkingSession; snapshot: AnalysisSnapshot }) {
  const { gapIdeaIds, absorbedIdeaIds, stage } = snapshot;
  const ideas = (ids: string[]) => ids.flatMap((id) => session.ideas.find((i) => i.id === id) ?? []);
  const active = activeIdeas(session, stage);
  const nowIn = (ideaId: string) => {
    const lineage = new Set(descendantIds(session, ideaId));
    return active.filter((idea) => lineage.has(idea.id));
  };

  return (
    <Panel title="What disappeared">
      {gapIdeaIds.length === 0 && absorbedIdeaIds.length === 0 ? (
        <p className="text-sm text-muted">
          {snapshot.directions
            ? "Every starting idea is still represented at this stage, in its own direction."
            : "Nothing to compare yet: no ideas are grouped into themes."}
        </p>
      ) : (
        <div className="space-y-4 text-sm">
          {gapIdeaIds.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 font-semibold">
                <CircleOff aria-hidden className="size-4 text-coral" />
                No longer represented
              </h3>
              <ul className="mt-1.5 space-y-2.5">
                {ideas(gapIdeaIds).map((idea) => (
                  <li key={idea.id}>
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      <span>
                        {ideaNumber(session, idea.id)} {idea.title}
                      </span>
                      <OriginTag origin={idea.originType} />
                    </p>
                    <p className="text-muted">
                      {idea.description} Direction: {cluster(session, idea.clusterId)}.
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {absorbedIdeaIds.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 font-semibold">
                <GitMerge aria-hidden className="size-4" />
                Survives only inside another direction
              </h3>
              <ul className="mt-1.5 space-y-2.5">
                {ideas(absorbedIdeaIds).map((idea) => (
                  <li key={idea.id}>
                    <p className="font-medium">
                      {ideaNumber(session, idea.id)} {idea.title}
                    </p>
                    <p className="text-muted">
                      Started in {cluster(session, idea.clusterId)}. Now part of{" "}
                      {nowIn(idea.id).map((i) => `${i.title} (${cluster(session, i.clusterId)})`).join(", ")}.
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-muted">Not represented is not the same as rejected or weak. It is a prompt to check the choice.</p>
          <Link href={sessionHref(session, "interventions")} className={buttonClass("primary", "no-print")}>
            <Lightbulb aria-hidden className="size-4" />
            See ways to revisit these
          </Link>
        </div>
      )}
    </Panel>
  );
}
