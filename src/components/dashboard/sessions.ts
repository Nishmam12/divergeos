import type { ThinkingSession } from "@/types";

/** Only sessions made in this browser can be deleted. The demo is part of the prototype and has no delete. */
export const canDeleteSession = (session: Pick<ThinkingSession, "isDemo">): boolean => !session.isDemo;
