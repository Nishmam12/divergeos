import type { ThinkingSession } from "@/types";

export type SessionView = "" | "analysis" | "interventions" | "report";

/**
 * The site is static, so only the demo has its own path. Sessions created in the
 * browser share the `local` pages and carry their id in the query string.
 */
export function sessionHref(session: Pick<ThinkingSession, "id" | "isDemo">, view: SessionView = ""): string {
  const tail = view ? `${view}/` : "";
  return session.isDemo
    ? `/app/session/${session.id}/${tail}`
    : `/app/session/local/${tail}?id=${encodeURIComponent(session.id)}`;
}
