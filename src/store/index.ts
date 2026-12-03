"use client";

// Local, in-browser state. There is no server: nothing here leaves the device.
// Change a session with `update(id, (s) => transition(s, ...))` using `@/lib/session`.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEMO_SESSION_ID, demoSession } from "@/data/demo";
import { createSession, simulatedParticipants, type NewSessionInput } from "@/lib/session";
import type { ThinkingSession } from "@/types";
import { freshState, restore, type SavedState } from "./restore";

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const now = () => new Date().toISOString();

interface AppState extends SavedState {
  /** False until browser storage has been read. */
  hydrated: boolean;
  update: (sessionId: string, change: (session: ThinkingSession) => ThinkingSession) => void;
  /** Returns the new session's id. */
  create: (input: Omit<NewSessionInput, "id" | "createdAt">) => string;
  remove: (sessionId: string) => void;
  resetDemo: () => void;
  setViewer: (sessionId: string, participantId: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...freshState(),
      hydrated: false,
      update: (sessionId, change) =>
        set((state) => {
          const session = state.sessions[sessionId];
          return session ? { sessions: { ...state.sessions, [sessionId]: change(session) } } : state;
        }),
      create: (input) => {
        const id = newId("s");
        const participants = input.participants?.length ? input.participants : simulatedParticipants(input.teamSize);
        const session = createSession({ ...input, participants, teamSize: participants.length, id, createdAt: now() });
        set((state) => ({ sessions: { ...state.sessions, [id]: session } }));
        return id;
      },
      remove: (sessionId) =>
        set((state) => {
          if (sessionId === DEMO_SESSION_ID) return state;
          const sessions = { ...state.sessions };
          const viewers = { ...state.viewers };
          delete sessions[sessionId];
          delete viewers[sessionId];
          return { sessions, viewers };
        }),
      resetDemo: () =>
        set((state) => {
          const viewers = { ...state.viewers };
          delete viewers[DEMO_SESSION_ID];
          return { sessions: { ...state.sessions, [DEMO_SESSION_ID]: demoSession }, viewers };
        }),
      setViewer: (sessionId, participantId) =>
        set((state) => ({ viewers: { ...state.viewers, [sessionId]: participantId } })),
    }),
    {
      name: "divergeos",
      storage: createJSONStorage(() => localStorage),
      // Read storage after the first render, so server and client markup match.
      skipHydration: true,
      partialize: ({ sessions, viewers, demoHash }) => ({ sessions, viewers, demoHash }),
      merge: (saved, current) => ({ ...current, ...restore(saved) }),
    },
  ),
);
