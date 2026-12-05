// Where each starting idea went, worked out from the idea records. No React here.
import { ideaNumber } from "@/components/analysis/model";
import { SNAPSHOT_LABEL } from "@/components/ui";
import { availableStages, descendantIds, isActive, parentIds, stageIndex, withHeirCluster } from "@/lib/metrics";
import type { Idea, SnapshotStage, ThinkingSession } from "@/types";

export interface ThreadPoint {
  ideaId: string;
  band: number;
  /** Anything not written by a person alone, as on the idea map. */
  ai: boolean;
}

export interface Thread {
  key: string;
  rootId: string;
  /** Same number as the idea map. */
  number: number;
  /** The number; a root's second line gets "5b". */
  label: string;
  /** The root's theme: sets the colour. */
  clusterId?: string;
  /** The root's band, for a line that is never drawn. */
  band: number;
  /** One per stage; null means nothing from this line is active. */
  points: (ThreadPoint | null)[];
  stoppedAt?: SnapshotStage;
  returnedAt?: SnapshotStage;
  sentence: string;
}

export interface ThreadsModel {
  stages: SnapshotStage[];
  bands: { clusterId?: string; name: string }[];
  threads: Thread[];
}

const NOT_REJECTED = "Not represented is not the same as rejected.";

interface Line {
  root: Idea;
  /** Position among the lines of one root. */
  index: number;
  ideas: (Idea | null)[];
}

/**
 * One line per root, following whatever descends from it. A line keeps to the descendants of
 * where it was; a second living descendant starts a line of its own.
 */
function linesFor(session: ThinkingSession, root: Idea, stages: SnapshotStage[]): Line[] {
  const family = new Set([root.id, ...descendantIds(session, root.id)]);
  const lines: Line[] = [{ root, index: 0, ideas: [] }];

  stages.forEach((stage, s) => {
    const living = session.ideas.filter((i) => family.has(i.id) && isActive(i, stage));
    const taken = new Set<string>();
    const next = lines.map((line) => {
      const previous = line.ideas.findLast((i) => i !== null);
      if (!previous) return null;
      const onward = new Set([previous.id, ...descendantIds(session, previous.id)]);
      const found = living.find((i) => onward.has(i.id) && !taken.has(i.id)) ?? null;
      if (found) taken.add(found.id);
      return found;
    });
    // The first line may also pick up a descendant that is not under where it last was.
    if (!next[0]) {
      const found = living.find((i) => !taken.has(i.id)) ?? null;
      if (found) taken.add(found.id);
      next[0] = found;
    }
    lines.forEach((line, i) => line.ideas.push(next[i]));
    for (const idea of living) {
      if (taken.has(idea.id)) continue;
      lines.push({ root, index: lines.length, ideas: [...Array<null>(s).fill(null), idea] });
    }
  });

  return lines;
}

/** Top-to-bottom order: lines that ever hold the same idea sit together, in the order of the first of them. */
export function rowOrder({ threads }: ThreadsModel): Thread[] {
  const shares = (a: Thread, b: Thread) => a.points.some((p, s) => p !== null && b.points[s]?.ideaId === p.ideaId);
  const anchor = (t: Thread) => {
    const first = threads.findIndex((other) => shares(t, other));
    return first < 0 ? threads.indexOf(t) : first;
  };
  return [...threads].sort((a, b) => anchor(a) - anchor(b) || threads.indexOf(a) - threads.indexOf(b));
}

export function threadsModel(session: ThinkingSession): ThreadsModel {
  const stages = availableStages(session);
  const roots = session.ideas.filter((i) => parentIds(session, i.id).length === 0);
  const lines = roots.flatMap((root) => linesFor(session, root, stages));

  const themed = (clusterId: string | undefined) => session.clusters.some((c) => c.id === clusterId);
  const loose = lines.some((line) => [line.root, ...line.ideas].some((i) => i && !themed(withHeirCluster(session, i).clusterId)));
  const bands: ThreadsModel["bands"] = [
    ...session.clusters.map((c) => ({ clusterId: c.id, name: c.name })),
    ...(loose ? [{ name: "Not grouped" }] : []),
  ];
  const bandOf = (idea: Idea) => {
    const { clusterId } = withHeirCluster(session, idea);
    return themed(clusterId) ? session.clusters.findIndex((c) => c.id === clusterId) : session.clusters.length;
  };

  const threads = lines.map((line): Thread => {
    const { root, index, ideas } = line;
    const points = ideas.map((idea): ThreadPoint | null =>
      idea ? { ideaId: idea.id, band: bandOf(idea), ai: idea.originType !== "human" } : null,
    );
    const lastLiving = ideas.findLastIndex((i) => i !== null);
    const stoppedAt =
      ideas[ideas.length - 1] !== null ? undefined : lastLiving >= 0 ? stages[lastLiving + 1] : root.retiredAt;

    // A revival belongs to the line that shows its result, or to the first line if none does.
    const family = new Set(descendantIds(session, root.id));
    const revivals = session.evolutions
      .filter((e) => e.changeType === "revive" && e.resultingIdeaId !== null && family.has(e.resultingIdeaId))
      .filter((e) => stageIndex(e.stage) < stages.length)
      .filter((e) => {
        const holder = lines.find((l) => l.root === root && l.ideas.some((i) => i?.id === e.resultingIdeaId));
        return holder ? holder === line : index === 0;
      });
    const returnedAt = revivals.at(-1)?.stage;
    // Whether the starting idea itself was set aside and returned, or only a later version of it.
    const itself = revivals.some((e) => e.sourceIdeaIds.includes(root.id));

    const number = ideaNumber(session, root.id);
    const label = index === 0 ? `${number}` : `${number}${String.fromCharCode(97 + index)}`;
    const last = lastLiving >= 0 ? ideas[lastLiving]! : undefined;
    const merged = last !== undefined && lines.some((l) => l.root !== root && l.ideas[ideas.length - 1]?.id === last.id);

    let said: string;
    if (!last) said = stoppedAt ? `was added and set aside at ${SNAPSHOT_LABEL[stoppedAt]}. ${NOT_REJECTED}` : "is not active.";
    else if (stoppedAt && returnedAt === stoppedAt) said = `was set aside, brought back and set aside again at ${SNAPSHOT_LABEL[stoppedAt]}. ${NOT_REJECTED}`;
    else if (stoppedAt) said = `stops at ${SNAPSHOT_LABEL[stoppedAt]}. ${NOT_REJECTED}`;
    else if (returnedAt && !itself)
      said = `${merged ? "was merged into" : "became"} "${last.title}", which was set aside and brought back at ${SNAPSHOT_LABEL[returnedAt]}.`;
    else if (returnedAt && last.title === root.title) said = `was set aside and brought back at ${SNAPSHOT_LABEL[returnedAt]}.`;
    else if (returnedAt) said = `was brought back as "${last.title}" at ${SNAPSHOT_LABEL[returnedAt]}.`;
    else if (last.id === root.id) said = "is still as it was written.";
    else if (merged) said = `was merged into "${last.title}".`;
    else said = `became "${last.title}".`;

    return {
      key: `${root.id}:${ideas.find((i) => i !== null)?.id ?? root.id}`,
      rootId: root.id,
      number,
      label,
      clusterId: root.clusterId,
      band: bandOf(root),
      points,
      stoppedAt,
      returnedAt,
      sentence: `${label}. "${root.title}" ${said}`,
    };
  });

  return { stages, bands, threads };
}
