"use client";

import { ChartScatter, Lightbulb, Shapes, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, MetricTile, STAGE_LABEL, Tag, buttonClass } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { sessionHref } from "@/lib/routes";
import { useAppStore } from "@/store";
import { SESSION_STAGES, type ThinkingSession } from "@/types";
import { activeIdeaCount, canDeleteSession } from "./sessions";

const HOW_STEPS: { icon: LucideIcon; text: string }[] = [
  { icon: Users, text: "Everyone writes ideas alone" },
  { icon: Shapes, text: "Group them into themes" },
  { icon: ChartScatter, text: "See which directions survived" },
  { icon: Lightbulb, text: "Bring back what was lost" },
];

function HowItWorks() {
  return (
    <section aria-label="How a session works" className="panel-surface p-4">
      <h2 className="text-sm font-medium">How a session works</h2>
      <ol className="mt-2 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {HOW_STEPS.map(({ icon: Icon, text }, i) => (
          <li key={text} className="flex items-center gap-2">
            <span aria-hidden className="relative flex size-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-overlay text-lichen">
              <Icon className="size-4" />
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-coral text-[10px] font-medium text-surface">{i + 1}</span>
            </span>
            {text}
          </li>
        ))}
      </ol>
    </section>
  );
}

function SessionCard({ session, onDelete }: { session: ThinkingSession; onDelete: () => void }) {
  const step = Math.max(1, SESSION_STAGES.indexOf(session.currentStage) + 1);
  const submitted = session.participants.filter((p) => p.participationStatus === "submitted").length;
  return (
    <li className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-line-soft bg-overlay px-4 py-3.5 hover:bg-overlay-hover">
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-[17px] text-ink-bright">
          <Link href={sessionHref(session)} className="hover:underline">{session.title}</Link>
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <Tag tone={session.isDemo ? "coral" : "accent"}>{session.isDemo ? "Demo data" : "Created here"}</Tag>
          <span className="inline-flex items-center gap-2">
            Step {step} of {SESSION_STAGES.length} · {STAGE_LABEL[session.currentStage] ?? "Unknown step"}
            <span aria-hidden className="flex gap-0.5">
              {SESSION_STAGES.map((stage, i) => (
                <span key={stage} className={`h-1.5 w-4 rounded-pill ${i < step ? "bg-lichen" : "bg-line"}`} />
              ))}
            </span>
          </span>
          <span>{submitted} of {session.participants.length} submitted</span>
          {session.currentStage !== "independent" && (
            <span>{activeIdeaCount(session)} {activeIdeaCount(session) === 1 ? "idea" : "ideas"}</span>
          )}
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
    <section aria-label={title} className="panel-surface p-4 sm:p-5">
      <h2 className="text-lg font-medium">{title}</h2>
      <ul>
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
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricTile
          label="Sessions"
          value={sessions.length}
          detail={`${sessions.filter((s) => s.isDemo).length} demo, ${sessions.filter((s) => !s.isDemo).length} of yours`}
        />
        <MetricTile label="Ideas recorded" value={sessions.reduce((n, s) => n + activeIdeaCount(s), 0)} detail="Across all sessions" />
        <MetricTile label="In progress" value={active.length} detail="Not yet finished" />
      </div>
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
      <HowItWorks />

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
