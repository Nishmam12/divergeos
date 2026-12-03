"use client";

import { useState } from "react";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import { Button, EmptyState, OriginTag, StageBar, Tag } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { isActive } from "@/lib/metrics";
import { addIdea, refineIdea, setParticipationStatus, setSessionStage, updateIdea, visibleIdeas } from "@/lib/session";
import { newId, now } from "@/store";
import type { Idea, SessionStage } from "@/types";
import { IdeaForm } from "./IdeaForm";
import { EMPTY_IDEA, pendingSubmitters, rawFromIdea, stageMove, type IdeaFields } from "./rules";

type Editing = { mode: "add" } | { mode: "edit"; idea: Idea } | null;

export function Workspace() {
  const { session, viewerId, setViewer, update } = useCurrentSession();
  const [editing, setEditing] = useState<Editing>(null);
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState("");
  const [confirmingEnd, setConfirmingEnd] = useState(false);

  const independent = session.currentStage === "independent";
  const viewer = session.participants.find((p) => p.id === viewerId);
  const submittedCount = session.participants.length - pendingSubmitters(session).length;
  const locked = independent && viewer?.participationStatus === "submitted";
  const nameOf = (id: string | null) => session.participants.find((p) => p.id === id)?.name;

  // Everything below starts from what this viewer may see.
  const ideas = visibleIdeas(session, viewerId).filter((idea) => isActive(idea, session.snapshotStage));

  function moveTo(stage: SessionStage) {
    const move = stageMove(session, stage);
    setNotice(move.allowed ? "" : move.reason);
    if (!move.allowed) return;
    if (independent && pendingSubmitters(session).length > 0) return setConfirmingEnd(true);
    update((s) => setSessionStage(s, stage));
  }

  function save(fields: IdeaFields) {
    if (editing?.mode === "add") {
      const idea: Idea = {
        ...fields,
        id: newId("i"),
        originParticipantId: viewerId,
        originType: "human",
        status: independent ? "original" : "new",
        preserved: false,
        tags: [],
        introducedAt: session.snapshotStage,
      };
      update((s) => addIdea(s, idea));
    } else if (editing?.mode === "edit") {
      const { idea } = editing;
      if (independent) {
        // Still the person's own first draft: change it in place.
        update((s) => updateIdea(s, idea.id, fields));
      } else {
        // Later edits make a new version, so the earlier one stays in the lineage.
        const next = refineIdea(session, idea.id, {
          id: newId("i"),
          evolutionId: newId("e"),
          timestamp: now(),
          note: "Edited by hand.",
          source: "human_edit",
          fields,
        });
        if (next === session) return setFormError("This idea can no longer be changed.");
        update(() => next);
      }
    }
    setFormError(undefined);
    setEditing(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium">Session step</p>
          <StageBar current={session.currentStage} onSelect={moveTo} />
          <p aria-live="polite" className="min-h-5 text-sm text-muted">{notice}</p>
        </div>
        <label className="text-sm font-medium">
          Viewing as
          <select
            value={viewerId}
            onChange={(event) => setViewer(event.target.value)}
            className="mt-1 block min-h-10 rounded-md border border-line bg-surface px-3 text-base sm:text-sm"
          >
            {session.participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>

      {independent && (
        <section aria-label="Independent thinking" className="rounded-lg border border-line bg-surface p-4">
          <h2 className="text-lg font-semibold">Independent thinking</h2>
          <p className="mt-1 text-muted">
            Write your own ideas first. Teammates&apos; ideas stay hidden until this step ends, so nobody anchors on them.
            In this prototype the teammates are simulated: use &ldquo;Viewing as&rdquo; to write for them.
          </p>
          <p className="mt-3 font-medium">{submittedCount} of {session.participants.length} submitted</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button
              variant="primary"
              disabled={locked || ideas.length === 0}
              onClick={() => update((s) => setParticipationStatus(s, viewerId, "submitted"))}
            >
              {locked ? "Submitted" : `Submit ${viewer?.name === "You" ? "my" : `${viewer?.name ?? "their"}`} ideas`}
            </Button>
            <Button onClick={() => moveTo("exploration")}>End independent thinking</Button>
          </div>
          {ideas.length === 0 && !locked && <p className="mt-2 text-sm text-muted">Add at least one idea to submit.</p>}
        </section>
      )}

      <section aria-label="Ideas">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">
            {independent ? `Ideas by ${viewer?.name ?? "you"}` : "Ideas"} ({ideas.length})
          </h2>
          <Button variant="primary" disabled={locked} onClick={() => { setFormError(undefined); setEditing({ mode: "add" }); }}>
            Add an idea
          </Button>
        </div>
        {ideas.length === 0 ? (
          <EmptyState title={independent ? "No ideas yet" : "No ideas in this session"}>
            {independent ? "Add your first idea. Only you can see it until this step ends." : "Add an idea to get started."}
          </EmptyState>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {ideas.map((idea) => (
              <li key={idea.id} className="rounded-lg border border-line bg-surface p-4">
                <h3 className="break-words text-base font-semibold">{idea.title}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-1.5">
                  <OriginTag origin={idea.originType} />
                  <Tag>{idea.status}</Tag>
                  {nameOf(idea.originParticipantId) && !independent && <span className="text-sm text-muted">{nameOf(idea.originParticipantId)}</span>}
                </p>
                <p className="mt-2 break-words text-sm text-muted">{idea.description}</p>
                {!locked && (!independent || idea.originParticipantId === viewerId) && (
                  <Button
                    variant="quiet"
                    className="mt-2 px-0"
                    aria-label={`Edit ${idea.title}`}
                    onClick={() => { setFormError(undefined); setEditing({ mode: "edit", idea }); }}
                  >
                    Edit
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.mode === "edit" ? "Edit idea" : "Add an idea"}
      >
        {editing && (
          <>
            {editing.mode === "edit" && !independent && (
              <p className="mb-3 text-sm text-muted">
                Saving creates a new version. The earlier one stays in the idea&apos;s history.
              </p>
            )}
            <IdeaForm
              initial={editing.mode === "edit" ? rawFromIdea(editing.idea) : EMPTY_IDEA}
              submitLabel={editing.mode === "edit" ? "Save" : "Add idea"}
              serverError={formError}
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
          </>
        )}
      </Modal>

      <Modal open={confirmingEnd} onClose={() => setConfirmingEnd(false)} title="End independent thinking?">
        <p className="text-sm">
          Not everyone has submitted yet: {pendingSubmitters(session).map((p) => p.name).join(", ")}. Ending now shares
          everyone&apos;s ideas with the team, and this step cannot be reopened.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="primary"
            onClick={() => {
              setConfirmingEnd(false);
              update((s) => setSessionStage(s, "exploration"));
            }}
          >
            End it anyway
          </Button>
          <Button variant="quiet" onClick={() => setConfirmingEnd(false)}>Keep waiting</Button>
        </div>
      </Modal>
    </div>
  );
}
