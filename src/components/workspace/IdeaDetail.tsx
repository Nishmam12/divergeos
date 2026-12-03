"use client";

// Every field of one idea and where it came from. Lineage links only point at ideas the viewer may see.
import { OriginTag, SNAPSHOT_LABEL, Tag } from "@/components/ui";
import { Drawer } from "@/components/ui/dialog";
import { ideaHistory } from "@/lib/metrics";
import type { Idea, IdeaEvolution, ThinkingSession } from "@/types";
import { SOURCE_LABEL, STATUS_LABEL } from "./labels";

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-0.5 break-words">{value}</dd>
    </div>
  );
}

export function IdeaDetail({ session, visible, ideaId, onSelect, onClose }: {
  session: ThinkingSession;
  /** The ideas this viewer may see. */
  visible: Idea[];
  ideaId: string | null;
  onSelect: (ideaId: string) => void;
  onClose: () => void;
}) {
  const idea = visible.find((i) => i.id === ideaId);
  const byId = new Map(visible.map((i) => [i.id, i]));
  const theme = session.clusters.find((c) => c.id === idea?.clusterId)?.name;
  const author = session.participants.find((p) => p.id === idea?.originParticipantId)?.name;

  const link = (id: string) => {
    const other = byId.get(id);
    return other ? (
      <button type="button" onClick={() => onSelect(id)} className="text-left font-medium underline underline-offset-2">
        {other.title}
      </button>
    ) : (
      <span className="text-muted">An idea that is not shared yet</span>
    );
  };

  const history: IdeaEvolution[] = idea ? ideaHistory(session, idea.id).filter((e) => visibleEvolution(e, byId)) : [];
  const cameFrom = history.filter((e) => e.resultingIdeaId === idea?.id);
  const became = history.filter((e) => e.sourceIdeaIds.includes(idea?.id ?? ""));

  return (
    <Drawer open={idea !== undefined} onClose={onClose} title={idea?.title ?? "Idea"}>
      {idea && (
        <div className="space-y-5">
          <p className="flex flex-wrap items-center gap-1.5">
            <OriginTag origin={idea.originType} />
            <Tag>{STATUS_LABEL[idea.status]}</Tag>
            {idea.preserved && <Tag tone="accent">Kept on purpose</Tag>}
          </p>
          <dl className="space-y-3">
            <Row label="Description" value={idea.description} />
            <Row label="Intended user" value={idea.intendedUser} />
            <Row label="Problem" value={idea.problem} />
            <Row label="Mechanism" value={idea.mechanism} />
            <Row label="Notes" value={idea.notes} />
            <Row label="Theme" value={theme ?? "Not grouped yet"} />
            <Row label="Introduced by" value={author} />
            <Row label="Came in at" value={SNAPSHOT_LABEL[idea.introducedAt]} />
            <Row label="No longer active from" value={idea.retiredAt && SNAPSHOT_LABEL[idea.retiredAt]} />
          </dl>

          <section aria-label="Lineage">
            <h3 className="text-base font-semibold">Lineage</h3>
            {cameFrom.length === 0 && became.length === 0 && (
              <p className="mt-1 text-sm text-muted">No changes yet. This idea is as it was first written.</p>
            )}
            {cameFrom.map((e) => (
              <div key={e.id} className="mt-3 rounded-md border border-line p-3 text-sm">
                <p className="font-medium">{e.changeType === "revive" ? "Brought back from" : "Came from"}</p>
                <ul className="mt-1 list-disc pl-5">
                  {e.sourceIdeaIds.map((id) => <li key={id}>{link(id)}</li>)}
                </ul>
                <p className="mt-2 text-muted">
                  {SOURCE_LABEL[e.source]} · {SNAPSHOT_LABEL[e.stage]}. {e.description}
                </p>
              </div>
            ))}
            {became.map((e) => (
              <div key={e.id} className="mt-3 rounded-md border border-line p-3 text-sm">
                <p className="font-medium">{e.resultingIdeaId === null ? "Set aside" : e.changeType === "revive" ? "Brought back as" : "Became"}</p>
                {e.resultingIdeaId !== null && <p className="mt-1">{link(e.resultingIdeaId)}</p>}
                <p className="mt-2 text-muted">
                  {SOURCE_LABEL[e.source]} · {SNAPSHOT_LABEL[e.stage]}. {e.description}
                </p>
              </div>
            ))}
          </section>
        </div>
      )}
    </Drawer>
  );
}

/** An evolution is shown only if the viewer can see the idea it started from or led to. */
function visibleEvolution(e: IdeaEvolution, visible: Map<string, Idea>): boolean {
  return e.sourceIdeaIds.some((id) => visible.has(id)) || (e.resultingIdeaId !== null && visible.has(e.resultingIdeaId));
}
