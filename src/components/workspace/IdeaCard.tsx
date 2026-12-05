"use client";

import { Archive, Info, Pencil, Pin, Sparkles, Tag as TagIcon } from "lucide-react";
import { useId, type ButtonHTMLAttributes, type CSSProperties, type PointerEvent } from "react";
import { OriginTag, Tag, clusterColor } from "@/components/ui";
import type { Idea, IdeaStatus, ThinkingSession } from "@/types";
import { STATUS_LABEL } from "./labels";
import { MARKABLE } from "./rules";

const selectClass = "mt-1 block min-h-9 w-full rounded-md border border-line-strong bg-wash px-2 text-ink text-base sm:text-sm";

/** A small text action on a card. A pressed one is filled, so the state is not colour alone. */
function Action(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="inline-flex size-9 items-center justify-center rounded-pill border border-line-soft text-sm hover:bg-overlay-hover aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface aria-expanded:border-ink aria-expanded:bg-overlay-hover disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    />
  );
}

export function IdeaCard({ idea, session, authorName, canEdit, shared, selected, moving, onMoving, carried, aimedAt, onGrab, onSelect, onDetails, onEdit, onTheme, onMark, onKeep, onSetAside, onGuard }: {
  idea: Idea;
  session: ThinkingSession;
  authorName?: string;
  canEdit: boolean;
  /** False during independent thinking: no themes, marks or merging yet. */
  shared: boolean;
  selected: boolean;
  /** Whether "Move or mark" is open. Held above, so it survives the card changing column. */
  moving: boolean;
  onMoving: (open: boolean) => void;
  /** Set while this card is being dragged: how far it has come. */
  carried?: { dx: number; dy: number };
  /** A held card is over this one. */
  aimedAt?: boolean;
  /** Starts a drag from the strip. Absent where dragging is not offered. */
  onGrab?: (event: PointerEvent<HTMLElement>) => void;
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
  const movePanel = useId();
  const marked = MARKABLE.includes(idea.status) ? idea.status : "";

  return (
    <li
      data-card={idea.id}
      className={`on-card min-w-0 overflow-hidden rounded-md border text-ink ${carried ? "held-card on-cream" : "bg-overlay"} ${selected ? "border-lichen ring-1 ring-lichen" : "border-line-strong"} ${aimedAt ? "outline-4 outline-offset-2 outline-white outline-dashed" : ""}`}
      style={carried ? ({ "--held-x": `${carried.dx}px`, "--held-y": `${carried.dy}px` } as CSSProperties) : undefined}
    >
      {/* The strip carries the cluster colour and no text. Only the strip stops touch scrolling, so a swipe on the card still scrolls the page. */}
      <div
        aria-hidden
        data-grip
        onPointerDown={onGrab}
        className={`flex items-center justify-center ${onGrab ? "h-7 cursor-grab touch-none select-none" : "h-3"}`}
      >
        <span className="h-1.5 w-10 rounded-pill" style={{ background: clusterColor(session.clusters, idea.clusterId) }} />
      </div>
      <div className="px-3 pb-3">
        <div className="flex items-start gap-2">
          {shared && (
            <input
              type="checkbox"
              checked={selected}
              onChange={(event) => onSelect(event.target.checked)}
              aria-label={`Select ${idea.title} to merge`}
              className="mt-0.5 size-5 shrink-0 accent-ink"
            />
          )}
          <h3 className="min-w-0 flex-1 text-[14.4px] leading-snug text-ink-bright">{idea.title}</h3>
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: clusterColor(session.clusters, idea.clusterId) }} />
            <span>
              {session.clusters.find((c) => c.id === idea.clusterId)?.name ?? "No theme"}
              {authorName && shared ? ` · ${authorName}` : ""}
            </span>
          </span>
          <OriginTag origin={idea.originType} />
          <Tag>{STATUS_LABEL[idea.status]}</Tag>
          {idea.preserved && <Tag tone="accent">Kept on purpose</Tag>}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <Action title="Details and history" aria-label={`Details of ${idea.title}`} onClick={onDetails}><Info aria-hidden className="size-4" /><span className="sr-only">Details</span></Action>
          {canEdit && <Action title="Edit" aria-label={`Edit ${idea.title}`} onClick={onEdit}><Pencil aria-hidden className="size-4" /><span className="sr-only">Edit</span></Action>}
          {shared && (
            <>
              <Action title="Protect this idea so it can't be set aside by accident." aria-pressed={idea.preserved} aria-label={`Keep ${idea.title}`} onClick={onKeep}><Pin aria-hidden className="size-4" /><span className="sr-only">Keep</span></Action>
              <Action title="Take it out of the active ideas. It stays in the history and can be brought back." disabled={idea.preserved} aria-label={`Set aside ${idea.title}`} onClick={onSetAside}><Archive aria-hidden className="size-4" /><span className="sr-only">Set aside</span></Action>
              <Action title="Put it in a theme, or mark it parked or underexplored." aria-expanded={moving} aria-controls={movePanel} aria-label={`Move or mark ${idea.title}`} onClick={() => onMoving(!moving)}>
                <TagIcon aria-hidden className="size-4" /><span className="sr-only">Move or mark</span>
              </Action>
            </>
          )}
          {onGuard && <Action title="Preview an AI rewrite" aria-label={`Preview an AI rewrite of ${idea.title}`} onClick={onGuard}><Sparkles aria-hidden className="size-4" /><span className="sr-only">Preview an AI rewrite</span></Action>}
        </div>
        {shared && idea.preserved && <p className="text-sm text-muted">Stop keeping this idea before you set it aside.</p>}

        {shared && moving && (
          <div id={movePanel} className="mt-2 grid gap-2">
            <label className="text-sm font-medium">
              Theme
              <select
                data-theme-select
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
      </div>
    </li>
  );
}
