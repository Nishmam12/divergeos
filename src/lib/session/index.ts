// Pure state transitions. The store wraps these; they never read the clock or make ids,
// so callers pass both in and results are repeatable.

import { analyze, isActive, stageIndex } from '@/lib/metrics';
import type {
  AnalysisSnapshot,
  Idea,
  IdeaCluster,
  IdeaComment,
  IdeaEvolution,
  IdeaStatus,
  InterventionStatus,
  Participant,
  PreparedChange,
  SessionStage,
  SnapshotStage,
  ThinkingSession,
} from '@/types';

export interface NewSessionInput {
  id: string;
  createdAt: string;
  title: string;
  problemStatement: string;
  objective: string;
  duration: string;
  constraints: string[];
  teamSize: number;
  participants?: Participant[];
}

export function createSession({ participants = [], ...input }: NewSessionInput): ThinkingSession {
  return {
    ...input,
    status: 'active',
    currentStage: 'independent',
    snapshotStage: 'baseline',
    isDemo: false,
    participants,
    ideas: [],
    evolutions: [],
    clusters: [],
    comments: [],
    interventions: [],
    guardPreviews: [],
    parkedDirections: [],
  };
}

/**
 * A direction set aside on purpose stops being set aside once a current idea is in it again,
 * so an old reason never attaches to a later loss.
 */
function clearRevivedParks(session: ThinkingSession): ThinkingSession {
  const live = new Set(session.ideas.filter((i) => i.retiredAt === undefined).map((i) => i.clusterId));
  const kept = session.parkedDirections.filter((p) => !live.has(p.clusterId));
  return kept.length === session.parkedDirections.length ? session : { ...session, parkedDirections: kept };
}

const later = (a: SnapshotStage, b: SnapshotStage): SnapshotStage => (stageIndex(a) >= stageIndex(b) ? a : b);

/** Adds the idea as active from the stage the session has reached, whatever its timeline fields say. */
export function addIdea(session: ThinkingSession, idea: Idea): ThinkingSession {
  if (session.ideas.some((i) => i.id === idea.id)) return session;
  const added: Idea = { ...idea, introducedAt: session.snapshotStage };
  delete added.retiredAt;
  return clearRevivedParks({ ...session, ideas: [...session.ideas, added] });
}

/** Timeline fields change only through the evolution helpers. */
export type IdeaPatch = Partial<Omit<Idea, 'id' | 'introducedAt' | 'retiredAt'>>;

export const updateIdea = (session: ThinkingSession, ideaId: string, patch: IdeaPatch): ThinkingSession =>
  clearRevivedParks({
    ...session,
    ideas: session.ideas.map((idea) => (idea.id === ideaId ? { ...idea, ...patch } : idea)),
  });

export const setIdeaStatus = (session: ThinkingSession, ideaId: string, status: IdeaStatus) =>
  updateIdea(session, ideaId, { status });

export const setPreserved = (session: ThinkingSession, ideaId: string, preserved: boolean) =>
  updateIdea(session, ideaId, { preserved });

/** Where each workflow step sits on the idea timeline. Post-intervention opens only by completing one. */
export function snapshotForStage(stage: SessionStage): SnapshotStage {
  if (stage === 'independent') return 'baseline';
  if (stage === 'exploration') return 'explored';
  if (stage === 'refinement') return 'refined';
  return 'final';
}

/**
 * Moves the workflow step. The timeline only moves forward, so "another exploration round"
 * (back to `exploration`) keeps recording changes at the latest point reached.
 */
export const setSessionStage = (session: ThinkingSession, currentStage: SessionStage): ThinkingSession => ({
  ...session,
  currentStage,
  snapshotStage: later(session.snapshotStage, snapshotForStage(currentStage)),
});

export const setParticipationStatus = (
  session: ThinkingSession,
  participantId: string,
  participationStatus: Participant['participationStatus'],
): ThinkingSession => ({
  ...session,
  participants: session.participants.map((p) => (p.id === participantId ? { ...p, participationStatus } : p)),
});

export const addCluster = (session: ThinkingSession, cluster: IdeaCluster): ThinkingSession =>
  session.clusters.some((c) => c.id === cluster.id) ? session : { ...session, clusters: [...session.clusters, cluster] };

export const assignCluster = (session: ThinkingSession, ideaId: string, clusterId: string | undefined) =>
  updateIdea(session, ideaId, { clusterId });

export const addComment = (session: ThinkingSession, comment: IdeaComment): ThinkingSession => ({
  ...session,
  comments: [...session.comments, comment],
});

/**
 * Records one change: refine, merge, revive (needs `idea`) or drop (no `idea`).
 * Sources leave the active set at the evolution's stage unless already gone.
 */
export function applyEvolution(session: ThinkingSession, evolution: IdeaEvolution, idea?: Idea): ThinkingSession {
  if (session.evolutions.some((e) => e.id === evolution.id)) return session;
  // A park saved before reasons were cleared on revival must not outlive this change either.
  session = clearRevivedParks(session);
  const sources = new Set(evolution.sourceIdeaIds);
  const ideas = session.ideas.map((i) =>
    sources.has(i.id) && i.retiredAt === undefined ? { ...i, retiredAt: evolution.stage } : i,
  );
  const next: ThinkingSession = {
    ...session,
    ideas: idea ? [...ideas, idea] : ideas,
    evolutions: [...session.evolutions, evolution],
    snapshotStage:
      stageIndex(evolution.stage) > stageIndex(session.snapshotStage) ? evolution.stage : session.snapshotStage,
  };
  return clearRevivedParks(next);
}

/** Changes to ideas never rewrite the baseline: the earliest they can land is `explored`. */
const changeStage = (session: ThinkingSession): SnapshotStage => later(session.snapshotStage, 'explored');

export interface ChangeInput {
  evolutionId: string;
  timestamp: string;
  /** What happened, in one sentence. */
  note: string;
}

export interface DerivedIdeaInput extends ChangeInput {
  id: string;
  fields: Partial<Omit<Idea, 'id' | 'introducedAt' | 'retiredAt'>> & Pick<Idea, 'title' | 'description'>;
}

/**
 * Marks the team set by hand, carried to a new version. A refine never drops them.
 * A result holding any kept idea is kept. `parked` and `underexplored` follow one idea, not a merge;
 * without one, the status comes from how the version was made.
 */
function handMarks(sources: Idea[], changeType: 'refine' | 'merge', fallback: IdeaStatus): Pick<Idea, 'preserved' | 'status'> {
  const status = sources[0].status;
  const marked = changeType === 'refine' && (status === 'parked' || status === 'underexplored');
  return { preserved: sources.some((s) => s.preserved), status: marked ? status : fallback };
}

/** A new idea that inherits its sources' most common cluster and average map position. */
function derive(
  session: ThinkingSession,
  sources: Idea[],
  input: DerivedIdeaInput,
  changeType: 'refine' | 'merge',
  source: IdeaEvolution['source'],
): ThinkingSession {
  if (session.ideas.some((i) => i.id === input.id)) return session;
  const stage = changeStage(session);
  const clusters = sources.flatMap((s) => (s.clusterId ? [s.clusterId] : []));
  const clusterId = [...clusters].sort(
    (a, b) => clusters.filter((c) => c === b).length - clusters.filter((c) => c === a).length,
  )[0];
  const points = sources.flatMap((s) => (s.position ? [s.position] : []));
  const position = points.length
    ? { x: points.reduce((n, p) => n + p.x, 0) / points.length, y: points.reduce((n, p) => n + p.y, 0) / points.length }
    : undefined;
  const first = sources[0];
  const idea: Idea = {
    intendedUser: first.intendedUser,
    problem: first.problem,
    mechanism: first.mechanism,
    // A person's own edit stays theirs; a merge or an AI rewrite has no single author.
    originParticipantId: changeType === 'refine' && source !== 'ai_rewrite' ? first.originParticipantId : null,
    // AI involvement is never lost: an AI rewrite, or any AI-touched source, stays marked.
    originType: source === 'ai_rewrite' || sources.some((s) => s.originType !== 'human') ? 'ai_assisted' : 'human',
    ...handMarks(sources, changeType, changeType === 'merge' ? 'merged' : 'modified'),
    tags: [...new Set(sources.flatMap((s) => s.tags))],
    clusterId,
    position,
    ...input.fields,
    id: input.id,
    introducedAt: stage,
  };
  const evolution: IdeaEvolution = {
    id: input.evolutionId,
    sourceIdeaIds: sources.map((s) => s.id),
    resultingIdeaId: idea.id,
    changeType,
    source,
    description: input.note,
    stage,
    timestamp: input.timestamp,
  };
  return applyEvolution(session, evolution, idea);
}

/** The ideas for `ids` that can still be changed, or null if any cannot. */
function changeable(session: ThinkingSession, ids: string[]): Idea[] | null {
  const found = [...new Set(ids)].map((id) => session.ideas.find((i) => i.id === id));
  return found.every((i): i is Idea => i !== undefined && isActive(i, session.snapshotStage)) ? found : null;
}

export function mergeIdeas(session: ThinkingSession, sourceIds: string[], input: DerivedIdeaInput): ThinkingSession {
  const sources = changeable(session, sourceIds);
  return sources && sources.length > 1 ? derive(session, sources, input, 'merge', 'merge') : session;
}

export function refineIdea(
  session: ThinkingSession,
  sourceId: string,
  input: DerivedIdeaInput & { source: 'human_edit' | 'ai_rewrite' | 'discussion' },
): ThinkingSession {
  const sources = changeable(session, [sourceId]);
  return sources ? derive(session, sources, input, 'refine', input.source) : session;
}

/** Takes an idea out of the active set. Its record and lineage stay. */
export function dropIdea(session: ThinkingSession, ideaId: string, input: ChangeInput): ThinkingSession {
  if (!changeable(session, [ideaId])) return session;
  return applyEvolution(session, {
    id: input.evolutionId,
    sourceIdeaIds: [ideaId],
    resultingIdeaId: null,
    changeType: 'drop',
    source: 'discussion',
    description: input.note,
    stage: changeStage(session),
    timestamp: input.timestamp,
  });
}

/** Ideas that were set aside and have nothing descended from them: the ones that can be brought back. */
export const setAsideIdeas = (session: ThinkingSession): Idea[] =>
  session.ideas.filter((idea) => {
    const records = session.evolutions.filter((e) => e.sourceIdeaIds.includes(idea.id));
    return records.some((e) => e.changeType === 'drop') && records.every((e) => e.resultingIdeaId === null);
  });

/**
 * Brings a set-aside idea back as a new copy. History is only added to: the drop record stays.
 * The copy counts as a revival, so it is "new" and carries no hand marks.
 */
export function bringBack(
  session: ThinkingSession,
  ideaId: string,
  input: { id: string; evolutionId: string; timestamp: string },
): ThinkingSession {
  const source = setAsideIdeas(session).find((i) => i.id === ideaId);
  if (!source || session.ideas.some((i) => i.id === input.id)) return session;
  const stage = changeStage(session);
  const copy: Idea = { ...source, id: input.id, status: 'new', preserved: false, introducedAt: stage };
  delete copy.retiredAt;
  return applyEvolution(
    session,
    {
      id: input.evolutionId,
      sourceIdeaIds: [source.id],
      resultingIdeaId: copy.id,
      changeType: 'revive',
      source: 'discussion',
      description: 'Brought back by the team.',
      stage,
      timestamp: input.timestamp,
    },
    copy,
  );
}

export const setInterventionStatus = (
  session: ThinkingSession,
  interventionId: string,
  status: InterventionStatus,
): ThinkingSession => ({
  ...session,
  interventions: session.interventions.map((i) => (i.id === interventionId ? { ...i, status } : i)),
});

/**
 * Marks the intervention completed, adds its prepared result if it has one, and opens
 * `post_intervention` so later changes do not alter the `final` record.
 */
export function completeIntervention(session: ThinkingSession, interventionId: string): ThinkingSession {
  const intervention = session.interventions.find((i) => i.id === interventionId);
  if (!intervention) return session;
  const done = setInterventionStatus(session, interventionId, 'completed');
  const outcome = intervention.outcome;
  const next = outcome ? applyEvolution(done, outcome.evolution, outcome.idea) : done;
  return { ...next, snapshotStage: 'post_intervention' };
}

function guardChange(session: ThinkingSession, previewId: string, choice: 'rewrite' | 'divergent'): PreparedChange | null {
  const preview = session.guardPreviews.find((p) => p.id === previewId);
  if (!preview) return null;
  const target = session.ideas.find((i) => i.id === preview.ideaId);
  // Only an idea that is still active can be rewritten.
  if (!target || target.retiredAt !== undefined) return null;
  const { idea, evolution } = preview[choice];
  const stage = session.snapshotStage;
  // Both choices replace the target, so its hand marks move to the prepared idea.
  const marks = handMarks([target], 'refine', idea.status);
  return { idea: { ...idea, ...marks, introducedAt: stage }, evolution: { ...evolution, stage } };
}

export function applyGuardChoice(
  session: ThinkingSession,
  previewId: string,
  choice: 'rewrite' | 'divergent',
): ThinkingSession {
  const change = guardChange(session, previewId, choice);
  return change ? applyEvolution(session, change.evolution, change.idea) : session;
}

/** What the analysis would look like if the choice were accepted. Nothing is changed. */
export function previewGuardChoice(
  session: ThinkingSession,
  previewId: string,
  choice: 'rewrite' | 'divergent',
): { before: AnalysisSnapshot; after: AnalysisSnapshot } | null {
  if (!guardChange(session, previewId, choice)) return null;
  const next = applyGuardChoice(session, previewId, choice);
  return { before: analyze(session, session.snapshotStage), after: analyze(next, next.snapshotStage) };
}

/** "Informed convergence": the team chooses to set a direction aside and says why. */
export const parkDirection = (
  session: ThinkingSession,
  clusterId: string,
  reason: string,
  timestamp: string,
): ThinkingSession => ({
  ...session,
  parkedDirections: [
    ...session.parkedDirections.filter((p) => p.clusterId !== clusterId),
    { clusterId, reason, timestamp },
  ],
});

export const unparkDirection = (session: ThinkingSession, clusterId: string): ThinkingSession => ({
  ...session,
  parkedDirections: session.parkedDirections.filter((p) => p.clusterId !== clusterId),
});

/** While ideas are collected independently, a participant sees only their own. */
export const visibleIdeas = (session: ThinkingSession, viewerId: string): Idea[] =>
  session.currentStage === 'independent'
    ? session.ideas.filter((i) => i.originParticipantId === viewerId)
    : session.ideas;

/** Other tabs list everyone's ideas, so only the workspace is open while ideas are collected independently. */
export const canView = (session: ThinkingSession, view: string): boolean =>
  view === '' || session.currentStage !== 'independent';

/** Stand-in teammates until the build phase adds real accounts. "You" comes first. */
export function simulatedParticipants(teamSize: number): Participant[] {
  const size = Math.min(12, Math.max(1, Math.floor(teamSize) || 1));
  return Array.from({ length: size }, (_, i): Participant => ({
    id: i === 0 ? 'p-you' : `p-${i + 1}`,
    name: i === 0 ? 'You' : `Participant ${i + 1}`,
    avatar: i === 0 ? 'Y' : `P${i + 1}`,
    role: i === 0 ? 'Facilitator' : 'Simulated teammate',
    participationStatus: 'drafting',
  }));
}
