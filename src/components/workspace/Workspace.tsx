"use client";

import Link from "next/link";
import { CheckCircle2, Clock, FolderPlus, Merge, Plus } from "lucide-react";
import { NextStep } from "@/components/ui/NextStep";
import { useEffect, useRef, useState } from "react";
import { useCurrentSession } from "@/components/shell/SessionFrame";
import { Button, EmptyState, Field, StageBar, buttonClass, inputClass } from "@/components/ui";
import { Modal } from "@/components/ui/dialog";
import { isActive } from "@/lib/metrics";
import { sessionHref } from "@/lib/routes";
import {
  addCluster,
  addIdea,
  applyGuardChoice,
  assignCluster,
  bringBack,
  mergeIdeas,
  previewGuardChoice,
  setAsideIdeas,
  setIdeaStatus,
  setParticipationStatus,
  setPreserved,
  setSessionStage,
  visibleIdeas,
} from "@/lib/session";
import { newId, now } from "@/store";
import type { Idea, IdeaStatus, OriginType, SessionStage } from "@/types";
import { Desk, SoloDesk } from "./Desk";
import { dropAction, type DropTarget } from "./drag";
import { DropBar } from "./DropBar";
import { GuardModal } from "./GuardModal";
import { IdeaCard } from "./IdeaCard";
import { IdeaDetail } from "./IdeaDetail";
import { IdeaForm } from "./IdeaForm";
import { STATUS_LABEL } from "./labels";
import { ThemeForm } from "./ThemeForm";
import { Tray } from "./Tray";
import { useCardDrag } from "./useCardDrag";
import {
  EMPTY_IDEA,
  NO_FILTER,
  REASON_LIMIT,
  deleteDraft,
  deskColumns,
  editIdea,
  filterIdeas,
  impliedStatus,
  isFiltering,
  pendingSubmitters,
  rawFromIdea,
  setAside,
  stageMove,
  withoutBlanks,
  type IdeaFields,
  type IdeaFilter,
} from "./rules";

type Editing = { mode: "add" } | { mode: "edit"; idea: Idea } | { mode: "merge" } | null;

const selectClass = "mt-1 block min-h-10 rounded-md border border-line-strong bg-wash px-3 text-base text-ink sm:text-sm";

export function Workspace() {
  const { session, viewerId, setViewer, update } = useCurrentSession();
  const [editing, setEditing] = useState<Editing>(null);
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState("");
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<IdeaFilter>(NO_FILTER);
  const [mergeIds, setMergeIds] = useState<string[]>([]);
  const [themeOpen, setThemeOpen] = useState(false);
  const [guardId, setGuardId] = useState<string | null>(null);
  const [guardError, setGuardError] = useState<string>();
  const [asideIdea, setAsideIdea] = useState<Idea | null>(null);
  const [asideReason, setAsideReason] = useState("");
  const [asideError, setAsideError] = useState<string>();
  const [movingIds, setMovingIds] = useState<string[]>([]);
  /** A selector for the control to focus once the change has been drawn. */
  const refocus = useRef<string | null>(null);

  // Moving, setting aside and bringing back all remove the control that was used. Put the focus where the idea went.
  // This runs after the dialog's own effect, so closing a dialog does not undo it.
  useEffect(() => {
    if (!refocus.current) return;
    document.querySelector<HTMLElement>(refocus.current)?.focus();
    refocus.current = null;
  });

  const independent = session.currentStage === "independent";
  const viewer = session.participants.find((p) => p.id === viewerId);
  const submittedCount = session.participants.length - pendingSubmitters(session).length;
  const locked = independent && viewer?.participationStatus === "submitted";
  const nameOf = (id: string | null) => session.participants.find((p) => p.id === id)?.name;

  // Everything below starts from what this viewer may see.
  const visible = visibleIdeas(session, viewerId);
  const ideas = visible.filter((idea) => isActive(idea, session.snapshotStage));
  const shown = filterIdeas(ideas, filter);
  // Nothing set aside is listed while ideas are still private.
  const aside = independent ? [] : setAsideIdeas(session);
  const selection = mergeIds.filter((id) => ideas.some((i) => i.id === id));
  const ungrouped = ideas.some((i) => !session.clusters.some((c) => c.id === i.clusterId));
  /** The selection before a drop opened the merge form; put back if the form is cancelled. */
  const beforeDrop = useRef<string[] | null>(null);
  const close = () => {
    if (beforeDrop.current) setMergeIds(beforeDrop.current);
    beforeDrop.current = null;
    setFormError(undefined);
    setEditing(null);
  };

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
      // `editIdea` decides between editing in place and making a new version, and does nothing for an unchanged save.
      const result = editIdea(session, editing.idea, fields, { id: newId("i"), evolutionId: newId("e"), timestamp: now() });
      if (result.kind === "refused") return setFormError("This idea can no longer be changed.");
      if (result.kind === "changed") update(() => result.session);
    } else if (editing?.mode === "merge") {
      const titles = selection.map((id) => `"${ideas.find((i) => i.id === id)?.title}"`).join(" and ");
      const next = mergeIdeas(session, selection, {
        id: newId("i"),
        evolutionId: newId("e"),
        timestamp: now(),
        note: `Merged ${titles} by hand.`,
        fields: withoutBlanks(fields),
      });
      if (next === session) return setFormError("These ideas can't be merged. Pick two or more that are still active.");
      update(() => next);
      setMergeIds([]);
      beforeDrop.current = null;
    }
    close();
  }

  // A Guard preview is offered only where the helpers can actually apply it.
  const guardFor = (idea: Idea) =>
    session.guardPreviews.find((p) => p.ideaId === idea.id && previewGuardChoice(session, p.id, "rewrite") !== null);

  function acceptGuard(previewId: string, choice: "rewrite" | "divergent") {
    const next = applyGuardChoice(session, previewId, choice);
    if (next === session) return setGuardError("That suggestion can't be applied any more.");
    update(() => next);
    setGuardError(undefined);
    setGuardId(null);
  }

  function confirmSetAside() {
    if (!asideIdea) return;
    const result = setAside(session, asideIdea, asideReason, { evolutionId: newId("e"), timestamp: now() });
    if (result.kind === "refused") return setAsideError(result.reason);
    refocus.current = `[data-bring-back="${CSS.escape(asideIdea.id)}"]`;
    update(() => result.session);
    closeAside();
  }

  function closeAside() {
    setAsideIdea(null);
    setAsideReason("");
    setAsideError(undefined);
  }

  function returnIdea(idea: Idea) {
    const id = newId("i");
    const next = bringBack(session, idea.id, { id, evolutionId: newId("e"), timestamp: now() });
    if (next === session) return setNotice(`"${idea.title}" can't be brought back any more.`);
    refocus.current = `[data-card="${CSS.escape(id)}"] button`;
    update(() => next);
    setNotice(`Brought back "${idea.title}".`);
  }

  function removeDraft(idea: Idea) {
    const next = deleteDraft(session, idea.id);
    if (next === session) return setFormError("This idea can no longer be deleted.");
    refocus.current = "[data-add-idea]";
    update(() => next);
    close();
    setNotice(`Deleted "${idea.title}".`);
  }

  // Dragging only repeats what the buttons and selects already do.
  function dropCard(ideaId: string, target: DropTarget) {
    const action = dropAction(session, ideaId, target);
    if (action.kind === "move") update((s) => assignCluster(s, ideaId, action.clusterId));
    else if (action.kind === "merge") {
      beforeDrop.current = selection;
      setMergeIds(action.ids);
      setFormError(undefined);
      setEditing({ mode: "merge" });
    } else if (action.kind === "set_aside") {
      setAsideError(undefined);
      setAsideIdea(session.ideas.find((i) => i.id === ideaId) ?? null);
    } else if (action.kind === "refused") setNotice(action.reason);
  }
  const { held, start } = useCardDrag(dropCard);
  const aim = held?.target ? dropAction(session, held.id, held.target) : null;

  function dropHint(): string {
    if (aim?.kind === "refused") return held?.target?.kind === "tray" ? aim.reason : "";
    if (aim?.kind === "set_aside") return "Let go to set it aside.";
    if (aim?.kind === "merge") return `Let go to merge with “${ideas.find((i) => i.id === aim.ids[0])?.title}”.`;
    if (aim?.kind === "move") return `Let go to move it to ${session.clusters.find((c) => c.id === aim.clusterId)?.name ?? "Not grouped"}.`;
    return "";
  }

  const setMark = (idea: Idea, mark: IdeaStatus | "") =>
    update((s) => setIdeaStatus(s, idea.id, mark || impliedStatus(s, s.ideas.find((i) => i.id === idea.id) ?? idea)));

  const card = (idea: Idea) => (
    <IdeaCard
      key={idea.id}
      idea={idea}
      session={session}
      authorName={nameOf(idea.originParticipantId)}
      shared={!independent}
      canEdit={!locked && (!independent || idea.originParticipantId === viewerId)}
      selected={selection.includes(idea.id)}
      moving={movingIds.includes(idea.id)}
      onMoving={(open) => setMovingIds(open ? [...movingIds, idea.id] : movingIds.filter((id) => id !== idea.id))}
      carried={held?.id === idea.id ? held : undefined}
      aimedAt={aim?.kind === "merge" && aim.ids[0] === idea.id}
      onGrab={independent ? undefined : (event) => start(event, idea.id)}
      onSelect={(on) => setMergeIds(on ? [...selection, idea.id] : selection.filter((id) => id !== idea.id))}
      onDetails={() => setSelectedId(idea.id)}
      onEdit={() => { setFormError(undefined); setEditing({ mode: "edit", idea }); }}
      onTheme={(clusterId) => {
        refocus.current = `[data-card="${CSS.escape(idea.id)}"] [data-theme-select]`;
        update((s) => assignCluster(s, idea.id, clusterId));
      }}
      onMark={(mark) => setMark(idea, mark)}
      onKeep={() => update((s) => setPreserved(s, idea.id, !idea.preserved))}
      onSetAside={() => { setAsideError(undefined); setAsideIdea(idea); }}
      onGuard={!independent && guardFor(idea) ? () => { setGuardError(undefined); setGuardId(guardFor(idea)!.id); } : undefined}
    />
  );

  function nextStep(): { text: string; action?: React.ReactNode } {
    const open = (view: "analysis" | "interventions" | "report", label: string) => (
      <Link href={sessionHref(session, view)} className={buttonClass("primary")}>{label}</Link>
    );
    switch (session.currentStage) {
      case "independent":
        return {
          text: pendingSubmitters(session).length === 0
            ? "Everyone has submitted. End independent thinking to share the ideas."
            : "Write your ideas, then press Submit. To play a teammate, pick them in Viewing as and add their ideas.",
        };
      case "exploration":
      case "refinement":
        if (ungrouped) {
          return {
            text:
              "Group ideas into themes. The analysis compares themes, so ungrouped ideas don't count as a direction yet." +
              (session.clusters.length > 0 ? " Use the tag button on a card, or drag it by its coloured strip, to put it in a theme." : ""),
            action: session.clusters.length > 0 ? undefined : <Button variant="primary" onClick={() => setThemeOpen(true)}>Create a theme</Button>,
          };
        }
        return session.currentStage === "exploration"
          ? { text: "Merge, edit, keep or set aside ideas, then move to 3. AI refinement or 4. Analysis." }
          : { text: "Refine ideas by hand with Edit, then open the analysis.", action: open("analysis", "Open the analysis") };
      case "analysis":
        return { text: "See what the team kept and lost.", action: open("analysis", "Open the analysis") };
      case "intervention":
        return {
          text: session.isDemo ? "Review the suggested interventions." : "Interventions are pre-written for the demo only in this prototype.",
          action: open("interventions", "Open interventions"),
        };
      default:
        return { text: "The session is ready to summarise.", action: open("report", "Open the report") };
    }
  }
  const next = nextStep();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-full space-y-2">
          <StageBar current={session.currentStage} onSelect={moveTo} locked={session.currentStage === "independent" ? [] : ["independent"]} />
          <p aria-live="polite" className="text-sm text-muted">{notice}</p>
        </div>
        <div>
        <label className="text-sm font-medium">
          Viewing as
          <select value={viewerId} onChange={(event) => setViewer(event.target.value)} className={selectClass}>
            {session.participants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        {viewerId !== session.participants[0]?.id && (
            <span className="mt-1 block text-sm font-normal text-muted">
              You&apos;re writing as {viewer?.name}. Switch back to {session.participants[0]?.name} when done.
            </span>
          )}
        </div>
      </div>

      <NextStep action={next.action}>{next.text}</NextStep>

      {independent && (
        <section aria-label="Independent thinking" className="panel-surface p-4 sm:p-5">
          <h2 className="text-lg font-medium">Independent thinking</h2>
          <p className="mt-1 text-muted">
            Write your own ideas first. Teammates&apos; ideas stay hidden until this step ends, so nobody anchors on them.
            In this prototype the teammates are simulated: use &ldquo;Viewing as&rdquo; to write for them.
          </p>
          <p className="mt-3 font-medium">{submittedCount} of {session.participants.length} submitted</p>
          <ul role="list" aria-label="Who has submitted" className="mt-2 flex flex-wrap gap-2">
            {session.participants.map((p) => {
              const done = p.participationStatus === "submitted";
              return (
                <li
                  key={p.id}
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-sm ${done ? "border-edge-fern bg-tint-fern text-fern" : "border-line-strong bg-overlay text-ink"} ${p.id === viewerId ? "outline-2 outline-offset-2 outline-coral" : ""}`}
                >
                  {done ? <CheckCircle2 aria-hidden className="size-4" /> : <Clock aria-hidden className="size-4" />}
                  {p.name}: {done ? "Submitted" : "Writing"}
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button
              variant="primary"
              disabled={locked || ideas.length === 0}
              onClick={() => update((s) => setParticipationStatus(s, viewerId, "submitted"))}
            >
              {locked ? "Submitted" : viewer?.name === "You" ? "Submit my ideas" : `Submit ideas for ${viewer?.name ?? "this person"}`}
            </Button>
            <Button onClick={() => moveTo("exploration")}>End independent thinking</Button>
          </div>
          {ideas.length === 0 && !locked && <p className="mt-2 text-sm text-muted">Add at least one idea to submit.</p>}
        </section>
      )}

      <section aria-label="Ideas" className="panel-surface p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg text-ink-bright">
              {independent ? `Ideas by ${viewer?.name ?? "you"}` : "Ideas"} ({ideas.length})
            </h2>
            {!independent && (
              <p className="text-[13px] text-muted">Select ideas to merge. Drag a card by its strip to move it to another theme.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            {!independent && (
              <>
                <Button onClick={() => setThemeOpen(true)}><FolderPlus aria-hidden className="size-4" />New theme</Button>
                <Button disabled={selection.length < 2} onClick={() => { setFormError(undefined); setEditing({ mode: "merge" }); }}>
                  <Merge aria-hidden className="size-4" />Merge selected ({selection.length})
                </Button>
              </>
            )}
            <Button data-add-idea variant="primary" disabled={locked} onClick={() => { setFormError(undefined); setEditing({ mode: "add" }); }}>
              <Plus aria-hidden className="size-4" />Add an idea
            </Button>
          </div>
        </div>

        {session.currentStage === "refinement" && (
          <p className="mb-3 text-sm text-muted">
            AI-assisted refinement arrives in the build phase. For now, refine ideas by hand with Edit; each save is recorded
            as a human edit.
          </p>
        )}
        {ideas.length > 0 && (
          <div role="search" aria-label="Search and filter ideas" className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm font-medium sm:col-span-2 lg:col-span-1">
              Search ideas
              <input
                type="search"
                value={filter.query}
                onChange={(event) => setFilter({ ...filter, query: event.target.value })}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className="text-sm font-medium">
              Status
              <select value={filter.status} onChange={(event) => setFilter({ ...filter, status: event.target.value as IdeaFilter["status"] })} className={`${selectClass} w-full`}>
                <option value="all">All</option>
                {(Object.keys(STATUS_LABEL) as IdeaStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">
              Written by
              <select value={filter.origin} onChange={(event) => setFilter({ ...filter, origin: event.target.value as OriginType | "all" })} className={`${selectClass} w-full`}>
                <option value="all">Anyone</option>
                <option value="human">Human</option>
                <option value="ai_assisted">AI-assisted</option>
                <option value="ai_generated">AI-generated</option>
              </select>
            </label>
            {!independent && (
              <label className="text-sm font-medium">
                Theme
                <select value={filter.theme} onChange={(event) => setFilter({ ...filter, theme: event.target.value })} className={`${selectClass} w-full`}>
                  <option value="all">All themes</option>
                  <option value="none">Not grouped</option>
                  {session.clusters.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
            )}
          </div>
        )}
        {isFiltering(filter) && (
          <p className="mb-3 flex flex-wrap items-center gap-3 text-sm text-muted">
            <span aria-live="polite">Showing {shown.length} of {ideas.length}</span>
            <Button variant="quiet" className="min-h-8 px-2" onClick={() => setFilter(NO_FILTER)}>Clear filters</Button>
          </p>
        )}

        {ideas.length === 0 ? (
          <EmptyState title={independent ? "No ideas yet" : aside.length > 0 ? "No active ideas" : "No ideas in this session"}>
            {independent ? "Add your first idea. Only you can see it until this step ends." : "Add an idea to get started."}
          </EmptyState>
        ) : shown.length === 0 ? (
          <EmptyState title="No ideas match">Try a different search, or clear the filters.</EmptyState>
        ) : independent ? (
          <SoloDesk ideas={shown} renderCard={card} />
        ) : (
          <Desk
            session={session}
            columns={deskColumns(session, shown)}
            aimedColumn={aim?.kind === "move" ? (aim.clusterId ?? null) : undefined}
            renderCard={card}
          />
        )}
      </section>

      {!independent && <Tray session={session} ideas={aside} onBringBack={returnIdea} />}
      {!independent && (
        <p className="text-[13px] text-muted">
          Diversity Guard previews an AI rewrite before you accept it. This prototype has one pre-written sample, on an idea in
          the demo session; live Guard arrives in the build phase.
        </p>
      )}

      {held && <DropBar over={held.target?.kind === "tray"} hint={dropHint()} />}

      <IdeaDetail session={session} visible={visible} ideaId={selectedId} onSelect={setSelectedId} onClose={() => setSelectedId(null)} />
      <GuardModal session={session} previewId={guardId} error={guardError} onAccept={acceptGuard} onClose={() => setGuardId(null)} />

      <Modal
        open={editing !== null}
        onClose={close}
        title={editing?.mode === "edit" ? "Edit idea" : editing?.mode === "merge" ? "Merge ideas" : "Add an idea"}
      >
        {editing && (
          <>
            {editing.mode === "edit" && !independent && (
              <p className="mb-3 text-sm text-muted">Saving creates a new version. The earlier one stays in the idea&apos;s history.</p>
            )}
            {editing.mode === "merge" && (
              <p className="mb-3 text-sm text-muted">
                Merging {selection.length} ideas creates one new idea. The originals stay in its history. Fields you leave
                blank keep what the originals had.
                {ideas.some((i) => selection.includes(i.id) && i.preserved) && " One of them is marked to keep, so the new idea is too."}
              </p>
            )}
            <IdeaForm
              initial={editing.mode === "edit" ? rawFromIdea(editing.idea) : EMPTY_IDEA}
              submitLabel={editing.mode === "edit" ? "Save" : editing.mode === "merge" ? "Merge ideas" : "Add idea"}
              serverError={formError}
              onSubmit={save}
              onCancel={close}
            />
            {editing.mode === "edit" && independent && (
              <div className="mt-4 border-t border-line-soft pt-3">
                <Button variant="quiet" className="text-coral!" onClick={() => removeDraft(editing.idea)}>
                  Delete this draft
                </Button>
                <p className="mt-1 text-sm text-muted">Drafts can be deleted until independent thinking ends. Later, set an idea aside instead.</p>
              </div>
            )}
          </>
        )}
      </Modal>

      <Modal open={asideIdea !== null} onClose={closeAside} title="Set this idea aside?">
        {asideIdea && (
          <div className="space-y-4">
            <p className="text-sm">
              &ldquo;{asideIdea.title}&rdquo; leaves the active ideas, and the analysis will list it as no longer represented.
              It stays in the idea&apos;s history, and the team can see why it was set aside.
            </p>
            <Field label="Reason (optional)">
              <input
                type="text"
                value={asideReason}
                maxLength={REASON_LIMIT}
                onChange={(event) => setAsideReason(event.target.value)}
                className={inputClass}
              />
            </Field>
            {asideError && <p role="alert" className="text-sm text-coral">{asideError}</p>}
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" onClick={confirmSetAside}>Set aside</Button>
              <Button variant="quiet" onClick={closeAside}>Keep it active</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={themeOpen} onClose={() => setThemeOpen(false)} title="New theme">
        {themeOpen && (
          <ThemeForm
            taken={session.clusters.map((c) => c.name)}
            onCancel={() => setThemeOpen(false)}
            onSubmit={(name, description) => {
              update((s) => addCluster(s, { id: newId("c"), name, description }));
              setThemeOpen(false);
            }}
          />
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
