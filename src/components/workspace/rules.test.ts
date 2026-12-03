import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { createSession, setParticipationStatus, simulatedParticipants } from "@/lib/session";
import { EMPTY_IDEA, IDEA_LIMITS, impliedStatus, parseIdea, pendingSubmitters, stageMove } from "./rules";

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

describe("impliedStatus", () => {
  it("matches every demo idea that is not marked by hand", () => {
    for (const idea of demoSession.ideas) {
      if (idea.status === "parked" || idea.status === "underexplored") continue;
      expect(impliedStatus(demoSession, idea), idea.id).toBe(idea.status);
    }
  });
});
