import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { setPreserved } from "@/lib/session";
import { dropAction } from "./drag";

// Active in the demo: i-collab-platform and i-booking (Discovery), i-microprojects (New project formats).
const demo = demoSession;
const cluster = (id: string) => demo.ideas.find((i) => i.id === id)!.clusterId!;
const discovery = cluster("i-collab-platform");
const formats = cluster("i-microprojects");

describe("dropAction", () => {
  it("does nothing on the card's own column or on itself", () => {
    expect(dropAction(demo, "i-booking", { kind: "column", clusterId: discovery })).toEqual({ kind: "none" });
    expect(dropAction(demo, "i-booking", { kind: "card", ideaId: "i-booking" })).toEqual({ kind: "none" });
  });

  it("moves a card to another column, including Not grouped", () => {
    expect(dropAction(demo, "i-booking", { kind: "column", clusterId: formats })).toEqual({ kind: "move", clusterId: formats });
    expect(dropAction(demo, "i-booking", { kind: "column" })).toEqual({ kind: "move", clusterId: undefined });
  });

  it("treats an unknown theme as already Not grouped, as the desk shows it", () => {
    const stray = { ...demo, ideas: demo.ideas.map((i) => (i.id === "i-booking" ? { ...i, clusterId: "gone" } : i)) };
    expect(dropAction(stray, "i-booking", { kind: "column" })).toEqual({ kind: "none" });
  });

  it("merges onto another active card, the one dropped on first", () => {
    expect(dropAction(demo, "i-booking", { kind: "card", ideaId: "i-microprojects" })).toEqual({
      kind: "merge",
      ids: ["i-microprojects", "i-booking"],
    });
  });

  it("ignores ideas that are not active or not there", () => {
    const column = { kind: "column", clusterId: formats } as const;
    expect(dropAction(demo, "i-platform", column)).toEqual({ kind: "none" });
    expect(dropAction(demo, "nobody", column)).toEqual({ kind: "none" });
    expect(dropAction(demo, "i-booking", { kind: "card", ideaId: "i-platform" })).toEqual({ kind: "none" });
    expect(dropAction(demo, "i-booking", { kind: "card", ideaId: "nobody" })).toEqual({ kind: "none" });
  });

  it("sets aside on the tray, unless the idea is kept", () => {
    expect(dropAction(demo, "i-booking", { kind: "tray" })).toEqual({ kind: "set_aside" });
    const kept = setPreserved(demo, "i-booking", true);
    expect(dropAction(kept, "i-booking", { kind: "tray" })).toEqual({ kind: "refused", reason: "Stop keeping this idea first." });
    expect(dropAction(kept, "i-booking", { kind: "column", clusterId: formats })).toEqual({ kind: "move", clusterId: formats });
    expect(dropAction(kept, "i-booking", { kind: "card", ideaId: "i-microprojects" }).kind).toBe("merge");
  });
});
