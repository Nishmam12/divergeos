// Deterministic arithmetic over hand-labelled clusters and hand-placed map points.
// No embeddings, no AI. These describe distribution, not creativity or quality.

import {
  SNAPSHOT_STAGES,
  type AnalysisSnapshot,
  type AttributionRow,
  type ClusterShare,
  type DirectionChange,
  type DirectionCoverage,
  type Evenness,
  type Idea,
  type Retention,
  type SnapshotStage,
  type ThinkingSession,
} from '@/types';

export const stageIndex = (stage: SnapshotStage): number => SNAPSHOT_STAGES.indexOf(stage);

export function isActive(idea: Idea, stage: SnapshotStage): boolean {
  const at = stageIndex(stage);
  return stageIndex(idea.introducedAt) <= at && (idea.retiredAt === undefined || stageIndex(idea.retiredAt) > at);
}

/**
 * A change of group applies at every stage: an idea retired before anyone grouped it takes the
 * group of its nearest later version. An idea with its own group, or no grouped heir, is returned as is.
 */
export function withHeirCluster(session: ThinkingSession, idea: Idea): Idea {
  if (idea.clusterId) return idea;
  const heir = descendantIds(session, idea.id)
    .map((id) => session.ideas.find((i) => i.id === id))
    .find((i) => i?.clusterId);
  return heir ? { ...idea, clusterId: heir.clusterId } : idea;
}

export const activeIdeas = (session: ThinkingSession, stage: SnapshotStage): Idea[] =>
  session.ideas.filter((idea) => isActive(idea, stage)).map((idea) => withHeirCluster(session, idea));

/** Stages worth showing: up to the latest one the session has reached. */
export const availableStages = (session: ThinkingSession): SnapshotStage[] =>
  SNAPSHOT_STAGES.slice(0, stageIndex(session.snapshotStage) + 1);

/** The starting ideas, each with the group it counts in (see `withHeirCluster`). */
export const originalIdeas = (session: ThinkingSession): Idea[] =>
  session.ideas.filter((idea) => idea.introducedAt === 'baseline').map((idea) => withHeirCluster(session, idea));

export const parentIds = (session: ThinkingSession, ideaId: string): string[] =>
  session.evolutions.filter((e) => e.resultingIdeaId === ideaId).flatMap((e) => e.sourceIdeaIds);

export const ideaHistory = (session: ThinkingSession, ideaId: string) =>
  session.evolutions.filter((e) => e.resultingIdeaId === ideaId || e.sourceIdeaIds.includes(ideaId));

/** Every idea descended from `ideaId`, following lineage over any number of steps. */
export function descendantIds(session: ThinkingSession, ideaId: string): string[] {
  const seen = new Set<string>([ideaId]);
  const queue = [ideaId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const evolution of session.evolutions) {
      const next = evolution.resultingIdeaId;
      if (next !== null && !seen.has(next) && evolution.sourceIdeaIds.includes(current)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  seen.delete(ideaId);
  return [...seen];
}

export function clusterDistribution(session: ThinkingSession, stage: SnapshotStage): ClusterShare[] {
  const active = activeIdeas(session, stage);
  const counts = session.clusters.map((cluster) => ({
    clusterId: cluster.id,
    count: active.filter((idea) => idea.clusterId === cluster.id).length,
  }));
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  return counts.map((c) => ({ ...c, share: total === 0 ? 0 : c.count / total }));
}

/** H / log(k) over the k non-empty clusters. */
export function normalizedEntropy(counts: number[]): Evenness {
  const filled = counts.filter((n) => n > 0);
  if (filled.length === 0) return { kind: 'none' };
  if (filled.length === 1) return { kind: 'single' };
  const total = filled.reduce((sum, n) => sum + n, 0);
  const entropy = filled.reduce((sum, n) => sum - (n / total) * Math.log(n / total), 0);
  return { kind: 'value', value: entropy / Math.log(filled.length) };
}

/** Of the clusters the original ideas occupied, how many still hold an active idea. */
export function directionCoverage(session: ThinkingSession, stage: SnapshotStage): DirectionCoverage | null {
  const baseline = new Set(originalIdeas(session).flatMap((idea) => (idea.clusterId ? [idea.clusterId] : [])));
  if (baseline.size === 0) return null;
  const active = new Set(activeIdeas(session, stage).map((idea) => idea.clusterId));
  return { represented: [...baseline].filter((id) => active.has(id)).length, total: baseline.size };
}

export function topClusterShare(distribution: ClusterShare[]): number | null {
  const top = Math.max(0, ...distribution.map((c) => c.share));
  return top === 0 ? null : top;
}

/** The idea itself and its descendants that are active at `stage`. */
function survivors(session: ThinkingSession, idea: Idea, stage: SnapshotStage): Idea[] {
  const lineage = new Set([idea.id, ...descendantIds(session, idea.id)]);
  return activeIdeas(session, stage).filter((candidate) => lineage.has(candidate.id));
}

export function retention(session: ThinkingSession, stage: SnapshotStage): Retention | null {
  const originals = originalIdeas(session);
  if (originals.length === 0) return null;
  const retained = originals.filter((idea) => survivors(session, idea, stage).length > 0).length;
  return { retained, total: originals.length, rate: retained / originals.length };
}

export const gapIdeaIds = (session: ThinkingSession, stage: SnapshotStage): string[] =>
  originalIdeas(session)
    .filter((idea) => survivors(session, idea, stage).length === 0)
    .map((idea) => idea.id);

export const absorbedIdeaIds = (session: ThinkingSession, stage: SnapshotStage): string[] =>
  originalIdeas(session)
    .filter((idea) => {
      const alive = survivors(session, idea, stage);
      return (
        idea.clusterId !== undefined &&
        alive.length > 0 &&
        alive.every((s) => s.clusterId !== undefined && s.clusterId !== idea.clusterId)
      );
    })
    .map((idea) => idea.id);

/** Share of active, placed ideas that sit inside the illustrative AI Default Zone. */
export function aiOverlap(session: ThinkingSession, stage: SnapshotStage): number | null {
  const zone = session.aiZone;
  if (!zone) return null;
  const placed = activeIdeas(session, stage).flatMap((idea) => (idea.position ? [idea.position] : []));
  if (placed.length === 0) return null;
  const inside = placed.filter((p) => Math.hypot(p.x - zone.center.x, p.y - zone.center.y) <= zone.radius);
  return inside.length / placed.length;
}

export function analyze(session: ThinkingSession, stage: SnapshotStage): AnalysisSnapshot {
  const distribution = clusterDistribution(session, stage);
  return {
    stage,
    activeCount: activeIdeas(session, stage).length,
    clusterDistribution: distribution,
    evenness: normalizedEntropy(distribution.map((c) => c.count)),
    directions: directionCoverage(session, stage),
    topClusterShare: topClusterShare(distribution),
    retention: retention(session, stage),
    gapIdeaIds: gapIdeaIds(session, stage),
    absorbedIdeaIds: absorbedIdeaIds(session, stage),
    aiOverlap: aiOverlap(session, stage),
    illustrativeSpread: session.illustrativeSpread?.[stage] ?? null,
  };
}

const evolutionsUpTo = (session: ThinkingSession, stage: SnapshotStage) =>
  session.evolutions.filter((e) => stageIndex(e.stage) <= stageIndex(stage));

/**
 * Every drop, every revival, and every other change that moved an idea into another cluster,
 * up to `stage`. A revival counts only as a revival, whichever cluster it lands in.
 */
export function directionChanges(session: ThinkingSession, stage: SnapshotStage): DirectionChange[] {
  const clusterOf = new Map(session.ideas.map((idea) => [idea.id, idea.clusterId]));
  return evolutionsUpTo(session, stage).flatMap((evolution) =>
    evolution.sourceIdeaIds.flatMap((ideaId): DirectionChange[] => {
      const base = { evolutionId: evolution.id, source: evolution.source, ideaId, fromClusterId: clusterOf.get(ideaId) };
      if (evolution.changeType === 'drop') return [{ ...base, kind: 'dropped', toIdeaId: null }];
      const toIdeaId = evolution.resultingIdeaId;
      if (toIdeaId === null) return [];
      const toClusterId = clusterOf.get(toIdeaId);
      if (evolution.changeType === 'revive') return [{ ...base, kind: 'revived', toIdeaId, toClusterId }];
      const moved = base.fromClusterId !== undefined && toClusterId !== undefined && base.fromClusterId !== toClusterId;
      return moved ? [{ ...base, kind: 'moved', toIdeaId, toClusterId }] : [];
    }),
  );
}

/** One row per source that changed anything up to `stage`, including rows whose counts are all zero. */
export function attribution(session: ThinkingSession, stage: SnapshotStage): AttributionRow[] {
  const changes = directionChanges(session, stage);
  const sources = new Set(evolutionsUpTo(session, stage).map((e) => e.source));
  return [...sources].map((source) => ({
    source,
    moved: changes.filter((c) => c.source === source && c.kind === 'moved').length,
    dropped: changes.filter((c) => c.source === source && c.kind === 'dropped').length,
    revived: changes.filter((c) => c.source === source && c.kind === 'revived').length,
  }));
}

/** Original ideas per participant. For balance only: never rank or score people with it. */
export const participation = (session: ThinkingSession): { participantId: string; count: number }[] =>
  session.participants.map((p) => ({
    participantId: p.id,
    count: originalIdeas(session).filter((idea) => idea.originParticipantId === p.id).length,
  }));
