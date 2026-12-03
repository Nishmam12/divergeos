import { describe, expect, it } from "vitest";
import { demoSession as demo, HERO_INTERVENTION_ID } from "@/data/demo";
import { analyze } from "@/lib/metrics";
import { addIdea, completeIntervention, createSession } from "@/lib/session";
import type { Idea } from "@/types";
import { headline, mapModel } from "./model";

const ids = (state: string, model: ReturnType<typeof mapModel>) =>
  model.points.filter((p) => p.state === state).map((p) => p.idea.id);

const empty = createSession({
  id: "s", createdAt: "2026-01-01T00:00:00Z", title: "t", problemStatement: "p", objective: "o",
  duration: "1h", constraints: [], teamSize: 2,
});
const loose: Idea = {
  id: "i-1", title: "A", description: "a", intendedUser: "", problem: "", mechanism: "", originParticipantId: "p-you",
  originType: "human", status: "original", preserved: false, tags: [], introducedAt: "baseline",
};

describe("mapModel", () => {
  it("shows only the starting ideas at baseline, with no trails", () => {
    const model = mapModel(demo, "baseline");
    expect(model.points).toHaveLength(8);
    expect(model.links).toEqual([]);
    expect(model.points.every((p) => p.state === "active" && !p.driftFrom)).toBe(true);
  });

  it("marks lost and continued starting ideas at final and draws their trails", () => {
    const model = mapModel(demo, "final");
    expect(ids("dropped", model)).toEqual(["i-shadowing", "i-datasets"]);
    expect(ids("moved_on", model)).toEqual(
      ["i-portal", "i-labmap", "i-matching", "i-mentoring", "i-shortprojects", "i-officehours"]);
    expect(ids("active", model)).toHaveLength(5);
    expect(model.links.map((l) => `${l.fromId}>${l.toId}`)).toContain("i-mentoring>i-mentormatch");
    const platform = model.points.find((p) => p.idea.id === "i-collab-platform")!;
    expect(platform.driftFrom).toEqual({ x: 31, y: 40 }); // midpoint of the portal and the matching system
  });

  it("stops marking an idea as dropped once it is revived", () => {
    const model = mapModel(completeIntervention(demo, HERO_INTERVENTION_ID), "post_intervention");
    expect(ids("dropped", model)).toEqual(["i-datasets"]);
    expect(ids("moved_on", model)).toContain("i-shadowing");
  });

  it("counts ideas that have no map position instead of dropping them silently", () => {
    expect(mapModel(addIdea(empty, loose), "baseline")).toEqual({ points: [], links: [], unplaced: 1 });
  });
});

describe("headline", () => {
  const say = (stage: "baseline" | "explored" | "final") => headline(demo, analyze(demo, stage));

  it("describes the demo", () => {
    expect(say("baseline")).toBe("8 ideas to start with, across 4 directions.");
    expect(say("explored")).toBe("All 4 starting directions are still represented.");
    expect(say("final")).toBe(
      "2 of the 4 starting directions are still represented. 80% of grouped ideas are in Discovery and matching.");
  });

  it("copes with ideas that are not grouped", () => {
    expect(headline(empty, analyze(addIdea(empty, loose), "baseline"))).toBe(
      "1 idea so far, none grouped into a direction yet.");
  });
});
