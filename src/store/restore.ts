import { DEMO_SESSION_ID, demoSession } from "@/data/demo";
import type { InterventionStatus, ThinkingSession } from "@/types";

export interface SavedState {
  sessions: Record<string, ThinkingSession>;
  /** Which participant "you" are, per session. */
  viewers: Record<string, string>;
  demoHash: number;
}

/** Changes whenever the demo fixture changes, so nobody has to remember to bump a version. */
export const DEMO_HASH = [...JSON.stringify(demoSession)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 0);

export const freshState = (): SavedState => ({
  sessions: { [DEMO_SESSION_ID]: demoSession },
  viewers: {},
  demoHash: DEMO_HASH,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === "string";
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(isString);

/** What screens read from each kind of record. A record missing these is dropped, not the session. */
const RECORD_CHECKS: Record<string, (r: Record<string, unknown>) => boolean> = {
  participants: (r) => isString(r.id) && isString(r.name),
  ideas: (r) => isString(r.id) && isString(r.title) && strings(r.tags),
  evolutions: (r) => strings(r.sourceIdeaIds) && isString(r.timestamp),
  clusters: (r) => isString(r.id) && isString(r.name),
  interventions: (r) => (INTERVENTION_STATUSES as readonly unknown[]).includes(r.status),
  comments: () => true,
  guardPreviews: () => true,
  parkedDirections: () => true,
};
const INTERVENTION_STATUSES: readonly InterventionStatus[] = ["suggested", "accepted", "active", "completed", "dismissed"];

/** Keeps a session whose own fields are sound, with only its sound records; undefined when it is not one. */
function cleanSession(value: unknown): ThinkingSession | undefined {
  if (!isRecord(value) || !["id", "title", "createdAt", "currentStage", "snapshotStage"].every((k) => isString(value[k]))) return;
  const session = { ...value };
  for (const [key, ok] of Object.entries(RECORD_CHECKS)) {
    const list = value[key];
    if (!Array.isArray(list)) return;
    session[key] = list.filter((r) => isRecord(r) && ok(r));
  }
  return session as unknown as ThinkingSession;
}

/**
 * Browser storage is untrusted: keep only what still looks like a session, and
 * replace a demo saved from an older fixture.
 */
export function restore(saved: unknown): SavedState {
  const base = freshState();
  if (!isRecord(saved) || !isRecord(saved.sessions)) return base;
  const sessions: SavedState["sessions"] = { ...base.sessions };
  for (const [id, session] of Object.entries(saved.sessions)) {
    const clean = cleanSession(session);
    if (!clean || clean.id !== id) continue;
    if (id === DEMO_SESSION_ID && saved.demoHash !== DEMO_HASH) continue;
    sessions[id] = clean;
  }
  const viewers = isRecord(saved.viewers)
    ? Object.fromEntries(Object.entries(saved.viewers).filter((e): e is [string, string] => typeof e[1] === "string"))
    : {};
  return { sessions, viewers, demoHash: DEMO_HASH };
}
