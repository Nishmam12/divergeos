// Turns the raw "new session" form into the input the store expects.
// Form text is untrusted: trim it, cap it, and reject what a session cannot work without.
import type { NewSessionInput } from "@/lib/session";

export const LIMITS = {
  title: 120,
  problemStatement: 600,
  objective: 400,
  duration: 60,
  constraint: 200,
  constraints: 10,
  teamMin: 1,
  teamMax: 12,
} as const;

export interface RawNewSession {
  title: string;
  problemStatement: string;
  objective: string;
  duration: string;
  /** One constraint per line. */
  constraints: string;
  teamSize: string;
}

export type NewSessionField = keyof RawNewSession;
export type NewSessionData = Omit<NewSessionInput, "id" | "createdAt" | "participants">;

export type ParsedNewSession =
  | { ok: true; input: NewSessionData }
  | { ok: false; errors: Partial<Record<NewSessionField, string>> };

export function parseNewSession(raw: RawNewSession): ParsedNewSession {
  const errors: Partial<Record<NewSessionField, string>> = {};
  const title = raw.title.trim().slice(0, LIMITS.title);
  const problemStatement = raw.problemStatement.trim().slice(0, LIMITS.problemStatement);
  const objective = raw.objective.trim().slice(0, LIMITS.objective);
  const duration = raw.duration.trim().slice(0, LIMITS.duration);

  if (!title) errors.title = "Give the session a title.";
  if (!problemStatement) errors.problemStatement = "Describe the problem the team is working on.";

  const size = Number(raw.teamSize.trim());
  if (raw.teamSize.trim() === "" || !Number.isFinite(size)) {
    errors.teamSize = `Enter a number from ${LIMITS.teamMin} to ${LIMITS.teamMax}.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const constraints = raw.constraints
    .split(/\r?\n/)
    .map((line) => line.trim().slice(0, LIMITS.constraint))
    .filter(Boolean)
    .slice(0, LIMITS.constraints);
  const teamSize = Math.min(LIMITS.teamMax, Math.max(LIMITS.teamMin, Math.floor(size)));

  return { ok: true, input: { title, problemStatement, objective, duration, constraints, teamSize } };
}
