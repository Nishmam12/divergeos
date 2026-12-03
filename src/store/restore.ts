import { DEMO_SESSION_ID, DEMO_VERSION, demoSession } from "@/data/demo";
import type { ThinkingSession } from "@/types";

export interface SavedState {
  sessions: Record<string, ThinkingSession>;
  /** Which participant "you" are, per session. */
  viewers: Record<string, string>;
  demoVersion: number;
}

export const freshState = (): SavedState => ({
  sessions: { [DEMO_SESSION_ID]: demoSession },
  viewers: {},
  demoVersion: DEMO_VERSION,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isSession = (value: unknown): value is ThinkingSession =>
  isRecord(value) &&
  typeof value.id === "string" &&
  ["participants", "ideas", "evolutions", "clusters", "comments", "interventions", "guardPreviews", "parkedDirections"]
    .every((key) => Array.isArray(value[key]));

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
    if (id === DEMO_SESSION_ID && saved.demoVersion !== DEMO_VERSION) continue;
    sessions[id] = session;
  }
  const viewers = isRecord(saved.viewers)
    ? Object.fromEntries(Object.entries(saved.viewers).filter((e): e is [string, string] => typeof e[1] === "string"))
    : {};
  return { sessions, viewers, demoVersion: DEMO_VERSION };
}
