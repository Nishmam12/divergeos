// Pure state transitions. The store wraps these; they never read the clock or make ids,
// so callers pass both in and results are repeatable.

import {
  analyze,
  stageIndex,
} from '@/lib/metrics';
import type {
  AnalysisSnapshot,
  Idea,
  IdeaComment,
  IdeaEvolution,
  IdeaStatus,
  InterventionStatus,
  Participant,
  PreparedChange,
  SessionStage,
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

export const addIdea = (session: ThinkingSession, idea: Idea): ThinkingSession =>
  session.ideas.some((i) => i.id === idea.id) ? session : { ...session, ideas: [...session.ideas, idea] };

export const updateIdea = (session: ThinkingSession, ideaId: string, patch: Partial<Omit<Idea, 'id'>>): ThinkingSession => ({
  ...session,
  ideas: session.ideas.map((idea) => (idea.id === ideaId ? { ...idea, ...patch } : idea)),
});

export const setIdeaStatus = (session: ThinkingSession, ideaId: string, status: IdeaStatus) =>
  updateIdea(session, ideaId, { status });

export const setPreserved = (session: ThinkingSession, ideaId: string, preserved: boolean) =>
  updateIdea(session, ideaId, { preserved });

export const setSessionStage = (session: ThinkingSession, currentStage: SessionStage): ThinkingSession => ({
  ...session,
  currentStage,
});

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
  const sources = new Set(evolution.sourceIdeaIds);
  const ideas = session.ideas.map((i) =>
    sources.has(i.id) && i.retiredAt === undefined ? { ...i, retiredAt: evolution.stage } : i,
  );
  return {
    ...session,
    ideas: idea ? [...ideas, idea] : ideas,
    evolutions: [...session.evolutions, evolution],
    snapshotStage:
      stageIndex(evolution.stage) > stageIndex(session.snapshotStage) ? evolution.stage : session.snapshotStage,
  };
}

export const setInterventionStatus = (
  session: ThinkingSession,
  interventionId: string,
  status: InterventionStatus,
): ThinkingSession => ({
  ...session,
  interventions: session.interventions.map((i) => (i.id === interventionId ? { ...i, status } : i)),
});

/** Marks the intervention completed and adds its prepared result, if it has one. */
export function completeIntervention(session: ThinkingSession, interventionId: string): ThinkingSession {
  const intervention = session.interventions.find((i) => i.id === interventionId);
  if (!intervention) return session;
  const done = setInterventionStatus(session, interventionId, 'completed');
  const outcome = intervention.outcome;
  return outcome ? applyEvolution(done, outcome.evolution, outcome.idea) : done;
}

function guardChange(session: ThinkingSession, previewId: string, choice: 'rewrite' | 'divergent'): PreparedChange | null {
  const preview = session.guardPreviews.find((p) => p.id === previewId);
  if (!preview) return null;
  const target = session.ideas.find((i) => i.id === preview.ideaId);
  // Only an idea that is still active can be rewritten.
  if (!target || target.retiredAt !== undefined) return null;
  const { idea, evolution } = preview[choice];
  const stage = session.snapshotStage;
  return { idea: { ...idea, introducedAt: stage }, evolution: { ...evolution, stage } };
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
