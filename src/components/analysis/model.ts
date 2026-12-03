// What the analysis screen shows, worked out from the metrics. No React here.
import { activeIdeas, descendantIds, originalIdeas } from "@/lib/metrics";
import type { AnalysisSnapshot, Evenness, Idea, Point, SnapshotStage, ThinkingSession } from "@/types";

/** A number that stays with an idea across stages, so it can be followed on the map and in lists. */
export const ideaNumber = (session: ThinkingSession, ideaId: string) =>
  session.ideas.findIndex((idea) => idea.id === ideaId) + 1;

export const percent = (share: number) => `${Math.round(share * 1000) / 10}%`;

export const evennessText = (evenness: Evenness) =>
  evenness.kind === "value" ? evenness.value.toFixed(2) : evenness.kind === "single" ? "One direction" : "—";

/** `moved_on`: a starting idea that continues in another form. `dropped`: nothing of it is left. */
export type PointState = "active" | "moved_on" | "dropped";

export interface MapPoint {
  idea: Idea;
  position: Point;
  number: number;
  state: PointState;
  /** Where an idea that came from earlier ones travelled from. */
  driftFrom?: Point;
}

/** Trail from a starting idea to a current idea that came from it. */
export interface MapLink {
  fromId: string;
  toId: string;
  from: Point;
  to: Point;
}

export function mapModel(session: ThinkingSession, stage: SnapshotStage) {
  const active = activeIdeas(session, stage);
  const activeById = new Map(active.map((idea) => [idea.id, idea]));
  const links: MapLink[] = [];
  const gone: MapPoint[] = [];

  for (const original of originalIdeas(session)) {
    if (activeById.has(original.id) || !original.position) continue;
    const heirs = descendantIds(session, original.id).flatMap((id) => activeById.get(id) ?? []);
    gone.push({
      idea: original,
      position: original.position,
      number: ideaNumber(session, original.id),
      state: heirs.length > 0 ? "moved_on" : "dropped",
    });
    for (const heir of heirs) {
      if (heir.position) links.push({ fromId: original.id, toId: heir.id, from: original.position, to: heir.position });
    }
  }

  const current = active.flatMap((idea): MapPoint[] => {
    if (!idea.position) return [];
    const from = links.filter((l) => l.toId === idea.id).map((l) => l.from);
    const driftFrom = from.length
      ? { x: from.reduce((n, p) => n + p.x, 0) / from.length, y: from.reduce((n, p) => n + p.y, 0) / from.length }
      : undefined;
    return [{ idea, position: idea.position, number: ideaNumber(session, idea.id), state: "active", driftFrom }];
  });

  // Current ideas come last so they are drawn on top.
  return { points: [...gone, ...current], links, unplaced: active.length - current.length };
}

/** One plain sentence or two about the stage being looked at. */
export function headline(session: ThinkingSession, snapshot: AnalysisSnapshot): string {
  const { directions, activeCount, topClusterShare, clusterDistribution, stage } = snapshot;
  const ideas = `${activeCount} ${activeCount === 1 ? "idea" : "ideas"}`;
  if (!directions) return `${ideas} so far, none grouped into a direction yet.`;
  const { represented, total } = directions;
  if (stage === "baseline") {
    return `${ideas} to start with, across ${total} ${total === 1 ? "direction" : "directions"}.`;
  }

  const coverage =
    represented === total
      ? total === 1
        ? "The one starting direction is still represented."
        : `All ${total} starting directions are still represented.`
      : `${represented} of the ${total} starting directions ${represented === 1 ? "is" : "are"} still represented.`;

  const top = clusterDistribution.filter((c) => c.share === topClusterShare);
  const name = top.length === 1 ? session.clusters.find((c) => c.id === top[0].clusterId)?.name : undefined;
  return name && topClusterShare !== null
    ? `${coverage} ${percent(topClusterShare)} of grouped ideas are in ${name}.`
    : coverage;
}
