"use client";

// Legend, bar chart and table in one: every direction, its share and its ideas.
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Button, Field, OriginTag, Tag, clusterColor, inputClass } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { activeIdeas, originalIdeas } from "@/lib/metrics";
import { parkDirection, unparkDirection } from "@/lib/session";
import { now } from "@/store";
import type { AnalysisSnapshot, Idea, ThinkingSession } from "@/types";
import { ideaNumber, percent } from "./model";

export function Directions({ session, snapshot, latest, selectedId, onSelect, update }: {
  session: ThinkingSession;
  snapshot: AnalysisSnapshot;
  /** Setting a direction aside is a decision about now, so it is offered only at the latest stage. */
  latest: boolean;
  selectedId: string | null;
  onSelect: (ideaId: string) => void;
  update: (change: (session: ThinkingSession) => ThinkingSession) => void;
}) {
  const [parking, setParking] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const active = activeIdeas(session, snapshot.stage);
  const started = new Set(originalIdeas(session).map((idea) => idea.clusterId));
  const known = new Set(session.clusters.map((c) => c.id));
  const loose = active.filter((idea) => !idea.clusterId || !known.has(idea.clusterId));
  const parkingName = session.clusters.find((c) => c.id === parking)?.name;

  const list = (ideas: Idea[]) => (
    <ul className="mt-1.5 space-y-0.5">
      {ideas.map((idea) => (
        <li key={idea.id} className="flex items-start gap-2">
          <button
            type="button"
            aria-pressed={idea.id === selectedId}
            onClick={() => onSelect(idea.id)}
            className={`flex-1 rounded-sm px-1.5 py-1 text-left text-sm ${idea.id === selectedId ? "bg-ink text-surface" : "hover:bg-overlay-hover"}`}
          >
            <span className="mr-1.5 font-medium">{ideaNumber(session, idea.id)}</span>
            {idea.title}
          </button>
          <span className="mt-1 shrink-0">
            <OriginTag origin={idea.originType} />
          </span>
        </li>
      ))}
    </ul>
  );

  const save = () => {
    if (!parking || !reason.trim()) return;
    update((s) => parkDirection(s, parking, reason.trim(), now()));
    setParking(null);
  };

  return (
    <>
      <ul className="divide-y divide-line-soft">
        {session.clusters.map((cluster) => {
          const row = snapshot.clusterDistribution.find((c) => c.clusterId === cluster.id);
          const count = row?.count ?? 0;
          const lost = count === 0 && started.has(cluster.id);
          const parked = session.parkedDirections.find((p) => p.clusterId === cluster.id);
          return (
            <li key={cluster.id} className="py-3 first:pt-0">
              <div className="flex items-center gap-2.5">
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: clusterColor(session.clusters, cluster.id) }} />
                <h3 className="min-w-0 flex-1 text-sm text-ink-bright">{cluster.name}</h3>
                <Tag tone={count > 0 ? "human" : lost ? "coral" : "neutral"}>{count > 0 ? "Represented" : "Not represented"}</Tag>
              </div>
              <p className={`mt-1 flex items-center gap-1.5 pl-[1.125rem] text-xs ${lost ? "text-ink" : "text-muted"}`}>
                {lost && <TriangleAlert aria-hidden className="size-3.5 shrink-0 text-coral" />}
                {count > 0
                  ? `${count} ${count === 1 ? "idea" : "ideas"}, ${percent(row?.share ?? 0)}`
                  : lost
                    ? "No longer represented"
                    : "No ideas at this stage"}
              </p>
              {count > 0 && (
                <details className="pl-[1.125rem]">
                  <summary className="cursor-pointer text-xs text-lichen">Show the ideas</summary>
                  {list(active.filter((idea) => idea.clusterId === cluster.id))}
                </details>
              )}
              {lost && latest && (
                <div className="mt-1.5 text-sm">
                  {parked ? (
                    <p>
                      <strong>Set aside on purpose:</strong> {parked.reason}{" "}
                      <button type="button" className="underline" onClick={() => update((s) => unparkDirection(s, cluster.id))}>
                        Undo
                      </button>
                    </p>
                  ) : (
                    <Button
                      onClick={() => {
                        setReason("");
                        setParking(cluster.id);
                      }}
                    >
                      Set aside on purpose
                    </Button>
                  )}
                </div>
              )}
            </li>
          );
        })}
        {loose.length > 0 && (
          <li>
            <h3 className="font-medium">Not grouped yet</h3>
            {list(loose)}
          </li>
        )}
      </ul>

      <Modal open={parking !== null} onClose={() => setParking(null)} title={`Set aside ${parkingName ?? "direction"}`}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
          className="space-y-3"
        >
          <p className="text-sm text-muted">
            Narrowing down can be the right call. Writing down why makes it a decision the team can revisit.
          </p>
          <Field label="Reason">
            <textarea className={inputClass} rows={3} maxLength={500} required value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <Button type="submit" variant="primary" disabled={!reason.trim()}>
            Save decision
          </Button>
        </form>
      </Modal>
    </>
  );
}
