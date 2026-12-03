// Frontend fixture types for DivergeOS. Not a database schema.
// Everything here must stay JSON-serializable: it is saved to localStorage.

/** Points on the idea timeline, in order. Metrics are computed "at" one of these. */
export const SNAPSHOT_STAGES = ['baseline', 'explored', 'refined', 'final', 'post_intervention'] as const;
export type SnapshotStage = (typeof SNAPSHOT_STAGES)[number];

/** Steps of the session workflow (what the team is doing now). */
export const SESSION_STAGES = ['independent', 'exploration', 'refinement', 'analysis', 'intervention', 'synthesis'] as const;
export type SessionStage = (typeof SESSION_STAGES)[number];

export type OriginType = 'human' | 'ai_assisted' | 'ai_generated';
export type IdeaStatus = 'original' | 'modified' | 'merged' | 'new' | 'parked' | 'underexplored';
export type EvolutionSource = 'human_edit' | 'ai_rewrite' | 'merge' | 'discussion' | 'intervention';
export type ChangeType = 'refine' | 'merge' | 'drop' | 'revive';

/** Position on the idea map, 0-100 on both axes. Hand-placed in Round 1. */
export interface Point {
  x: number;
  y: number;
}

export interface Participant {
  id: string;
  name: string;
  /** Initials shown in the avatar. */
  avatar: string;
  role: string;
  participationStatus: 'invited' | 'drafting' | 'submitted';
}

/**
 * Lineage (parents, history) is not stored on the idea: derive it from
 * `ThinkingSession.evolutions`, the single source of truth.
 */
export interface Idea {
  id: string;
  title: string;
  description: string;
  intendedUser: string;
  problem: string;
  mechanism: string;
  notes?: string;
  /** null when no single person introduced it (merges, AI output). */
  originParticipantId: string | null;
  originType: OriginType;
  status: IdeaStatus;
  /** The team marked this to be kept. */
  preserved: boolean;
  tags: string[];
  /** Absent for ideas that have not been grouped yet. */
  clusterId?: string;
  position?: Point;
  introducedAt: SnapshotStage;
  /** First stage at which the idea is no longer in the active set. */
  retiredAt?: SnapshotStage;
}

export interface IdeaEvolution {
  id: string;
  sourceIdeaIds: string[];
  /** null when the sources were dropped. */
  resultingIdeaId: string | null;
  changeType: ChangeType;
  source: EvolutionSource;
  description: string;
  stage: SnapshotStage;
  /** ISO 8601, UTC. */
  timestamp: string;
}

export interface IdeaCluster {
  id: string;
  name: string;
  description: string;
}

export interface IdeaComment {
  id: string;
  ideaId: string;
  participantId: string;
  text: string;
  timestamp: string;
}

export type InterventionKind =
  | 'reverse_assumption'
  | 'constraint_inversion'
  | 'cross_domain'
  | 'underrepresented_direction'
  | 'opposing_perspective'
  | 'extreme_constraint'
  | 'alternative_user';

export type InterventionStatus = 'suggested' | 'accepted' | 'active' | 'completed' | 'dismissed';

/** A prepared change: the idea and the evolution that would be added together. */
export interface PreparedChange {
  idea: Idea;
  evolution: IdeaEvolution;
}

export interface Intervention {
  id: string;
  kind: InterventionKind;
  title: string;
  reason: string;
  explore: string;
  instructions: string[];
  relatedIdeaIds: string[];
  relatedClusterIds: string[];
  status: InterventionStatus;
  /** Sample result added when the intervention is completed. Pre-written, not generated. */
  outcome?: PreparedChange;
}

/** Diversity Guard: what an AI rewrite would do, next to a divergent alternative. Pre-written. */
export interface DiversityGuardPreview {
  id: string;
  ideaId: string;
  rewrite: PreparedChange;
  divergent: PreparedChange;
}

export interface AiDefaultSample {
  id: string;
  /** Hand-written illustration of a generic AI answer, not real model output. */
  text: string;
  position: Point;
}

export interface AiDefaultZone {
  center: Point;
  radius: number;
  samples: AiDefaultSample[];
}

export interface ParkedDirection {
  clusterId: string;
  reason: string;
  timestamp: string;
}

export interface ThinkingSession {
  id: string;
  title: string;
  problemStatement: string;
  objective: string;
  duration: string;
  constraints: string[];
  teamSize: number;
  status: 'draft' | 'active' | 'completed';
  currentStage: SessionStage;
  /** Latest point reached on the idea timeline. */
  snapshotStage: SnapshotStage;
  createdAt: string;
  isDemo: boolean;
  participants: Participant[];
  ideas: Idea[];
  evolutions: IdeaEvolution[];
  clusters: IdeaCluster[];
  comments: IdeaComment[];
  interventions: Intervention[];
  guardPreviews: DiversityGuardPreview[];
  parkedDirections: ParkedDirection[];
  aiZone?: AiDefaultZone;
  /** Hand-authored sample values, 0-1. Never computed in Round 1; always label as illustrative. */
  illustrativeSpread?: Partial<Record<SnapshotStage, number>>;
}

export interface ClusterShare {
  clusterId: string;
  count: number;
  /** 0-1 of the clustered active ideas. */
  share: number;
}

/** Normalized entropy needs at least two non-empty clusters. */
export type Evenness = { kind: 'none' } | { kind: 'single' } | { kind: 'value'; value: number };

export interface Retention {
  retained: number;
  total: number;
  rate: number;
}

export interface DirectionCoverage {
  represented: number;
  total: number;
}

/** Computed on demand by `analyze`; never stored. */
export interface AnalysisSnapshot {
  stage: SnapshotStage;
  activeCount: number;
  clusterDistribution: ClusterShare[];
  evenness: Evenness;
  directions: DirectionCoverage | null;
  topClusterShare: number | null;
  retention: Retention | null;
  /** Original ideas with nothing descended from them still active. */
  gapIdeaIds: string[];
  /** Original ideas that survive only inside a different cluster. */
  absorbedIdeaIds: string[];
  aiOverlap: number | null;
  illustrativeSpread: number | null;
}

/** One idea that changed direction, was dropped or was brought back, and what caused it. */
export interface DirectionChange {
  evolutionId: string;
  source: EvolutionSource;
  kind: 'moved' | 'dropped' | 'revived';
  ideaId: string;
  /** Absent for an idea that was not grouped. */
  fromClusterId?: string;
  /** The idea it became. Null when dropped. */
  toIdeaId: string | null;
  toClusterId?: string;
}

export interface AttributionRow {
  source: EvolutionSource;
  /** Ideas this source moved into a different cluster. */
  moved: number;
  /** Ideas this source dropped. */
  dropped: number;
  /** Dropped ideas this source brought back. */
  revived: number;
}
