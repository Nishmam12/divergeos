// What has happened to an intervention's related ideas since it was written.
import { descendantIds, isActive } from "@/lib/metrics";
import type { IdeaEvolution, ThinkingSession } from "@/types";

/** The record that brought this idea back, while what came back is still active. */
export function revivalOf(session: ThinkingSession, ideaId: string): IdeaEvolution | undefined {
  const active = (id: string) => session.ideas.some((i) => i.id === id && isActive(i, session.snapshotStage));
  return session.evolutions.findLast(
    (e) =>
      e.changeType === "revive" &&
      e.resultingIdeaId !== null &&
      e.sourceIdeaIds.includes(ideaId) &&
      [e.resultingIdeaId, ...descendantIds(session, e.resultingIdeaId)].some(active),
  );
}
