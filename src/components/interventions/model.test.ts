import { describe, expect, it } from "vitest";
import { HERO_INTERVENTION_ID, demoSession as demo } from "@/data/demo";
import { bringBack, completeIntervention, dropIdea } from "@/lib/session";
import { revivalOf } from "./model";

const at = "2026-01-12T12:00:00Z";
const ids = { id: "i-back", evolutionId: "e-back", timestamp: at };

describe("revivalOf", () => {
  it("is nothing for an idea that was only set aside, or never set aside", () => {
    expect(revivalOf(demo, "i-shadowing")).toBeUndefined();
    expect(revivalOf(demo, "i-collab-platform")).toBeUndefined();
  });

  it("finds a bring back by the team while the copy is active", () => {
    expect(revivalOf(bringBack(demo, "i-shadowing", ids), "i-shadowing")?.source).toBe("discussion");
  });

  it("finds a revival by an intervention", () => {
    expect(revivalOf(completeIntervention(demo, HERO_INTERVENTION_ID), "i-shadowing")?.source).toBe("intervention");
  });

  it("forgets it once the copy is set aside again", () => {
    const again = dropIdea(bringBack(demo, "i-shadowing", ids), "i-back", { evolutionId: "e-again", timestamp: at, note: "x" });
    expect(revivalOf(again, "i-shadowing")).toBeUndefined();
  });
});
