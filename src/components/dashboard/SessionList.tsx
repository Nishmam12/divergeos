"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, STAGE_LABEL, Tag, buttonClass } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import type { ThinkingSession } from "@/types";
import { activeIdeaCount, canDeleteSession } from "./sessions";

function SessionCard({ session, onDelete }: { session: ThinkingSession; onDelete: () => void }) {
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
          <span>{activeIdeaCount(session)} {activeIdeaCount(session) === 1 ? "idea" : "ideas"}</span>
          <span>Started {session.createdAt.slice(0, 10)}</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={sessionHref(session)} aria-label={`Open ${session.title}`} className={buttonClass("secondary")}>
          Open
        </Link>
        {canDeleteSession(session) && (
          <Button variant="quiet" aria-label={`Delete ${session.title}`} onClick={onDelete}>Delete</Button>
        )}
      </div>
    </li>
  );
}

function Group({ title, sessions, onDelete }: { title: string; sessions: ThinkingSession[]; onDelete: (session: ThinkingSession) => void }) {
  if (sessions.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="space-y-3">
        {sessions.map((session) => <SessionCard key={session.id} session={session} onDelete={() => onDelete(session)} />)}
      </ul>
    </section>
  );
}

export function SessionList() {
  const hydrated = useAppStore((s) => s.hydrated);
  const stored = useAppStore((s) => s.sessions);
  const remove = useAppStore((s) => s.remove);
  const [deleting, setDeleting] = useState<ThinkingSession | null>(null);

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
      <Group title="Active sessions" sessions={active} onDelete={setDeleting} />
      <Group title="Recent sessions" sessions={recent} onDelete={setDeleting} />

      <Modal open={deleting !== null} onClose={() => setDeleting(null)} title="Delete this session?">
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm">
              &ldquo;{deleting.title}&rdquo; and its {activeIdeaCount(deleting)} {activeIdeaCount(deleting) === 1 ? "idea" : "ideas"} will be
              removed from this browser. This can&apos;t be undone.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => {
                  remove(deleting.id);
                  setDeleting(null);
                }}
              >
                Delete session
              </Button>
              <Button variant="quiet" onClick={() => setDeleting(null)}>Keep it</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
