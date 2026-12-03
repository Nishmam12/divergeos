import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { createSession, setParticipationStatus, simulatedParticipants } from "@/lib/session";
import {
  EMPTY_IDEA,
  IDEA_LIMITS,
  NO_FILTER,
  THEME_LIMITS,
  filterIdeas,
  groupByTheme,
  impliedStatus,
  isFiltering,
  parseIdea,
  parseTheme,
  pendingSubmitters,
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

describe("groupByTheme", () => {
  it("groups by theme in session order and puts ungrouped ideas last", () => {
    const loose = { ...demoSession.ideas[0], id: "x", clusterId: undefined };
    const groups = groupByTheme(demoSession, [...demoSession.ideas.slice(0, 8), loose]);
    expect(groups.at(-1)).toMatchObject({ name: "Not grouped" });
    expect(groups.flatMap((g) => g.ideas)).toHaveLength(9);
    expect(groups.every((g) => g.ideas.length > 0)).toBe(true);
  });
});

describe("parseTheme", () => {
  it("requires a name and caps lengths", () => {
    expect(parseTheme("  ", "")).toMatchObject({ ok: false });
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
