"use client";

import { Check, CheckCheck, Compass, X } from "lucide-react";
import Link from "next/link";
import { demoSession } from "@/data/demo";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import { Button, DemoDataBanner, EmptyState, OriginTag, Panel, Tag, buttonClass, clusterColor } from "@/components/ui";
import { activeIdeas, analyze } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import { completeIntervention, setInterventionStatus, setSessionStage } from "@/lib/session";
import type { Intervention, InterventionKind, InterventionStatus, ThinkingSession } from "@/types";
import { revivalOf } from "./model";

const KIND_LABEL: Record<InterventionKind, string> = {
  reverse_assumption: "Reverse an assumption",
  constraint_inversion: "Invert a constraint",
  cross_domain: "Borrow from another field",
  underrepresented_direction: "Underrepresented direction",
  opposing_perspective: "Opposing perspective",
  extreme_constraint: "Extreme constraint",
  alternative_user: "Alternative user",
};

const TRACK: { status: InterventionStatus; label: string }[] = [
  { status: "suggested", label: "Proposed" },
  { status: "accepted", label: "Agreed" },
  { status: "completed", label: "Done" },
];

/** Suggested, Accepted, Completed as joined dots. "In progress" sits on the Accepted dot; dismissed greys the track. */
function ProgressTrack({ status }: { status: InterventionStatus }) {
  const dismissed = status === "dismissed";
  const current = status === "suggested" ? 0 : status === "completed" ? 2 : 1;
  return (
    <ol aria-label={`Progress: ${dismissed ? "dismissed" : TRACK[current].label}`} className={`mt-2 flex items-center text-xs font-medium ${dismissed ? "text-muted opacity-60" : ""}`}>
      {TRACK.map((step, i) => {
        const done = !dismissed && (i < current || (i === current && status === "completed"));
        const here = !dismissed && !done && i === current;
        return (
          <li key={step.status} className="flex items-center">
            {i > 0 && <span aria-hidden className={`h-0.5 w-8 ${!dismissed && i <= current ? "bg-fern" : "bg-line"}`} />}
            <span
              aria-hidden
              className={`flex size-5 items-center justify-center rounded-full border ${
                done ? "border-fern bg-fern text-surface" : here ? "border-coral bg-coral text-surface" : "border-line-strong"
              }`}
            >
              {done ? <Check className="size-3" /> : dismissed && i === 1 ? <X className="size-3" /> : null}
            </span>
            <span className="ml-1.5">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

const STATUS_LABEL: Record<InterventionStatus, string> = {
  suggested: "Suggested",
  accepted: "Accepted",
  active: "In progress",
  completed: "Completed",
  dismissed: "Dismissed",
};

/** What the team has done with it so far. Interventions carry no timestamps, so only the outcome is dated. */
function activity(session: ThinkingSession, intervention: Intervention): string[] {
  const steps: Record<InterventionStatus, string[]> = {
    suggested: ["Suggested from the analysis."],
    accepted: ["Suggested from the analysis.", "Accepted by the team."],
    active: ["Suggested from the analysis.", "Accepted by the team.", "Exploration started."],
    completed: ["Suggested from the analysis.", "Accepted by the team.", "Completed."],
    dismissed: ["Suggested from the analysis.", "Dismissed by the team."],
  };
  const lines = [...steps[intervention.status]];
  const outcome = intervention.outcome;
  const recorded = outcome && session.evolutions.find((e) => e.id === outcome.evolution.id);
  if (recorded) lines.push(`${recorded.description} (${recorded.timestamp.slice(0, 16).replace("T", " ")} UTC)`);
  return lines;
}

function Card({ session, intervention, update }: {
  session: ThinkingSession;
  intervention: Intervention;
  update: (change: (s: ThinkingSession) => ThinkingSession) => void;
}) {
  const { id, status } = intervention;
  const active = activeIdeas(session, session.snapshotStage);
  const setStatus = (next: InterventionStatus) => update((s) => setInterventionStatus(s, id, next));
  // Completing goes only through completeIntervention: it adds the result and opens post_intervention.
  const complete = () => update((s) => completeIntervention(s, id));
  const related = intervention.relatedIdeaIds.flatMap((ideaId) => session.ideas.filter((i) => i.id === ideaId));
  const clusters = intervention.relatedClusterIds.flatMap((cid) => session.clusters.filter((c) => c.id === cid));
  // A parked entry stays after its direction comes back, so show it only while the direction is empty.
  const parked = session.parkedDirections.filter(
    (p) => intervention.relatedClusterIds.includes(p.clusterId) && !active.some((i) => i.clusterId === p.clusterId),
  );
  const result = status === "completed" ? intervention.outcome?.idea : undefined;
  // The reason is written in advance, so say when the team has since brought one of these ideas back itself.
  const returned = related.filter((i) => revivalOf(session, i.id)?.source === "discussion");

  return (
    <Panel
      title={intervention.title}
      action={<Tag tone={status === "completed" ? "accent" : status === "dismissed" ? "neutral" : "coral"}>{STATUS_LABEL[status]}</Tag>}
    >
      <p className="text-sm font-medium text-muted">{KIND_LABEL[intervention.kind]}</p>
      <ProgressTrack status={status} />
      <div className="mt-2 grid gap-x-10 gap-y-2 text-sm lg:grid-cols-2">
      <dl className="space-y-2">
        <div>
          <dt className="font-medium">Why it was chosen</dt>
          <dd className="text-muted">{intervention.reason}</dd>
          {returned.map((i) => (
            <dd key={i.id} className="mt-1 font-medium">Since this was suggested, the team brought &ldquo;{i.title}&rdquo; back.</dd>
          ))}
        </div>
        <div>
          <dt className="font-medium">What to explore</dt>
          <dd className="text-muted">{intervention.explore}</dd>
        </div>
        <div>
          <dt className="font-medium">Steps</dt>
          <dd>
            <ol className="list-decimal space-y-0.5 pl-5 text-muted">
              {intervention.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </dd>
        </div>
      </dl>
      <dl className="space-y-2">
        {related.length > 0 && (
          <div>
            <dt className="font-medium">Related ideas</dt>
            <dd>
              <ul className="space-y-0.5">
                {related.map((idea) => (
                  <li key={idea.id} className="flex flex-wrap items-center gap-2">
                    <span>{idea.title}</span>
                    <OriginTag origin={idea.originType} />
                    {revivalOf(session, idea.id) ? (
                      <Tag>Brought back</Tag>
                    ) : (
                      !active.some((i) => i.id === idea.id) && <Tag>No longer active</Tag>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
        {clusters.length > 0 && (
          <div>
            <dt className="font-medium">Related directions</dt>
            <dd className="flex flex-wrap gap-3">
              {clusters.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="size-2.5 rounded-full" style={{ background: clusterColor(session.clusters, c.id) }} />
                  {c.name}
                </span>
              ))}
            </dd>
          </div>
        )}
        {parked.map((p) => (
          <div key={p.clusterId} className="rounded-md border border-line-soft bg-wash px-3 py-2">
            <dt className="font-medium">
              {session.clusters.find((c) => c.id === p.clusterId)?.name ?? "This direction"} was set aside on purpose
            </dt>
            <dd className="text-muted">
              Reason: {p.reason}{" "}
              <Link href={sessionHref(session, "analysis")} className="underline">
                Review it on the analysis tab
              </Link>
            </dd>
          </div>
        ))}
        <div>
          <dt className="font-medium">Activity</dt>
          <dd>
            <ul className="space-y-0.5 text-muted">
              {activity(session, intervention).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </dd>
        </div>
        {result && (
          <div className="rounded-md border border-edge-lichen bg-tint-lichen px-3 py-2">
            <dt className="flex flex-wrap items-center gap-2 font-medium">
              Added: {result.title} <OriginTag origin={result.originType} />
            </dt>
            <dd className="text-muted">{result.description}</dd>
          </div>
        )}
      </dl>
      </div>

      <div className="no-print mt-4 flex flex-wrap gap-2">
        {status === "suggested" && <Button variant="primary" onClick={() => setStatus("accepted")}><Check aria-hidden className="size-4" />Accept</Button>}
        {status === "accepted" && <Button onClick={() => setStatus("active")}><Compass aria-hidden className="size-4" />Start exploring</Button>}
        {(status === "accepted" || status === "active") && (
          <Button variant="primary" onClick={complete}><CheckCheck aria-hidden className="size-4" />Complete</Button>
        )}
        {status !== "completed" && status !== "dismissed" && (
          <Button variant="quiet" onClick={() => setStatus("dismissed")}><X aria-hidden className="size-4" />Dismiss</Button>
        )}
        {status === "dismissed" && <Button onClick={() => setStatus("suggested")}>Restore</Button>}
      </div>
    </Panel>
  );
}

export function InterventionsView() {
  const { session, update } = useCurrentSession();

  if (session.interventions.length === 0) {
    return (
      <EmptyState
        title="No interventions yet"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href={sessionHref(session, "analysis")} className={buttonClass("primary")}>Open the analysis</Link>
            <Link href={sessionHref(demoSession, "interventions")} className={buttonClass("secondary")}>See them in the demo</Link>
          </div>
        }
      >
        Interventions are suggested from the analysis. This prototype has them only for the demo session; the build
        phase generates them for every session.
      </EmptyState>
    );
  }

  const { directions } = analyze(session, session.snapshotStage);
  const anyCompleted = session.interventions.some((i) => i.status === "completed");

  return (
    <div className="space-y-5">
      <DemoDataBanner isDemo={session.isDemo} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted">
          Suggestions to reopen directions the team moved away from. They are pre-written for this prototype, not
          generated. {directions && `Starting directions represented now: ${directions.represented} of ${directions.total}.`}
        </p>
        <Link href={sessionHref(session, "analysis")} className={buttonClass("secondary", "no-print")}>
          See the analysis
        </Link>
      </div>

      <div className="space-y-6">
        {session.interventions.map((intervention) => (
          <Card key={intervention.id} session={session} intervention={intervention} update={update} />
        ))}
      </div>

      {anyCompleted && (
        <Panel title="Keep going">
          <p className="text-sm text-muted">
            Take what the intervention reopened back to the team for another round. Changes are recorded after the
            intervention, so the final record stays as it was.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={sessionHref(session)}
              onClick={() => update((s) => setSessionStage(s, "exploration"))}
              className={buttonClass("primary")}
            >
              Start another exploration round
            </Link>
            <Link href={sessionHref(session, "report")} className={buttonClass("secondary")}>
              Go to the report
            </Link>
          </div>
        </Panel>
      )}
    </div>
  );
}
