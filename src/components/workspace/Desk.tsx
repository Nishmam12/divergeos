"use client";

// The green desk: one column per theme, cards sitting on it.
import type { ReactNode } from "react";
import { clusterColor } from "@/components/ui";
import type { Idea, ThinkingSession } from "@/types";
import type { DeskColumn } from "./rules";

const surface = "on-desk rounded-md bg-desk p-3 text-desk-ink sm:p-4 print:bg-white print:p-0 print:text-ink";

function emptyText(column: DeskColumn): string {
  if (column.total > 0) return "No matches here.";
  if (column.startedWith === 0) return "No ideas here yet.";
  return `Nothing here now. This direction started with ${column.startedWith}.`;
}

export function Desk({ session, columns, renderCard }: {
  session: ThinkingSession;
  columns: DeskColumn[];
  renderCard: (idea: Idea) => ReactNode;
}) {
  return (
    <div className={surface}>
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((column) => (
          <div key={column.clusterId ?? "loose"} role="group" aria-label={`${column.name} column`} data-column={column.clusterId ?? ""} className="min-w-0">
            {/* Cluster colours only ever sit against white: they vanish into the desk. */}
            <h3
              className="mb-2 rounded-sm border-t-[6px] bg-surface px-2 py-1.5 text-sm text-ink"
              style={{ borderTopColor: clusterColor(session.clusters, column.clusterId) }}
            >
              {column.name} ({column.ideas.length})
            </h3>
            {column.ideas.length > 0 ? (
              <ul className="space-y-3">{column.ideas.map(renderCard)}</ul>
            ) : (
              <p className="rounded-md border-2 border-dashed border-desk-line px-3 py-6 text-center text-sm">{emptyText(column)}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Independent thinking: only the viewer's own ideas, with nothing to group them by yet. */
export function SoloDesk({ ideas, renderCard }: { ideas: Idea[]; renderCard: (idea: Idea) => ReactNode }) {
  return (
    <div className={surface}>
      <ul className="mx-auto max-w-md space-y-3">{ideas.map(renderCard)}</ul>
    </div>
  );
}
