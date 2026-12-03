"use client";

// Recent changes to ideas across every session in this browser. Evolutions carry no
// participant, so this shows what changed and what caused it, never who did it.
import Link from "next/link";
import { Panel, Tag } from "@/components/ui";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import type { EvolutionSource, IdeaEvolution, ThinkingSession } from "@/types";

const SOURCE_LABEL: Record<EvolutionSource, string> = {
  ai_rewrite: "AI rewrite",
  human_edit: "Human edit",
  merge: "Merge",
  discussion: "Discussion",
  intervention: "Intervention",
};

const SHOWN = 6;

interface Row {
  session: ThinkingSession;
  evolution: IdeaEvolution;
}

export function TeamActivity() {
  const hydrated = useAppStore((s) => s.hydrated);
  const sessions = useAppStore((s) => s.sessions);

  if (!hydrated) return null;

  const rows: Row[] = Object.values(sessions)
    .flatMap((session) => session.evolutions.map((evolution) => ({ session, evolution })))
    .sort((a, b) => b.evolution.timestamp.localeCompare(a.evolution.timestamp))
    .slice(0, SHOWN);

  return (
    <Panel title="Recent activity">
      {rows.length === 0 ? (
        <p className="text-sm text-muted">
          Nothing has changed yet. Edits, merges and rewrites appear here as ideas evolve.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map(({ session, evolution }) => (
            <li key={`${session.id}-${evolution.id}`} className="py-2.5 first:pt-0 last:pb-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <Tag tone={evolution.source === "ai_rewrite" ? "coral" : "neutral"}>{SOURCE_LABEL[evolution.source]}</Tag>
                {session.isDemo && <Tag tone="coral">Demo data</Tag>}
                <Link href={sessionHref(session)} className="font-medium hover:underline">{session.title}</Link>
                <span className="text-muted">{evolution.timestamp.slice(0, 10)}</span>
              </p>
              <p className="mt-1 text-sm text-muted">{evolution.description}</p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
