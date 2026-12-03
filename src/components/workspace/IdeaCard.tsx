"use client";

import { Button, OriginTag, Tag, clusterColor } from "@/components/ui";
import type { Idea, IdeaStatus, ThinkingSession } from "@/types";
import { STATUS_LABEL } from "./labels";
import { MARKABLE } from "./rules";

const selectClass = "mt-1 block min-h-9 w-full rounded-md border border-line bg-surface px-2 text-base sm:text-sm";

export function IdeaCard({ idea, session, authorName, canEdit, shared, selected, onSelect, onDetails, onEdit, onTheme, onMark, onKeep, onSetAside, onGuard }: {
  idea: Idea;
  session: ThinkingSession;
  authorName?: string;
  canEdit: boolean;
  /** False during independent thinking: no themes, marks or merging yet. */
  shared: boolean;
  selected: boolean;
  onSelect: (selected: boolean) => void;
  onDetails: () => void;
  onEdit: () => void;
  onTheme: (clusterId: string | undefined) => void;
  /** An empty mark clears it. */
  onMark: (mark: IdeaStatus | "") => void;
  /** Keep or stop keeping the idea. Only offered once ideas are shared. */
  onKeep: () => void;
  /** Opens the confirmation to take the idea out of the active set. */
  onSetAside: () => void;
  /** Present only when a Diversity Guard preview exists for this idea. */
  onGuard?: () => void;
}) {
  const theme = session.clusters.find((c) => c.id === idea.clusterId);
  const marked = MARKABLE.includes(idea.status) ? idea.status : "";

  return (
    <li className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        {shared && (
          <input
            type="checkbox"
            checked={selected}
            onChange={(event) => onSelect(event.target.checked)}
            aria-label={`Select ${idea.title} to merge`}
            className="mt-1 size-5 shrink-0 accent-accent"
          />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-base font-semibold">{idea.title}</h3>
          <p className="mt-1 flex flex-wrap items-center gap-1.5">
            <OriginTag origin={idea.originType} />
            <Tag>{STATUS_LABEL[idea.status]}</Tag>
            {idea.preserved && <Tag tone="accent">Kept on purpose</Tag>}
            {authorName && shared && <span className="text-sm text-muted">{authorName}</span>}
          </p>
          {theme && (
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: clusterColor(session.clusters, theme.id) }} />
              Theme: {theme.name}
            </p>
          )}
          <p className="mt-2 break-words text-sm text-muted">{idea.description}</p>
        </div>
      </div>

      {shared && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Theme
            <select
              value={idea.clusterId ?? ""}
              onChange={(event) => onTheme(event.target.value || undefined)}
              aria-label={`Theme for ${idea.title}`}
              className={selectClass}
            >
              <option value="">Not grouped</option>
              {session.clusters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium">
            Mark
            <select
              value={marked}
              onChange={(event) => onMark(event.target.value as IdeaStatus | "")}
              aria-label={`Mark ${idea.title}`}
              className={selectClass}
            >
              <option value="">No mark</option>
              {MARKABLE.map((status) => <option key={status} value={status}>{STATUS_LABEL[status]}</option>)}
            </select>
          </label>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-x-4">
        <Button variant="quiet" className="px-0" aria-label={`Details of ${idea.title}`} onClick={onDetails}>Details</Button>
        {canEdit && <Button variant="quiet" className="px-0" aria-label={`Edit ${idea.title}`} onClick={onEdit}>Edit</Button>}
        {shared && (
          <>
            <Button
              variant="quiet"
              className="px-0"
              aria-pressed={idea.preserved}
              aria-label={`Keep ${idea.title}`}
              onClick={onKeep}
            >
              {idea.preserved ? "Kept" : "Keep"}
            </Button>
            <Button
              variant="quiet"
              className="px-0"
              disabled={idea.preserved}
              aria-label={`Set aside ${idea.title}`}
              onClick={onSetAside}
            >
              Set aside
            </Button>
          </>
        )}
        {onGuard && (
          <Button variant="quiet" className="px-0" aria-label={`Preview an AI rewrite of ${idea.title}`} onClick={onGuard}>
            Preview an AI rewrite
          </Button>
        )}
      </div>
      {shared && idea.preserved && (
        <p className="text-sm text-muted">Stop keeping this idea before you set it aside.</p>
      )}
    </li>
  );
}
