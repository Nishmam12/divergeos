// Pure rules for the workspace. Idea text is untrusted: trim it, cap it, and require what an idea needs.
import { parentIds } from "@/lib/metrics";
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

export interface IdeaGroup {
  /** Undefined for ideas that are not grouped yet. */
  clusterId?: string;
  name: string;
  ideas: Idea[];
}

/** One group per theme that has ideas, in the session's theme order, then "Not grouped". */
export function groupByTheme(session: ThinkingSession, ideas: Idea[]): IdeaGroup[] {
  const groups: IdeaGroup[] = session.clusters.map((c) => ({
    clusterId: c.id,
    name: c.name,
    ideas: ideas.filter((i) => i.clusterId === c.id),
  }));
  const loose = ideas.filter((i) => !session.clusters.some((c) => c.id === i.clusterId));
  if (loose.length > 0) groups.push({ name: "Not grouped", ideas: loose });
  return groups.filter((g) => g.ideas.length > 0);
}

/** `parked` and `underexplored` are set by hand; every other status comes from lineage. */
export const MARKABLE: IdeaStatus[] = ["parked", "underexplored"];

export const THEME_LIMITS = { name: 60, description: 200 } as const;

export function parseTheme(name: string, description: string): { ok: true; name: string; description: string } | { ok: false; error: string } {
  const trimmed = name.trim().slice(0, THEME_LIMITS.name);
  if (!trimmed) return { ok: false, error: "Give the theme a name." };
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
