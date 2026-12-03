import { activeIdeas } from "@/lib/metrics";
import type { ThinkingSession } from "@/types";

/** Only sessions made in this browser can be deleted. The demo is part of the prototype and has no delete. */
export const canDeleteSession = (session: Pick<ThinkingSession, "isDemo">): boolean => !session.isDemo;

/**
 * Ideas the team has now. `session.ideas` also holds earlier versions and ideas that were
 * merged or set aside, so counting it would overstate what a person sees.
 */
export const activeIdeaCount = (session: ThinkingSession): number => activeIdeas(session, session.snapshotStage).length;
