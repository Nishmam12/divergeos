import { describe, expect, it } from "vitest";
import { LIMITS, parseNewSession, type RawNewSession } from "./newSession";

const valid: RawNewSession = {
  title: "  Campus food waste  ",
  problemStatement: "How might we reduce waste in dining halls?",
  objective: "Three options to pilot",
  duration: "45 minutes",
  constraints: "No new staff\n\n  Budget under 500  \r\nStart this term",
  teamSize: "5",
};

describe("parseNewSession", () => {
  it("trims text and splits constraints into clean lines", () => {
    const result = parseNewSession(valid);
    expect(result).toEqual({
      ok: true,
      input: {
        title: "Campus food waste",
        problemStatement: "How might we reduce waste in dining halls?",
        objective: "Three options to pilot",
        duration: "45 minutes",
        constraints: ["No new staff", "Budget under 500", "Start this term"],
        teamSize: 5,
      },
    });
  });

  it("rejects a missing title or problem statement and names the fields", () => {
    const result = parseNewSession({ ...valid, title: "   ", problemStatement: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors).sort()).toEqual(["problemStatement", "title"]);
  });

  it("allows an empty objective, duration and constraints", () => {
    const result = parseNewSession({ ...valid, objective: "", duration: "", constraints: "" });
    expect(result.ok && result.input.constraints).toEqual([]);
  });

  it("clamps team size to a whole number from 1 to 12", () => {
    const size = (teamSize: string) => {
      const result = parseNewSession({ ...valid, teamSize });
      return result.ok ? result.input.teamSize : null;
    };
    expect([size("0"), size("-4"), size("99"), size("3.9")]).toEqual([1, 1, 12, 3]);
  });

  it("rejects a team size that is not a number", () => {
    for (const teamSize of ["", "  ", "abc", "Infinity"]) {
      const result = parseNewSession({ ...valid, teamSize });
      expect(result.ok, `"${teamSize}"`).toBe(false);
    }
  });

  it("caps field lengths and the number of constraints", () => {
    const result = parseNewSession({
      ...valid,
      title: "t".repeat(500),
      constraints: Array.from({ length: 30 }, (_, i) => `c${i}${"x".repeat(400)}`).join("\n"),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.input.title).toHaveLength(LIMITS.title);
      expect(result.input.constraints).toHaveLength(LIMITS.constraints);
      expect(result.input.constraints.every((c) => c.length <= LIMITS.constraint)).toBe(true);
    }
  });

  it("keeps markup as plain text", () => {
    const result = parseNewSession({ ...valid, title: "<img src=x onerror=alert(1)>" });
    expect(result.ok && result.input.title).toBe("<img src=x onerror=alert(1)>");
  });
});
