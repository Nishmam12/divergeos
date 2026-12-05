"use client";

// Diversity Guard: see what an AI rewrite would do before accepting it. The rewrite and the alternative are
// pre-written samples from the fixture; the before/after figures are computed from them.
import { percent } from "@/components/analysis/model";
import { Button, DemoDataBanner, OriginTag, Tag } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { previewGuardChoice } from "@/lib/session";
import type { AnalysisSnapshot, ThinkingSession } from "@/types";

type Choice = "rewrite" | "divergent";

const TITLE: Record<Choice, string> = { rewrite: "Suggested AI rewrite", divergent: "Divergent alternative" };
const ACCEPT: Record<Choice, string> = { rewrite: "Accept the rewrite", divergent: "Accept the divergent alternative" };

const share = (n: number | null) => (n === null ? "—" : percent(n));
const directions = (s: AnalysisSnapshot) => (s.directions ? `${s.directions.represented} of ${s.directions.total}` : "—");

function Change({ label, before, after }: { label: string; before: string; after: string }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium">{before === after ? `${before} (no change)` : `${before} → ${after}`}</dd>
    </div>
  );
}

export function GuardModal({ session, previewId, error, onAccept, onClose }: {
  session: ThinkingSession;
  previewId: string | null;
  error?: string;
  onAccept: (previewId: string, choice: Choice) => void;
  onClose: () => void;
}) {
  const preview = session.guardPreviews.find((p) => p.id === previewId);
  const current = session.ideas.find((i) => i.id === preview?.ideaId);

  return (
    <Modal open={preview !== undefined && current !== undefined} onClose={onClose} title="Diversity Guard">
      {preview && current && (
        <div className="space-y-4">
          <DemoDataBanner isDemo={session.isDemo} />
          <p className="text-sm text-muted">
            <strong className="text-ink">Pre-written sample.</strong> The rewrite and the alternative are written in advance;
            no AI runs in this prototype.
          </p>
          <section aria-label="Current idea">
            <h3 className="text-sm text-muted">Your idea now</h3>
            <p className="font-medium">{current.title}</p>
            <p className="mt-1 text-sm text-muted">{current.description}</p>
          </section>
          {current.preserved && (
            <p className="text-sm">
              You marked this idea to keep. Accepting makes a new AI-assisted version that is still marked to keep, and the
              current wording stays in the idea&apos;s history.
            </p>
          )}
          {(["rewrite", "divergent"] as Choice[]).map((choice) => {
            const effect = previewGuardChoice(session, preview.id, choice);
            const { idea } = preview[choice];
            return (
              <section key={choice} aria-label={TITLE[choice]} className={`rounded-lg border p-4 ${choice === "divergent" ? "border-ink" : "border-line-strong"}`}>
                <h3 className="font-medium">{TITLE[choice]}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-medium">{idea.title}</span>
                  <OriginTag origin={idea.originType} />
                  <Tag tone="coral">Sample</Tag>
                </p>
                <p className="mt-1 text-sm text-muted">{idea.description}</p>
                {effect && (
                  <dl className="mt-3 grid gap-2 sm:grid-cols-3">
                    <Change label="Starting directions represented" before={directions(effect.before)} after={directions(effect.after)} />
                    <Change label="Largest direction's share" before={share(effect.before.topClusterShare)} after={share(effect.after.topClusterShare)} />
                    <Change label="Inside the AI default zone" before={share(effect.before.aiOverlap)} after={share(effect.after.aiOverlap)} />
                  </dl>
                )}
                <Button variant={choice === "divergent" ? "primary" : "secondary"} className="mt-3" onClick={() => onAccept(preview.id, choice)}>
                  {ACCEPT[choice]}
                </Button>
              </section>
            );
          })}
          {error && <p role="alert" className="text-sm text-coral">{error}</p>}
          <Button variant="quiet" onClick={onClose}>Keep my idea as it is</Button>
        </div>
      )}
    </Modal>
  );
}
