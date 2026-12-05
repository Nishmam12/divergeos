"use client";

// One switch for the film and the drifting motes (WCAG 2.2.2). Not persisted: a reload starts moving again.
import { Pause, Play } from "lucide-react";
import { useSyncExternalStore } from "react";
import { create } from "zustand";

const QUERY = "(prefers-reduced-motion: reduce)";

const useMotion = create<{ paused: boolean; toggle: () => void }>((set) => ({
  paused: false,
  toggle: () => set((s) => ({ paused: !s.paused })),
}));

const subscribe = (notify: () => void) => {
  const query = matchMedia(QUERY);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

const useReducedMotion = () => useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false);

/** True when the visitor paused motion or asked the system for less of it, and follows both live. */
export const useStill = () => {
  const paused = useMotion((s) => s.paused);
  return useReducedMotion() || paused;
};

/** Hidden under reduced motion, where nothing moves to pause. */
export function MotionToggle() {
  const { paused, toggle } = useMotion();
  const reduced = useReducedMotion();
  if (reduced) return null;
  const Icon = paused ? Play : Pause;
  return (
    <button type="button" className="hero-motion" aria-pressed={paused} onClick={toggle}>
      <Icon aria-hidden />
      Pause motion
    </button>
  );
}
