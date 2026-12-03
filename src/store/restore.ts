import { DEMO_SESSION_ID, demoSession } from "@/data/demo";
import type { ThinkingSession } from "@/types";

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

const isSession = (value: unknown): value is ThinkingSession =>
  isRecord(value) &&
  typeof value.id === "string" &&
  ["participants", "ideas", "evolutions", "clusters", "comments", "interventions", "guardPreviews", "parkedDirections"]
    .every((key) => {
      const list = value[key];
      return Array.isArray(list) && list.every(isRecord);
    });

/**
 * Browser storage is untrusted: keep only what still looks like a session, and
 * replace a demo saved from an older fixture.
 */
export function restore(saved: unknown): SavedState {
  const base = freshState();
  if (!isRecord(saved) || !isRecord(saved.sessions)) return base;
  const sessions: SavedState["sessions"] = { ...base.sessions };
  for (const [id, session] of Object.entries(saved.sessions)) {
    if (!isSession(session) || session.id !== id) continue;
    if (id === DEMO_SESSION_ID && saved.demoHash !== DEMO_HASH) continue;
    sessions[id] = session;
  }
  const viewers = isRecord(saved.viewers)
    ? Object.fromEntries(Object.entries(saved.viewers).filter((e): e is [string, string] => typeof e[1] === "string"))
    : {};
  return { sessions, viewers, demoHash: DEMO_HASH };
}
