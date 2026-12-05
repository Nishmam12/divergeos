// Pure rules for the workspace. Idea text is untrusted: trim it, cap it, and require what an idea needs.
import { isActive, parentIds } from "@/lib/metrics";
import { dropIdea, refineIdea, updateIdea } from "@/lib/session";
import type { Idea, IdeaStatus, Participant, SessionStage, ThinkingSession } from "@/types";

export const IDEA_LIMITS = { title: 120, description: 800, short: 200, notes: 600 } as const;

export interface RawIdea {
  title: string;
  description: string;
  intendedUser: string;
  problem: string;
  mechanism: string;
  notes: string;
}

export type IdeaField = keyof RawIdea;
export type IdeaFields = Pick<Idea, "title" | "description" | "intendedUser" | "problem" | "mechanism"> & { notes?: string };

export const EMPTY_IDEA: RawIdea = { title: "", description: "", intendedUser: "", problem: "", mechanism: "", notes: "" };

export const rawFromIdea = (idea: Idea): RawIdea => ({
  title: idea.title,
  description: idea.description,
  intendedUser: idea.intendedUser,
  problem: idea.problem,
  mechanism: idea.mechanism,
  notes: idea.notes ?? "",
});

/** Ids and the clock come from the caller, so these rules stay pure and repeatable. */
export interface ChangeIds {
  id: string;
  evolutionId: string;
  timestamp: string;
}

/** `refused` means the session helpers declined the change; `unchanged` means there was nothing to save. */
export type EditResult = { kind: "unchanged" } | { kind: "refused" } | { kind: "changed"; session: ThinkingSession };

const sameFields = (a: IdeaFields, b: IdeaFields) =>
  a.title === b.title &&
  a.description === b.description &&
  a.intendedUser === b.intendedUser &&
  a.problem === b.problem &&
  a.mechanism === b.mechanism &&
  (a.notes ?? "") === (b.notes ?? "");

/**
 * Saves an edit. During independent thinking the idea is still a first draft, so it changes in place and
 * emptied notes are really removed. Afterwards an edit makes a new version, so the old one stays in the lineage.
 * Saving without a change does nothing: no new version, no history record.
 */
export function editIdea(session: ThinkingSession, idea: Idea, fields: IdeaFields, ids: ChangeIds): EditResult {
  // Compare like with like: the idea's own text goes through the same trimming and capping as the form's.
  const current = parseIdea(rawFromIdea(idea));
  if (current.ok && sameFields(current.fields, fields)) return { kind: "unchanged" };

  if (session.currentStage === "independent") {
    return { kind: "changed", session: updateIdea(session, idea.id, { notes: undefined, ...fields }) };
  }
  const next = refineIdea(session, idea.id, {
    id: ids.id,
    evolutionId: ids.evolutionId,
    timestamp: ids.timestamp,
    note: "Edited by hand.",
    source: "human_edit",
    // A kept idea stays kept: the form has no such field, and a new version would otherwise reset it.
    fields: { ...fields, preserved: idea.preserved },
  });
  return next === session ? { kind: "refused" } : { kind: "changed", session: next };
}

/**
 * Deletes a first draft outright. Only during independent thinking, and only while nothing refers to the idea:
 * after that, ideas leave through "set aside" so the history keeps them.
 */
export function deleteDraft(session: ThinkingSession, ideaId: string): ThinkingSession {
  if (session.currentStage !== "independent" || session.snapshotStage !== "baseline") return session;
  if (!session.ideas.some((i) => i.id === ideaId)) return session;
  const referenced =
    session.evolutions.some((e) => e.sourceIdeaIds.includes(ideaId) || e.resultingIdeaId === ideaId) ||
    session.comments.some((c) => c.ideaId === ideaId) ||
    session.guardPreviews.some((p) => p.ideaId === ideaId) ||
    session.interventions.some((i) => i.relatedIdeaIds.includes(ideaId));
  return referenced ? session : { ...session, ideas: session.ideas.filter((i) => i.id !== ideaId) };
}

export const REASON_LIMIT = 200;
export const KEPT_REASON = "Stop keeping this idea first.";

export type SetAsideResult = { kind: "refused"; reason: string } | { kind: "changed"; session: ThinkingSession };

/** Takes an idea out of the active set on purpose. Its record and lineage stay. */
export function setAside(session: ThinkingSession, idea: Idea, reason: string, ids: Pick<ChangeIds, "evolutionId" | "timestamp">): SetAsideResult {
  if (idea.preserved) return { kind: "refused", reason: KEPT_REASON };
  const why = reason.trim().slice(0, REASON_LIMIT);
  const next = dropIdea(session, idea.id, {
    evolutionId: ids.evolutionId,
    timestamp: ids.timestamp,
    note: why ? `Set aside: ${why}` : "Set aside by the team.",
  });
  return next === session ? { kind: "refused", reason: "This idea can't be set aside any more." } : { kind: "changed", session: next };
}

/** For a merge: blank optional fields must not overwrite what the merged ideas already carry. */
export function withoutBlanks(fields: IdeaFields): Pick<IdeaFields, "title" | "description"> & Partial<IdeaFields> {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== "")) as Pick<IdeaFields, "title" | "description"> &
    Partial<IdeaFields>;
}

export type ParsedIdea = { ok: true; fields: IdeaFields } | { ok: false; errors: Partial<Record<IdeaField, string>> };

export function parseIdea(raw: RawIdea): ParsedIdea {
  const title = raw.title.trim().slice(0, IDEA_LIMITS.title);
  const description = raw.description.trim().slice(0, IDEA_LIMITS.description);
  const errors: Partial<Record<IdeaField, string>> = {};
  if (!title) errors.title = "Give the idea a short title.";
  if (!description) errors.description = "Describe the idea in a sentence or two.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const notes = raw.notes.trim().slice(0, IDEA_LIMITS.notes);
  return {
    ok: true,
    fields: {
      title,
      description,
      intendedUser: raw.intendedUser.trim().slice(0, IDEA_LIMITS.short),
      problem: raw.problem.trim().slice(0, IDEA_LIMITS.short),
      mechanism: raw.mechanism.trim().slice(0, IDEA_LIMITS.short),
      ...(notes && { notes }),
    },
  };
}

export interface IdeaFilter {
  query: string;
  status: IdeaStatus | "all";
  origin: Idea["originType"] | "all";
  /** A theme id, "none" for ideas not grouped yet, or "all". */
  theme: string;
}

export const NO_FILTER: IdeaFilter = { query: "", status: "all", origin: "all", theme: "all" };

export const isFiltering = (filter: IdeaFilter): boolean =>
  filter.query.trim() !== "" || filter.status !== "all" || filter.origin !== "all" || filter.theme !== "all";

/** Search is plain, case-insensitive text matching over the idea's own words. */
export function filterIdeas(ideas: Idea[], filter: IdeaFilter): Idea[] {
  const words = filter.query.toLowerCase().split(/\s+/).filter(Boolean);
  return ideas.filter((idea) => {
    if (filter.status !== "all" && idea.status !== filter.status) return false;
    if (filter.origin !== "all" && idea.originType !== filter.origin) return false;
    if (filter.theme === "none" ? idea.clusterId !== undefined : filter.theme !== "all" && idea.clusterId !== filter.theme) {
      return false;
    }
    const text = [idea.title, idea.description, idea.intendedUser, idea.problem, idea.mechanism, idea.notes ?? "", ...idea.tags]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

export interface DeskColumn {
  /** Undefined for the "Not grouped" column. */
  clusterId?: string;
  name: string;
  /** The ideas to show, after any search. */
  ideas: Idea[];
  /** Active ideas in this column, whatever the search says. */
  total: number;
  startedWith: number;
}

/** One column per theme, even an emptied one, then "Not grouped" if it has active ideas. */
export function deskColumns(session: ThinkingSession, shown: Idea[]): DeskColumn[] {
  const known = new Set(session.clusters.map((c) => c.id));
  const column = (name: string, clusterId: string | undefined, belongs: (i: Idea) => boolean): DeskColumn => ({
    clusterId,
    name,
    ideas: shown.filter(belongs),
    total: session.ideas.filter((i) => belongs(i) && isActive(i, session.snapshotStage)).length,
    startedWith: session.ideas.filter((i) => belongs(i) && i.introducedAt === "baseline").length,
  });
  const columns = session.clusters.map((c) => column(c.name, c.id, (i) => i.clusterId === c.id));
  const loose = column("Not grouped", undefined, (i) => !i.clusterId || !known.has(i.clusterId));
  return loose.total > 0 ? [...columns, loose] : columns;
}

/** `parked` and `underexplored` are set by hand; every other status comes from lineage. */
export const MARKABLE: IdeaStatus[] = ["parked", "underexplored"];

export const THEME_LIMITS = { name: 60, description: 200 } as const;

export function parseTheme(name: string, description: string, taken: string[] = []): { ok: true; name: string; description: string } | { ok: false; error: string } {
  const trimmed = name.trim().slice(0, THEME_LIMITS.name);
  if (!trimmed) return { ok: false, error: "Give the theme a name." };
  if (taken.some((t) => t.trim().toLowerCase() === trimmed.toLowerCase())) return { ok: false, error: "A theme with that name already exists." };
  return { ok: true, name: trimmed, description: description.trim().slice(0, THEME_LIMITS.description) };
}

export type StageMove = { allowed: true } | { allowed: false; reason: string };

/**
 * Once independent thinking has ended it cannot be reopened: that would hide everyone's ideas again
 * and close the analysis tabs. Going back from a later step to an earlier one is fine.
 */
export function stageMove(session: ThinkingSession, target: SessionStage): StageMove {
  if (target === session.currentStage) return { allowed: false, reason: "" };
  if (target === "independent") {
    return { allowed: false, reason: "Independent thinking has ended, so teammates' ideas stay shared." };
  }
  return { allowed: true };
}

/** Participants who have not submitted yet. */
export const pendingSubmitters = (session: ThinkingSession): Participant[] =>
  session.participants.filter((p) => p.participationStatus !== "submitted");

/**
 * The status the idea's lineage implies. Only `parked` and `underexplored` are set by hand;
 * clearing one of those marks goes back to this.
 */
export function impliedStatus(session: ThinkingSession, idea: Idea): IdeaStatus {
  if (parentIds(session, idea.id).length === 0) return idea.introducedAt === "baseline" ? "original" : "new";
  const made = session.evolutions.find((e) => e.resultingIdeaId === idea.id);
  if (made?.changeType === "merge") return "merged";
  if (made?.changeType === "revive") return "new";
  return "modified";
}
