import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { activeIdeas, analyze, isActive } from "@/lib/metrics";
import {
  addIdea,
  createSession,
  setParticipationStatus,
  setPreserved,
  setSessionStage,
  simulatedParticipants,
} from "@/lib/session";
import type { Idea } from "@/types";
import {
  EMPTY_IDEA,
  IDEA_LIMITS,
  NO_FILTER,
  REASON_LIMIT,
  THEME_LIMITS,
  deleteDraft,
  deskColumns,
  editIdea,
  filterIdeas,
  impliedStatus,
  isFiltering,
  parseIdea,
  parseTheme,
  pendingSubmitters,
  rawFromIdea,
  setAside,
  stageMove,
} from "./rules";

const fresh = () =>
  createSession({
    id: "s-test",
    createdAt: "2026-12-03T00:00:00Z",
    title: "T",
    problemStatement: "P",
    objective: "",
    duration: "",
    constraints: [],
    teamSize: 3,
    participants: simulatedParticipants(3),
  });

describe("parseIdea", () => {
  it("requires a title and a description, and names the fields", () => {
    const result = parseIdea({ ...EMPTY_IDEA, title: "  " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["description", "title"]);
  });

  it("trims, caps and omits empty notes", () => {
    const result = parseIdea({ ...EMPTY_IDEA, title: "  A  ", description: "d".repeat(2000), mechanism: " m " });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.fields.title).toBe("A");
      expect(result.fields.description).toHaveLength(IDEA_LIMITS.description);
      expect(result.fields.mechanism).toBe("m");
      expect("notes" in result.fields).toBe(false);
    }
  });

  it("keeps markup as plain text", () => {
    const result = parseIdea({ ...EMPTY_IDEA, title: "<script>x</script>", description: "ok" });
    expect(result.ok && result.fields.title).toBe("<script>x</script>");
  });
});

describe("stageMove", () => {
  it("never reopens independent thinking once it has ended", () => {
    expect(stageMove(demoSession, "independent")).toMatchObject({ allowed: false });
    const started = fresh();
    expect(stageMove(started, "exploration")).toEqual({ allowed: true });
  });

  it("allows going back to an earlier step after independent", () => {
    expect(stageMove(demoSession, "exploration")).toEqual({ allowed: true });
  });

  it("treats the current step as a no-op", () => {
    expect(stageMove(demoSession, demoSession.currentStage)).toEqual({ allowed: false, reason: "" });
  });
});

describe("pendingSubmitters", () => {
  it("lists who has not submitted", () => {
    const session = fresh();
    expect(pendingSubmitters(session)).toHaveLength(3);
    const one = setParticipationStatus(session, "p-you", "submitted");
    expect(pendingSubmitters(one).map((p) => p.id)).toEqual(["p-2", "p-3"]);
  });
});

describe("filterIdeas", () => {
  const ideas = demoSession.ideas.filter((i) => i.introducedAt === "baseline");

  it("matches every word, in any field, ignoring case", () => {
    const found = filterIdeas(ideas, { ...NO_FILTER, query: "SHADOWING programme" });
    expect(found.map((i) => i.id)).toEqual(["i-shadowing"]);
  });

  it("returns everything for an empty query and filters by theme", () => {
    expect(filterIdeas(ideas, NO_FILTER)).toHaveLength(ideas.length);
    const discovery = filterIdeas(ideas, { ...NO_FILTER, theme: "c-discovery" });
    expect(discovery.length).toBeGreaterThan(0);
    expect(discovery.every((i) => i.clusterId === "c-discovery")).toBe(true);
  });

  it("filters ideas with no theme, by origin and by status", () => {
    const loose = [{ ...ideas[0], clusterId: undefined }, ...ideas.slice(1)];
    expect(filterIdeas(loose, { ...NO_FILTER, theme: "none" })).toHaveLength(1);
    expect(filterIdeas(ideas, { ...NO_FILTER, origin: "ai_generated" })).toEqual([]);
    const original = ideas.filter((i) => i.status === "original");
    expect(original.length).toBeGreaterThan(0);
    expect(original.length).toBeLessThan(ideas.length);
    expect(filterIdeas(ideas, { ...NO_FILTER, status: "original" }).map((i) => i.id)).toEqual(original.map((i) => i.id));
  });

  it("knows when a filter is active", () => {
    expect(isFiltering(NO_FILTER)).toBe(false);
    expect(isFiltering({ ...NO_FILTER, query: "  " })).toBe(false);
    expect(isFiltering({ ...NO_FILTER, status: "parked" })).toBe(true);
  });
});

describe("parseTheme", () => {
  it("requires a name and caps lengths", () => {
    expect(parseTheme("  ", "")).toMatchObject({ ok: false });
    expect(parseTheme(" alpha ", "", ["Alpha"])).toMatchObject({ ok: false });
    expect(parseTheme("Beta", "", ["Alpha"])).toMatchObject({ ok: true });
    const ok = parseTheme(` ${"n".repeat(200)} `, "d".repeat(500));
    expect(ok.ok && ok.name).toHaveLength(THEME_LIMITS.name);
    expect(ok.ok && ok.description).toHaveLength(THEME_LIMITS.description);
  });
});

describe("impliedStatus", () => {
  it("matches every demo idea that is not marked by hand", () => {
    for (const idea of demoSession.ideas) {
      if (idea.status === "parked" || idea.status === "underexplored") continue;
      expect(impliedStatus(demoSession, idea), idea.id).toBe(idea.status);
    }
  });
});

const ids = { id: "i-new", evolutionId: "e-new", timestamp: "2026-12-03T10:00:00Z" };

const draft = (extra: Partial<Idea> = {}): Idea => ({
  id: "i-draft",
  title: "Night service",
  description: "Run the shuttle later.",
  intendedUser: "Students",
  problem: "Last bus is early",
  mechanism: "Extra shuttle",
  originParticipantId: "p-you",
  originType: "human",
  status: "original",
  preserved: false,
  tags: [],
  introducedAt: "baseline",
  ...extra,
});

/** A session in the given stage holding one idea written during independent thinking. */
const withDraft = (extra: Partial<Idea> = {}, stage: "independent" | "exploration" = "independent") => {
  const session = addIdea(fresh(), draft(extra));
  return stage === "independent" ? session : setSessionStage(session, stage);
};

const fieldsOf = (idea: Idea) => {
  const parsed = parseIdea(rawFromIdea(idea));
  if (!parsed.ok) throw new Error("fixture idea should parse");
  return parsed.fields;
};

describe("editIdea (F3, F4)", () => {
  it("really removes notes that are cleared during independent thinking", () => {
    const session = withDraft({ notes: "Check with the bus company" });
    const idea = session.ideas[0];
    const result = editIdea(session, idea, { ...fieldsOf(idea), notes: undefined, title: "Night service v2" }, ids);
    expect(result.kind).toBe("changed");
    if (result.kind === "changed") {
      const saved = result.session.ideas[0];
      expect(saved.title).toBe("Night service v2");
      expect(saved.notes).toBeUndefined();
      expect(result.session.evolutions).toHaveLength(0);
    }
  });

  it("clearing only the notes is a change, not an unchanged save", () => {
    const session = withDraft({ notes: "Check with the bus company" });
    const idea = session.ideas[0];
    const emptied = { ...fieldsOf(idea) };
    delete emptied.notes;
    const result = editIdea(session, idea, emptied, ids);
    expect(result.kind).toBe("changed");
    if (result.kind === "changed") expect(result.session.ideas[0].notes).toBeUndefined();
  });

  it("an unchanged save during independent thinking changes nothing", () => {
    const session = withDraft();
    expect(editIdea(session, session.ideas[0], fieldsOf(session.ideas[0]), ids)).toEqual({ kind: "unchanged" });
  });

  it("an unchanged save after independent thinking records no new version", () => {
    const session = withDraft({}, "exploration");
    const idea = session.ideas[0];
    expect(editIdea(session, idea, fieldsOf(idea), ids)).toEqual({ kind: "unchanged" });
    expect(session.evolutions).toHaveLength(0);
  });

  it("text that only needed trimming still counts as unchanged", () => {
    const session = withDraft({ title: "  Night service  " }, "exploration");
    const idea = session.ideas[0];
    expect(editIdea(session, idea, fieldsOf(idea), ids).kind).toBe("unchanged");
  });

  it("a real edit after independent thinking adds one version and keeps the old one", () => {
    const session = withDraft({}, "exploration");
    const idea = session.ideas[0];
    const result = editIdea(session, idea, { ...fieldsOf(idea), title: "Night shuttle" }, ids);
    expect(result.kind).toBe("changed");
    if (result.kind === "changed") {
      expect(result.session.evolutions).toHaveLength(1);
      expect(result.session.evolutions[0]).toMatchObject({ changeType: "refine", source: "human_edit", sourceIdeaIds: [idea.id] });
      expect(result.session.ideas).toHaveLength(2);
    }
  });

  it("a kept idea is still kept after an edit (F1)", () => {
    const session = setPreserved(withDraft({}, "exploration"), "i-draft", true);
    const idea = session.ideas[0];
    const result = editIdea(session, idea, { ...fieldsOf(idea), title: "Night shuttle" }, ids);
    expect(result.kind).toBe("changed");
    if (result.kind === "changed") {
      const added = result.session.ideas.find((i) => i.id === ids.id);
      expect(added?.preserved).toBe(true);
    }
  });

  it("refuses an idea that has already been replaced, instead of calling it unchanged", () => {
    const old = demoSession.ideas.find((i) => i.id === "i-platform")!;
    expect(activeIdeas(demoSession, demoSession.snapshotStage)).not.toContain(old);
    expect(editIdea(demoSession, old, { ...fieldsOf(old), title: "Something else" }, ids)).toEqual({ kind: "refused" });
  });
});

describe("setAside (F1)", () => {
  it("adds a drop record and lists the original as a gap in the analysis", () => {
    const session = withDraft({}, "exploration");
    const result = setAside(session, session.ideas[0], "  Out of budget  ", ids);
    expect(result.kind).toBe("changed");
    if (result.kind === "changed") {
      const next = result.session;
      expect(next.evolutions).toHaveLength(1);
      expect(next.evolutions[0]).toMatchObject({ changeType: "drop", resultingIdeaId: null, description: "Set aside: Out of budget" });
      expect(analyze(next, next.snapshotStage).gapIdeaIds).toContain("i-draft");
      expect(activeIdeas(next, next.snapshotStage)).toHaveLength(0);
    }
  });

  it("uses a default note without a reason, and caps a long one", () => {
    const session = withDraft({}, "exploration");
    const plain = setAside(session, session.ideas[0], "   ", ids);
    expect(plain.kind === "changed" && plain.session.evolutions[0].description).toBe("Set aside by the team.");
    const long = setAside(session, session.ideas[0], "x".repeat(500), ids);
    expect(long.kind === "changed" && long.session.evolutions[0].description).toHaveLength("Set aside: ".length + REASON_LIMIT);
  });

  it("will not set aside a kept idea", () => {
    const session = setPreserved(withDraft({}, "exploration"), "i-draft", true);
    expect(setAside(session, session.ideas[0], "", ids)).toMatchObject({ kind: "refused", reason: "Stop keeping this idea first." });
  });

  it("refuses an idea that is not active any more", () => {
    const old = demoSession.ideas.find((i) => i.id === "i-platform")!;
    expect(setAside(demoSession, old, "", ids).kind).toBe("refused");
  });
});

describe("desk columns", () => {
  const demo = demoSession;
  const active = demo.ideas.filter((i) => isActive(i, demo.snapshotStage));

  it("keeps a column for every theme, including emptied ones", () => {
    const columns = deskColumns(demo, active);
    expect(columns.map((c) => c.name)).toEqual(["Discovery and matching", "Peer pathways", "New project formats", "Faculty access"]);
    expect(columns.map((c) => c.total)).toEqual([4, 0, 1, 0]);
    expect(columns.map((c) => c.startedWith)).toEqual([3, 2, 2, 1]);
  });

  it("still knows a column has ideas when a search hides them all", () => {
    const columns = deskColumns(demo, []);
    expect(columns.map((c) => c.total)).toEqual([4, 0, 1, 0]);
    expect(columns.every((c) => c.ideas.length === 0)).toBe(true);
  });

  it("puts ideas without a theme in a last column", () => {
    const loose = { ...demo.ideas[0], id: "x", clusterId: undefined, retiredAt: undefined };
    const columns = deskColumns({ ...demo, ideas: [...demo.ideas, loose] }, [loose]);
    expect(columns).toHaveLength(5);
    expect(columns.at(-1)).toMatchObject({ name: "Not grouped", total: 1, ideas: [loose] });
  });

  it("gives a session without themes one Not grouped column", () => {
    const loose = { ...demo, clusters: [] };
    const columns = deskColumns(loose, active);
    expect(columns).toHaveLength(1);
    expect(columns[0]).toMatchObject({ name: "Not grouped", total: 5, clusterId: undefined });
  });
});

describe("deleteDraft", () => {
  const draft: Idea = {
    id: "i-draft", title: "Draft", description: "D", intendedUser: "", problem: "", mechanism: "",
    originParticipantId: null, originType: "human", status: "original", preserved: false, tags: [], introducedAt: "baseline",
  };

  it("removes a draft during independent thinking", () => {
    const session = addIdea(fresh(), draft);
    expect(deleteDraft(session, draft.id).ideas).toEqual([]);
  });

  it("does nothing once independent thinking has ended, so the history keeps the idea", () => {
    const session = setSessionStage(addIdea(fresh(), draft), "exploration");
    expect(deleteDraft(session, draft.id)).toBe(session);
  });

  it("does nothing for an idea that is not there", () => {
    const session = addIdea(fresh(), draft);
    expect(deleteDraft(session, "i-none")).toBe(session);
  });
});
