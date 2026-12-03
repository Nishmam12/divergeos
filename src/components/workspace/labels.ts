import type { EvolutionSource, IdeaStatus } from "@/types";

/** Singular, for one change at a time. */
export const SOURCE_LABEL: Record<EvolutionSource, string> = {
  ai_rewrite: "AI rewrite",
  human_edit: "Human edit",
  merge: "Merge",
  discussion: "Discussion",
  intervention: "Intervention",
};

export const STATUS_LABEL: Record<IdeaStatus, string> = {
  original: "Original",
  modified: "Modified",
  merged: "Merged",
  new: "New",
  parked: "Parked",
  underexplored: "Underexplored",
};
