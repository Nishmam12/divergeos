"use client";

// The threads picture: one line per starting idea, followed through the stages.
// It takes plain props, so the landing page can render it without the store.
import { useState, type KeyboardEvent } from "react";
import { ORIGIN_LABEL, SNAPSHOT_LABEL, clusterColor } from "@/components/ui";
import type { SnapshotStage, ThinkingSession } from "@/types";
import { rowOrder, threadsModel, type Thread, type ThreadsModel } from "./layout";

const ROW = 44;
const BAND_PAD = 14;
const BAND_GAP = 20;
const TOP = 34;
const WIDTH = 1180;
const FIRST_X = 370;
const LAST_X = 1140;
/** Left edge of the cropped view on narrow screens, where names become numbers. */
const NARROW_LEFT = 296;

/** Where everything sits. Each line has its own row in every band it visits; merged lines meet halfway. */
function place(model: ThreadsModel) {
  const ordered = rowOrder(model);
  const visitors = model.bands.map((_, b) =>
    ordered.filter((t) => (t.points.some(Boolean) ? t.points.some((p) => p?.band === b) : t.band === b)),
  );
  let y = TOP;
  const bands = model.bands.map((band, b) => {
    const height = Math.max(1, visitors[b].length) * ROW + BAND_PAD * 2;
    const box = { ...band, y, height };
    y += height + BAND_GAP;
    return box;
  });
  const row = (thread: Thread, b: number) => Math.max(0, visitors[b].indexOf(thread));
  const rowY = (b: number, r: number) => bands[b].y + BAND_PAD + ROW * r + ROW / 2;
  const x = (stage: number) =>
    model.stages.length === 1 ? FIRST_X : FIRST_X + (stage * (LAST_X - FIRST_X)) / (model.stages.length - 1);
  /** Height of a line at a stage; lines holding the same idea share it. */
  const at = (thread: Thread, stage: number) => {
    const point = thread.points[stage]!;
    const group = model.threads.filter((t) => t.points[stage]?.ideaId === point.ideaId);
    return group.reduce((sum, t) => sum + rowY(point.band, row(t, point.band)), 0) / group.length;
  };
  const home = (thread: Thread) => rowY(thread.band, row(thread, thread.band));
  return { bands, x, at, home, height: y };
}

const curve = (x0: number, y0: number, x1: number, y1: number) => {
  if (y0 === y1) return `M${x0} ${y0} L${x1} ${y1}`;
  const mid = (x0 + x1) / 2;
  return `M${x0} ${y0} C${mid} ${y0} ${mid} ${y1} ${x1} ${y1}`;
};

function Line({ session, model, layout, thread, upTo }: {
  session: ThinkingSession;
  model: ThreadsModel;
  layout: ReturnType<typeof place>;
  thread: Thread;
  /** Index of the last stage drawn. */
  upTo: number;
}) {
  const color = clusterColor(session.clusters, thread.clusterId);
  const { x, at, home } = layout;
  const parts = [];
  let last = -1;

  for (let s = 0; s <= upTo; s++) {
    const point = thread.points[s];
    if (!point) continue;
    const y = at(thread, s);
    const returned = thread.returnedAt === model.stages[s];
    if (last >= 0 || returned) {
      // A line that only begins at its return gets a short dashed lead-in.
      const from = last >= 0 ? { x: x(last), y: at(thread, last) } : { x: x(s) - 60, y };
      const dashed = returned || s - last > 1;
      parts.push(
        <path
          key={`p${s}`}
          d={curve(from.x, from.y, x(s), y)}
          pathLength={dashed ? undefined : 1}
          className={s === upTo && !dashed ? "draw-line" : undefined}
          fill="none"
          stroke={color}
          strokeWidth={7}
          strokeLinecap={dashed ? "butt" : "round"}
          strokeDasharray={dashed ? "10 8" : undefined}
        />,
      );
    }
    const before = s > 0 ? thread.points[s - 1] : null;
    if (before?.ideaId !== point.ideaId) {
      parts.push(
        point.ai ? (
          <rect key={`n${s}`} x={x(s) - 8} y={y - 8} width={16} height={16} fill="var(--color-ink)" stroke="var(--color-ink)" strokeWidth={3} />
        ) : (
          <circle key={`n${s}`} cx={x(s)} cy={y} r={8} fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth={3} />
        ),
      );
    }
    last = s;
  }

  const stopped = thread.stoppedAt ? model.stages.indexOf(thread.stoppedAt) : -1;
  if (stopped >= 0 && stopped <= upTo) {
    const y = last >= 0 ? at(thread, last) : home(thread);
    // Brought back and set aside again within one stage: bar, dashed return, bar.
    const again = thread.returnedAt === thread.stoppedAt;
    const end = last >= 0 ? (x(last) + x(stopped)) / 2 : x(stopped) - (again ? 60 : 0);
    const bar = (at: number) => <path d={`M${at + 4} ${y - 14} v28`} stroke="var(--color-ink)" strokeWidth={6} />;
    parts.push(
      <g key="stop">
        {last >= 0 && <path d={`M${x(last)} ${y} L${end} ${y}`} stroke={color} strokeWidth={7} />}
        {bar(end)}
        {again && (
          <>
            <path d={`M${end + 10} ${y} L${x(stopped)} ${y}`} stroke={color} strokeWidth={7} strokeDasharray="10 8" />
            {bar(x(stopped))}
          </>
        )}
      </g>,
    );
  }

  return <>{parts}</>;
}

const shorten = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export function Threads({ session, stage, onSelect }: {
  session: ThinkingSession;
  stage: SnapshotStage;
  onSelect?: (ideaId: string) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const model = threadsModel(session);
  const layout = place(model);
  const upTo = Math.max(0, model.stages.indexOf(stage));
  const activeKey = hovered ?? chosen;
  const active = model.threads.find((t) => t.key === activeKey);
  const idea = (id: string | undefined) => session.ideas.find((i) => i.id === id);
  const latest = (thread: Thread) => thread.points.slice(0, upTo + 1).findLast((p) => p !== null)?.ideaId;
  // A line that has not started by this stage is not shown yet.
  const drawn = model.threads.filter(
    (t) => t.points.slice(0, upTo + 1).some(Boolean) || (t.stoppedAt && model.stages.indexOf(t.stoppedAt) <= upTo),
  );

  function choose(thread: Thread) {
    setChosen(thread.key);
    const id = latest(thread) ?? thread.rootId;
    onSelect?.(id);
  }

  function onKeyDown(event: KeyboardEvent, thread: Thread) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    choose(thread);
  }

  const picture = (narrow: boolean) => {
    const left = narrow ? NARROW_LEFT : 0;
    return (
      <svg
        viewBox={`${left} 0 ${WIDTH - left} ${layout.height}`}
        className={`h-auto w-full ${narrow ? "min-[700px]:hidden" : "hidden min-[700px]:block"}`}
        role="group"
        aria-label="Where each starting idea went"
      >
        {layout.bands.map((band) => (
          <g key={band.name}>
            <rect x={FIRST_X - 30} y={band.y} width={WIDTH - FIRST_X + 30} height={band.height} fill="var(--color-inset)" />
            <rect x={FIRST_X - 30} y={band.y} width={6} height={band.height} fill={clusterColor(session.clusters, band.clusterId)} />
            <text x={WIDTH - 10} y={band.y + (narrow ? 27 : 17)} textAnchor="end" fontSize={narrow ? 26 : 13} fontWeight={500} fill="var(--color-muted)">
              {band.name}
            </text>
          </g>
        ))}
        {model.stages.slice(0, upTo + 1).map((s, i) => (
          <text key={s} x={layout.x(i)} y={narrow ? 24 : 20} textAnchor={i === 0 ? "start" : i === model.stages.length - 1 ? "end" : "middle"} fontSize={narrow ? 24 : 14} fontWeight={500} fill="var(--color-ink)">
            {SNAPSHOT_LABEL[s]}
          </text>
        ))}
        {drawn.map((thread) => {
          const first = thread.points.findIndex(Boolean);
          const y = first >= 0 ? layout.at(thread, first) : layout.home(thread);
          return (
            <g
              key={thread.key}
              role={narrow ? undefined : "button"}
              tabIndex={narrow ? undefined : 0}
              aria-label={narrow ? undefined : thread.sentence}
              aria-pressed={narrow ? undefined : chosen === thread.key}
              onMouseEnter={() => setHovered(thread.key)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(thread.key)}
              onBlur={() => setHovered(null)}
              onClick={() => choose(thread)}
              onKeyDown={(event) => onKeyDown(event, thread)}
              opacity={active && active.key !== thread.key ? 0.12 : 1}
              className="cursor-pointer"
            >
              {/* Narrow: the lines are not tab stops; the list below the picture is the control there. */}
              {/* A wide invisible stroke, so a line is easy to hit. */}
              {thread.points.slice(0, upTo + 1).map((point, i) =>
                point && i > 0 && thread.points[i - 1] ? (
                  <path key={i} d={curve(layout.x(i - 1), layout.at(thread, i - 1), layout.x(i), layout.at(thread, i))} fill="none" stroke="transparent" strokeWidth={30} />
                ) : null,
              )}
              <Line session={session} model={model} layout={layout} thread={thread} upTo={upTo} />
              {narrow ? (
                <text x={NARROW_LEFT + 8} y={y + 12} fontSize={36} fontWeight={500} fill="var(--color-ink)">{thread.label}</text>
              ) : (
                first <= 0 && (
                  <text x={FIRST_X - 40} y={y + 5} textAnchor="end" fontSize={15} fontWeight={400} fill="var(--color-ink)">
                    {shorten(idea(thread.rootId)?.title ?? "", 40)}
                  </text>
                )
              )}
              {!narrow && first > 0 && (
                <text x={layout.x(first)} y={y - 16} textAnchor="middle" fontSize={13} fontWeight={400} fill="var(--color-ink)">
                  {shorten(idea(thread.rootId)?.title ?? "", 30)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  };

  const from = idea(active?.rootId);
  const to = active ? idea(latest(active)) : undefined;
  const stoppedHere = active?.stoppedAt && model.stages.indexOf(active.stoppedAt) <= upTo;

  return (
    <div>
      {picture(false)}
      {picture(true)}

      <p className="mt-2 text-sm text-muted">
        Circle: written by a person. Square: AI had a part in it. Bar: nothing continues it. Dashed: brought back.
      </p>

      <ol className="mt-3 grid gap-1 text-sm min-[700px]:hidden">
        {drawn.map((thread) => (
          <li key={thread.key}>
            <button type="button" className="flex min-h-9 w-full items-center gap-2 text-left" aria-pressed={chosen === thread.key} onClick={() => choose(thread)}>
              <span className="size-3 shrink-0" style={{ background: clusterColor(session.clusters, thread.clusterId) }} aria-hidden />
              <strong>{thread.label}</strong>
              <span className="min-w-0">{idea(thread.rootId)?.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div aria-live="polite" className="mt-3 min-h-28 border-t border-line-strong pt-3 text-sm">
        {!active || !from ? (
          <p className="text-muted">Point at, tab to or tap a line to follow one idea.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-muted">Started as</p>
              <p className="font-medium">{from.title}</p>
              <p className="text-muted">{from.description}</p>
            </div>
            {stoppedHere || !to ? (
              <p className="font-medium">{active.sentence}</p>
            ) : (
              <div>
                <p className="text-muted">{to.id === from.id ? "Still" : "Became"}</p>
                <p className="font-medium">{to.title}</p>
                <p className="text-muted">
                  {to.id === from.id ? "Unchanged so far." : `${to.description} (${ORIGIN_LABEL[to.originType]})`}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <ol className="sr-only">
        {model.threads.map((thread) => <li key={thread.key}>{thread.sentence}</li>)}
      </ol>
    </div>
  );
}
