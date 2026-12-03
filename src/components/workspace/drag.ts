// What letting go of a card does. Pure: the pointer handling is in useCardDrag.
import { isActive } from "@/lib/metrics";
import type { ThinkingSession } from "@/types";
import { KEPT_REASON } from "./rules";

export type DropTarget = { kind: "column"; clusterId?: string } | { kind: "card"; ideaId: string } | { kind: "tray" };

export type DropAction =
  | { kind: "none" }
  | { kind: "move"; clusterId: string | undefined }
  | { kind: "merge"; ids: [string, string] }
  | { kind: "set_aside" }
  | { kind: "refused"; reason: string };

export function dropAction(session: ThinkingSession, draggedId: string, target: DropTarget): DropAction {
  const active = (id: string) => session.ideas.find((i) => i.id === id && isActive(i, session.snapshotStage));
  const dragged = active(draggedId);
  if (!dragged) return { kind: "none" };

  if (target.kind === "tray") return dragged.preserved ? { kind: "refused", reason: KEPT_REASON } : { kind: "set_aside" };

  if (target.kind === "card") {
    if (target.ideaId === draggedId || !active(target.ideaId)) return { kind: "none" };
    return { kind: "merge", ids: [target.ideaId, draggedId] };
  }

  // The desk shows an unknown theme under "Not grouped", so compare what is shown.
  const shownIn = session.clusters.some((c) => c.id === dragged.clusterId) ? dragged.clusterId : undefined;
  return shownIn === target.clusterId ? { kind: "none" } : { kind: "move", clusterId: target.clusterId };
}
