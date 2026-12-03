// What the report shows, worked out from the metrics. No React here.
import { activeIdeas, analyze, descendantIds, originalIdeas, stageIndex } from "@/lib/metrics";
import type { Idea, IdeaEvolution, SnapshotStage, ThinkingSession } from "@/types";

/** The stages the report compares: the start, the final set if reached, and the latest point. */
export function reportStages(session: ThinkingSession): SnapshotStage[] {
  const reached = stageIndex(session.snapshotStage);
  const stages: SnapshotStage[] = ["baseline", ...(reached >= stageIndex("final") ? (["final"] as const) : []), session.snapshotStage];
  return [...new Set(stages)];
}

/** Every recorded change, in the order it happened. */
export const timeline = (session: ThinkingSession): IdeaEvolution[] =>
  [...session.evolutions].sort(
    (a, b) => stageIndex(a.stage) - stageIndex(b.stage) || a.timestamp.localeCompare(b.timestamp),
  );

/** One line for a recorded change. An idea brought back unchanged is not named twice. */
export function eventTitle(session: ThinkingSession, event: IdeaEvolution): string {
  const name = (id: string) => session.ideas.find((i) => i.id === id)?.title ?? 'Unknown idea';
  const from = event.sourceIdeaIds.map(name).join(' + ');
  if (event.resultingIdeaId === null) return `${from} dropped`;
  const to = name(event.resultingIdeaId);
  return event.changeType === 'revive' && to === from ? `${from} brought back` : `${from} → ${to}`;
}

/** Starting ideas still represented at `stage`: unchanged, or living on in the listed ideas. */
export function preservedOriginals(session: ThinkingSession, stage: SnapshotStage) {
  const active = activeIdeas(session, stage);
  return originalIdeas(session).flatMap((idea) => {
    if (active.some((a) => a.id === idea.id)) return [{ idea, livesOnIn: [] as Idea[] }];
    const lineage = new Set(descendantIds(session, idea.id));
    const livesOnIn = active.filter((a) => lineage.has(a.id));
    return livesOnIn.length ? [{ idea, livesOnIn }] : [];
  });
}

/** Active ideas at `stage` by origin, so the AI share of the final set is visible. */
export function originCounts(session: ThinkingSession, stage: SnapshotStage) {
  const active = activeIdeas(session, stage);
  return {
    human: active.filter((i) => i.originType === "human").length,
    ai_assisted: active.filter((i) => i.originType === "ai_assisted").length,
    ai_generated: active.filter((i) => i.originType === "ai_generated").length,
  };
}

/** Parked directions that still have no ideas: the team chose to converge, and said why. */
export function informedConvergence(session: ThinkingSession, stage: SnapshotStage) {
  const active = activeIdeas(session, stage);
  return session.parkedDirections.filter((p) => !active.some((i) => i.clusterId === p.clusterId));
}

export const snapshots = (session: ThinkingSession) => reportStages(session).map((stage) => analyze(session, stage));
