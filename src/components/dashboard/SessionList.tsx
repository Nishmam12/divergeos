"use client";

import Link from "next/link";
import { EmptyState, STAGE_LABEL, Tag, buttonClass } from "@/components/ui";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import type { ThinkingSession } from "@/types";

function SessionCard({ session }: { session: ThinkingSession }) {
  const submitted = session.participants.filter((p) => p.participationStatus === "submitted").length;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface p-4">
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-lg font-semibold">
          <Link href={sessionHref(session)} className="hover:underline">{session.title}</Link>
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <Tag tone={session.isDemo ? "coral" : "accent"}>{session.isDemo ? "Demo data" : "Created here"}</Tag>
          <span>{STAGE_LABEL[session.currentStage]}</span>
          <span>{submitted} of {session.participants.length} submitted</span>
          <span>{session.ideas.length} {session.ideas.length === 1 ? "idea" : "ideas"}</span>
          <span>Started {session.createdAt.slice(0, 10)}</span>
        </p>
      </div>
      <Link href={sessionHref(session)} className={buttonClass("secondary")}>
        Open<span className="sr-only">: {session.title}</span>
      </Link>
    </li>
  );
}

function Group({ title, sessions }: { title: string; sessions: ThinkingSession[] }) {
  if (sessions.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="space-y-3">
        {sessions.map((session) => <SessionCard key={session.id} session={session} />)}
      </ul>
    </section>
  );
}

export function SessionList() {
  const hydrated = useAppStore((s) => s.hydrated);
  const stored = useAppStore((s) => s.sessions);

  if (!hydrated) return <p className="text-sm text-muted">Loading your sessions…</p>;

  const sessions = Object.values(stored).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = sessions.filter((s) => s.status === "active");
  const recent = sessions.filter((s) => s.status !== "active");

  return (
    <div className="space-y-8">
      {sessions.every((s) => s.isDemo) && (
        <EmptyState
          title="No sessions of your own yet"
          action={<Link href="/app/new/" className={buttonClass("primary")}>Create a session</Link>}
        >
          Start one, or open the demo below to see a finished session.
        </EmptyState>
      )}
      <Group title="Active sessions" sessions={active} />
      <Group title="Recent sessions" sessions={recent} />
    </div>
  );
}
