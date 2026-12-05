"use client";

import { FileText, LayoutGrid, Lightbulb, Lock, ChartScatter, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { EmptyState, buttonClass } from "@/components/ui";
import { sessionHref, type SessionView } from "@/lib/routes";
import { activeIdeas } from "@/lib/metrics";
import { canView } from "@/lib/session";
import { useAppStore } from "@/store";
import type { ThinkingSession } from "@/types";

interface CurrentSession {
  session: ThinkingSession;
  /** The participant "you" are in this session. */
  viewerId: string;
  setViewer: (participantId: string) => void;
  update: (change: (session: ThinkingSession) => ThinkingSession) => void;
}

const SessionContext = createContext<CurrentSession | null>(null);

/** For any component under `/app/session/[id]`. */
export function useCurrentSession(): CurrentSession {
  const current = useContext(SessionContext);
  if (!current) throw new Error("useCurrentSession must be used inside a session page");
  return current;
}

const VIEWS: { view: SessionView; label: string; Icon: LucideIcon }[] = [
  { view: "", label: "Workspace", Icon: LayoutGrid },
  { view: "analysis", label: "Analysis", Icon: ChartScatter },
  { view: "interventions", label: "Interventions", Icon: Lightbulb },
  { view: "report", label: "Report", Icon: FileText },
];

export function SessionFrame({ routeId, children }: { routeId: string; children: ReactNode }) {
  const query = useSearchParams();
  const pathname = usePathname();
  const id = routeId === "local" ? (query.get("id") ?? "") : routeId;
  const hydrated = useAppStore((s) => s.hydrated);
  // `Object.hasOwn` so an id like "constructor" from the URL finds nothing.
  const session = useAppStore((s) => (Object.hasOwn(s.sessions, id) ? s.sessions[id] : undefined));
  const storedViewer = useAppStore((s) => s.viewers[id]);
  const update = useAppStore((s) => s.update);
  const setViewer = useAppStore((s) => s.setViewer);

  if (!hydrated) return <p className="text-sm text-muted">Loading session…</p>;
  if (!session) {
    return (
      <EmptyState title="Session not found" action={<Link href="/app/" className={buttonClass("primary")}>Back to sessions</Link>}>
        Sessions you create are saved only in this browser.
      </EmptyState>
    );
  }

  const viewerId = session.participants.some((p) => p.id === storedViewer)
    ? storedViewer
    : (session.participants[0]?.id ?? "");
  const path = pathname.replace(/\/$/, "");
  const activeView = VIEWS.find((v) => v.view && path.endsWith(`/${v.view}`))?.view ?? "";
  const submitted = session.participants.filter((p) => p.participationStatus === "submitted").length;
  // Counts on the dock. Left off while ideas are still private.
  const open = session.currentStage !== "independent";
  const counts: Partial<Record<SessionView, number>> = open
    ? { "": activeIdeas(session, session.snapshotStage).length, interventions: session.interventions.length }
    : {};
  const people = session.participants.length;
  const kicker = [
    session.isDemo ? "Demo session" : "Your session",
    `${people} ${people === 1 ? "person" : "people"}`,
    session.duration,
  ].filter(Boolean).join(" · ");

  return (
    <SessionContext.Provider
      value={{
        session,
        viewerId,
        setViewer: (participantId) => setViewer(id, participantId),
        update: (change) => update(id, change),
      }}
    >
      <header className="mb-6">
        <p className="kicker">{kicker}</p>
        <h1 className="mt-2 text-[1.8rem] leading-tight sm:text-[2.6rem] print:text-2xl">{session.title}</h1>
        <p className="mt-2 max-w-3xl text-prose">{session.problemStatement}</p>
        <nav aria-label="Session" className="no-print panel-surface mx-auto mt-6 flex w-fit max-w-full flex-wrap justify-center gap-1 p-1.5">
          {VIEWS.map(({ view, label, Icon }) => {
            const current = view === activeView;
            const locked = view !== "" && session.currentStage === "independent";
            return (
              <Link
                key={label}
                href={sessionHref(session, view)}
                aria-current={current ? "page" : undefined}
                title={locked ? "Opens when independent thinking ends" : undefined}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-sm focus-visible:-outline-offset-2 sm:px-3 ${current ? "lit" : "text-muted hover:bg-overlay-hover hover:text-ink"}`}
              >
                <Icon aria-hidden className="size-4" />
                {label}
                {counts[view] ? (
                  <span aria-hidden className="rounded-pill border border-current/30 px-1.5 text-[10.5px] opacity-80">{counts[view]}</span>
                ) : null}
                {locked && <Lock aria-hidden className="size-4" />}
              </Link>
            );
          })}
        </nav>
      </header>
      {canView(session, activeView) ? (
        children
      ) : (
        <EmptyState
          title="Opens when independent thinking ends"
          action={<Link href={sessionHref(session)} className={buttonClass("primary")}>Go to the workspace</Link>}
        >
          {submitted} of {session.participants.length} participants have submitted. Until the stage ends, ideas stay private.
        </EmptyState>
      )}
    </SessionContext.Provider>
  );
}
