"use client";

// Hand-built SVG of the idea space. It takes plain props, so a page without the
// store (the landing preview) can render it: <IdeaMap session={demoSession} stage="final" />
import type { CSSProperties, KeyboardEvent } from "react";
import { ORIGIN_LABEL, SNAPSHOT_LABEL, clusterColor } from "@/components/ui";
import type { SnapshotStage, ThinkingSession } from "@/types";
import { mapModel, type MapPoint } from "./model";

const STATE_TEXT = { active: "", moved_on: ", since changed", dropped: ", no longer represented" } as const;

function Mark({ point, color, selected }: { point: MapPoint; color: string; selected: boolean }) {
  const { x, y } = point.position;
  const ai = point.idea.originType !== "human";
  return (
    <>
      {selected && <circle cx={x} cy={y} r={3.8} fill="none" stroke="var(--color-ink)" strokeWidth={0.6} />}
      {point.state === "moved_on" && <circle cx={x} cy={y} r={1.4} fill={color} opacity={0.4} />}
      {point.state === "dropped" && (
        <circle cx={x} cy={y} r={2.2} fill="var(--color-surface)" stroke="var(--color-coral)" strokeWidth={0.8} strokeDasharray="1.2 0.9" />
      )}
      {point.state === "active" &&
        (ai ? (
          <rect x={x - 2.1} y={y - 2.1} width={4.2} height={4.2} rx={0.6} fill={color} stroke="var(--color-surface)" strokeWidth={0.5} />
        ) : (
          <circle cx={x} cy={y} r={2.4} fill={color} stroke="var(--color-surface)" strokeWidth={0.5} />
        ))}
      {point.state !== "moved_on" && (
        <text
          x={x + 2.8}
          y={y - 1.8}
          fontSize={3.2}
          fontWeight={600}
          fill={point.state === "dropped" ? "var(--color-muted)" : "var(--color-ink)"}
          stroke="var(--color-surface)"
          strokeWidth={0.8}
          paintOrder="stroke"
        >
          {point.number}
        </text>
      )}
    </>
  );
}

export function IdeaMap({ session, stage, selectedId, onSelect }: {
  session: ThinkingSession;
  stage: SnapshotStage;
  selectedId?: string | null;
  onSelect?: (ideaId: string) => void;
}) {
  const { points, links, unplaced } = mapModel(session, stage);
  const zone = session.aiZone;
  const name = (clusterId?: string) => session.clusters.find((c) => c.id === clusterId)?.name ?? "Not grouped";

  return (
    <figure>
      {/* Both axes share one scale, so the drawn zone matches the "inside the zone" figure. */}
      <svg
        viewBox="-4 -4 108 108"
        className="mx-auto block w-full max-w-[30rem]"
        role={onSelect ? "group" : "img"}
        aria-label={`Idea map, ${SNAPSHOT_LABEL[stage]} stage`}
      >
        <rect x={-3.5} y={-3.5} width={107} height={107} rx={4} fill="var(--color-inset)" stroke="var(--color-line-soft)" strokeWidth={0.4} />
        {zone && (
          <g>
            <circle
              cx={zone.center.x}
              cy={zone.center.y}
              r={zone.radius}
              fill="var(--color-cluster-other)"
              fillOpacity={0.12}
              stroke="var(--color-cluster-other)"
              strokeWidth={0.4}
              strokeDasharray="1.5 1"
            />
            <text x={zone.center.x} y={zone.center.y - zone.radius - 1.5} fontSize={3.2} textAnchor="middle" fill="var(--color-muted)" style={{ fontVariant: "small-caps", letterSpacing: "0.08em" }}>
              AI default zone
            </text>
            {zone.samples.map(({ id, position: { x, y } }) => (
              <path key={id} d={`M${x - 0.9} ${y - 0.9}l1.8 1.8m0-1.8l-1.8 1.8`} stroke="var(--color-muted)" strokeWidth={0.4} />
            ))}
          </g>
        )}
        {links.map((link) => (
          <line
            key={`${link.fromId}-${link.toId}`}
            x1={link.from.x}
            y1={link.from.y}
            x2={link.to.x}
            y2={link.to.y}
            stroke="var(--color-muted)"
            strokeWidth={link.toId === selectedId || link.fromId === selectedId ? 0.8 : 0.35}
            opacity={0.7}
          />
        ))}
        {points.map((point) => {
          const { idea, position, driftFrom, state, number } = point;
          const label = `Idea ${number}: ${idea.title}. ${name(idea.clusterId)}, ${ORIGIN_LABEL[idea.originType]}${STATE_TEXT[state]}`;
          const style = driftFrom
            ? ({ "--drift-x": `${driftFrom.x - position.x}px`, "--drift-y": `${driftFrom.y - position.y}px` } as CSSProperties)
            : undefined;
          return (
            <g
              key={idea.id}
              className={driftFrom ? "drift-in" : undefined}
              style={style}
              {...(onSelect && {
                role: "button",
                tabIndex: 0,
                "aria-label": label,
                "aria-pressed": idea.id === selectedId,
                cursor: "pointer",
                onClick: () => onSelect(idea.id),
                onFocus: () => onSelect(idea.id),
                onPointerEnter: () => onSelect(idea.id),
                onKeyDown: (event: KeyboardEvent) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  onSelect(idea.id);
                },
              })}
            >
              <title>{label}</title>
              <circle cx={position.x} cy={position.y} r={4.2} fill="transparent" />
              <Mark point={point} color={clusterColor(session.clusters, idea.clusterId)} selected={idea.id === selectedId} />
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 space-y-2 text-sm text-muted">
        <ul aria-label="Directions" className="flex flex-wrap gap-x-4 gap-y-1">
          {session.clusters.map((cluster) => (
            <li key={cluster.id} className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: clusterColor(session.clusters, cluster.id) }} />
              {cluster.name}
            </li>
          ))}
        </ul>
        <p>
          Circle: human idea. Square: AI-assisted or AI-generated. Dashed ring: no longer represented. Small faded dot and line: a
          starting idea and what it became.
          {zone && " Crosses: hand-written samples of generic AI answers."}
        </p>
        {unplaced > 0 && (
          <p>
            {unplaced} {unplaced === 1 ? "idea isn't" : "ideas aren't"} on the map yet because it has no position.
          </p>
        )}
      </figcaption>
    </figure>
  );
}
