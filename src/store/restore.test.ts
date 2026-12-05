import { describe, expect, it } from "vitest";
import { DEMO_SESSION_ID, demoSession } from "@/data/demo";
import { canView, setSessionStage, simulatedParticipants, visibleIdeas } from "@/lib/session";
import { DEMO_HASH, freshState, restore } from "./restore";

const mine = { ...demoSession, id: "s-mine", isDemo: false };
const editedDemo = { ...demoSession, title: "Edited" };

describe("restore", () => {
  it("falls back to the demo for junk", () => {
    for (const junk of [null, undefined, "x", [], { sessions: 3 }]) expect(restore(junk)).toEqual(freshState());
  });

  it("keeps user sessions and an up-to-date demo", () => {
    const state = restore({
      sessions: { [DEMO_SESSION_ID]: editedDemo, "s-mine": mine },
      viewers: { "s-mine": "p-arif", bad: 4 },
      demoHash: DEMO_HASH,
    });
    expect(state.sessions[DEMO_SESSION_ID].title).toBe("Edited");
    expect(state.sessions["s-mine"]).toEqual(mine);
    expect(state.viewers).toEqual({ "s-mine": "p-arif" });
  });

  it("replaces a demo saved from an older fixture", () => {
    const state = restore({ sessions: { [DEMO_SESSION_ID]: editedDemo, "s-mine": mine }, demoHash: DEMO_HASH + 1 });
    expect(state.sessions[DEMO_SESSION_ID]).toEqual(demoSession);
    expect(state.sessions["s-mine"]).toEqual(mine);
  });

  it("drops a damaged record but keeps the session", () => {
    const damaged = {
      ...mine,
      participants: [null, { id: "p" }, ...mine.participants],
      ideas: [{ id: "i-bad", title: "no tags" }, { id: "i-ok", title: "ok", tags: [] }],
      evolutions: [{ sourceIdeaIds: "x", timestamp: "t" }, ...mine.evolutions],
      interventions: [{ status: "bogus" }, ...mine.interventions],
      clusters: [{ name: "no id" }, ...mine.clusters],
    };
    const kept = restore({ sessions: { "s-mine": damaged }, demoHash: DEMO_HASH }).sessions["s-mine"];
    expect(kept.participants).toEqual(mine.participants);
    expect(kept.ideas.map((i) => i.id)).toEqual(["i-ok"]);
    expect(kept.evolutions).toEqual(mine.evolutions);
    expect(kept.interventions).toEqual(mine.interventions);
    expect(kept.clusters).toEqual(mine.clusters);
  });

  it("drops a session with bad session-level fields or a missing list", () => {
    for (const bad of [{ ...mine, title: 4 }, { ...mine, createdAt: undefined }, { ...mine, currentStage: null }, { ...mine, ideas: undefined }]) {
      expect(restore({ sessions: { "s-mine": bad }, demoHash: DEMO_HASH })).toEqual(freshState());
    }
  });

  it("drops broken sessions", () => {
    expect(restore({ sessions: { x: { id: "x" } }, demoHash: DEMO_HASH })).toEqual(freshState());
  });
});

describe("independent stage", () => {
  it("hides other people's ideas until it ends", () => {
    const independent = setSessionStage(demoSession, "independent");
    expect(visibleIdeas(independent, "p-nusrat").map((i) => i.id)).toEqual(["i-mentoring", "i-officehours"]);
    expect(visibleIdeas(demoSession, "p-nusrat")).toHaveLength(demoSession.ideas.length);
  });
});

describe("tabs during independent thinking", () => {
  it("only opens the workspace", () => {
    const independent = setSessionStage(demoSession, "independent");
    for (const view of ["analysis", "interventions", "report"]) {
      expect(canView(independent, view)).toBe(false);
      expect(canView(demoSession, view)).toBe(true);
    }
    expect(canView(independent, "")).toBe(true);
  });
});

describe("simulated team", () => {
  it("has the requested size, unique ids and you first", () => {
    const team = simulatedParticipants(4);
    expect(new Set(team.map((p) => p.id)).size).toBe(4);
    expect(team[0].name).toBe("You");
  });

  it("limits untrusted sizes to 1-12", () => {
    for (const [asked, got] of [[0, 1], [-3, 1], [Number.NaN, 1], [2.9, 2], [500, 12]]) {
      expect(simulatedParticipants(asked)).toHaveLength(got);
    }
  });
});
