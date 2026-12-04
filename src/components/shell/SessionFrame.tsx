"use client";

import { FileText, LayoutGrid, Lightbulb, Lock, ChartScatter, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { EmptyState, buttonClass } from "@/components/ui";
import { sessionHref, type SessionView } from "@/lib/routes";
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

  return (
    <SessionContext.Provider
      value={{
        session,
        viewerId,
        setViewer: (participantId) => setViewer(id, participantId),
        update: (change) => update(id, change),
      }}
    >
      <header className="mb-5">
        <h1 className="text-[1.625rem] sm:text-[2.5rem] sm:leading-tight print:text-2xl">{session.title}</h1>
        <p className="mt-1 max-w-3xl text-muted">{session.problemStatement}</p>
        <nav aria-label="Session" className="no-print mt-4 flex flex-wrap gap-x-5 border-b-2 border-line">
          {VIEWS.map(({ view, label, Icon }) => {
            const current = view === activeView;
            const locked = view !== "" && session.currentStage === "independent";
            return (
              <Link
                key={label}
                href={sessionHref(session, view)}
                aria-current={current ? "page" : undefined}
                title={locked ? "Opens when independent thinking ends" : undefined}
                className={`-mb-0.5 inline-flex items-center gap-1.5 border-b-4 py-2 text-sm font-semibold ${current ? "border-ink text-ink" : locked ? "border-transparent text-muted/70 hover:text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                <Icon aria-hidden className="size-4" />
                {label}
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
