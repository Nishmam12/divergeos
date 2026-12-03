import { describe, expect, it } from "vitest";
import { demoSession } from "@/data/demo";
import { activeIdeas } from "@/lib/metrics";
import { createSession, simulatedParticipants } from "@/lib/session";
import { activeIdeaCount, canDeleteSession } from "./sessions";

describe("canDeleteSession", () => {
  it("never offers delete for the demo", () => {
    expect(canDeleteSession(demoSession)).toBe(false);
  });

  it("offers delete for a session made in the browser", () => {
    const own = createSession({
      id: "s-own",
      createdAt: "2026-12-03T00:00:00Z",
      title: "Mine",
      problemStatement: "P",
      objective: "",
      duration: "",
      constraints: [],
      teamSize: 2,
      participants: simulatedParticipants(2),
    });
    expect(canDeleteSession(own)).toBe(true);
  });
});

describe("activeIdeaCount", () => {
  it("counts the ideas the team has now, not earlier versions or set-aside ideas", () => {
    expect(demoSession.ideas.length).toBeGreaterThan(activeIdeaCount(demoSession));
    expect(activeIdeaCount(demoSession)).toBe(activeIdeas(demoSession, demoSession.snapshotStage).length);
    expect(activeIdeaCount(demoSession)).toBeGreaterThan(0);
  });
});
