"use client";

// The green desk: one column per theme, cards sitting on it.
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { clusterColor } from "@/components/ui";
import type { Idea, ThinkingSession } from "@/types";
import type { DeskColumn } from "./rules";

// `on-desk` keeps the light-on-dark colours of the desk, whatever surrounds it.
const surface = "on-desk rounded-lg bg-desk p-2 text-desk-ink sm:p-3 print:bg-white print:p-0 print:text-ink";

function emptyText(column: DeskColumn): string {
  if (column.total > 0) return "No matches here.";
  if (column.startedWith === 0) return "No ideas here yet.";
  return `Nothing here now. This direction started with ${column.startedWith}.`;
}

export function Desk({ session, columns, aimedColumn, renderCard }: {
  session: ThinkingSession;
  columns: DeskColumn[];
  /** The column a held card would move to. `null` is "Not grouped"; absent means none. */
  aimedColumn?: string | null;
  renderCard: (idea: Idea) => ReactNode;
}) {
  return (
    <div className={surface}>
      {/* Columns stretch, so the green space under a short one still takes a drop. */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {columns.map((column) => (
          <div key={column.clusterId ?? "loose"} role="group" aria-label={`${column.name} column`} data-column={column.clusterId ?? ""} className={`min-w-0 rounded-lg border border-dashed border-line-strong bg-[rgb(20_24_17/0.25)] p-2 print:bg-white ${aimedColumn === (column.clusterId ?? null) ? "outline-4 outline-offset-2 outline-white outline-dashed" : ""}`}>
            <h3 className="mb-2 flex items-center gap-2 px-1 py-1 text-[13px] text-ink-bright">
              {column.clusterId ? (
                <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: clusterColor(session.clusters, column.clusterId) }} />
              ) : (
                <TriangleAlert aria-hidden className="size-4 shrink-0 text-coral" />
              )}
              <span className="min-w-0 flex-1">{column.name}</span>
              <span className="rounded-pill border border-line-strong px-2 text-[10.5px] text-muted">{column.ideas.length}</span>
            </h3>
            {!column.clusterId && column.ideas.length > 0 && (
              <p className="mb-2 text-sm font-medium">Put these in a theme: drag by the strip, or use the tag button on a card.</p>
            )}
            {column.ideas.length > 0 ? (
              <ul className="space-y-3">{column.ideas.map(renderCard)}</ul>
            ) : (
              <p className="rounded-md border border-dashed border-desk-line px-3 py-6 text-center text-sm">{emptyText(column)}</p>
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
