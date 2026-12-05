"use client";

// Ideas that were set aside, kept in sight so they can come back.
import { Archive, Undo2 } from "lucide-react";
import { clusterColor } from "@/components/ui";
import type { Idea, ThinkingSession } from "@/types";

export function Tray({ session, ideas, onBringBack }: {
  session: ThinkingSession;
  ideas: Idea[];
  onBringBack: (idea: Idea) => void;
}) {
  const reason = (idea: Idea) =>
    session.evolutions.findLast((e) => e.changeType === "drop" && e.sourceIdeaIds.includes(idea.id))?.description;

  return (
    <section aria-label="Set aside" data-drop="tray" className="panel-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-1.5 text-lg text-ink-bright"><Archive aria-hidden className="size-4" />Set aside ({ideas.length})</h2>
      <p className="mt-0.5 text-[13px] text-muted">
        {ideas.length === 0 ? "Nothing has been set aside." : "Out of the active ideas, still in the history. Not rejected."}
      </p>
      {ideas.length > 0 && (
        <ul className="on-desk mt-3 grid gap-3 rounded-lg bg-tray p-3 text-desk-ink sm:grid-cols-2 lg:grid-cols-4 print:bg-white print:text-ink">
          {ideas.map((idea) => (
            <li key={idea.id} className="on-card min-w-0 overflow-hidden rounded-md border border-line-strong bg-overlay text-ink">
              <div aria-hidden className="h-2" style={{ background: clusterColor(session.clusters, idea.clusterId) }} />
              <div className="p-3">
                <h3 className="text-sm">{idea.title}</h3>
                {reason(idea) && <p className="mt-1 text-sm text-muted">{reason(idea)}</p>}
                <button
                  type="button"
                  data-bring-back={idea.id}
                  aria-label={`Bring back ${idea.title}`}
                  onClick={() => onBringBack(idea)}
                  className="mt-2 inline-flex min-h-9 items-center gap-1 rounded-pill border border-line-strong px-3 text-sm hover:bg-overlay-hover"
                >
                  <Undo2 aria-hidden className="size-4" />Bring back
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
