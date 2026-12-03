import { describe, expect, it } from "vitest";
import { DEMO_SESSION_ID, DEMO_VERSION, demoSession } from "@/data/demo";
import { visibleIdeas, setSessionStage } from "@/lib/session";
import { freshState, restore } from "./restore";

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
      demoVersion: DEMO_VERSION,
    });
    expect(state.sessions[DEMO_SESSION_ID].title).toBe("Edited");
    expect(state.sessions["s-mine"]).toEqual(mine);
    expect(state.viewers).toEqual({ "s-mine": "p-arif" });
  });

  it("replaces a demo saved from an older fixture", () => {
    const state = restore({ sessions: { [DEMO_SESSION_ID]: editedDemo, "s-mine": mine }, demoVersion: DEMO_VERSION - 1 });
    expect(state.sessions[DEMO_SESSION_ID]).toEqual(demoSession);
    expect(state.sessions["s-mine"]).toEqual(mine);
  });

  it("drops broken sessions", () => {
    expect(restore({ sessions: { x: { id: "x" } }, demoVersion: DEMO_VERSION })).toEqual(freshState());
  });
});

describe("independent stage", () => {
  it("hides other people's ideas until it ends", () => {
    const independent = setSessionStage(demoSession, "independent");
    expect(visibleIdeas(independent, "p-nusrat").map((i) => i.id)).toEqual(["i-mentoring", "i-officehours"]);
    expect(visibleIdeas(demoSession, "p-nusrat")).toHaveLength(demoSession.ideas.length);
  });
});
